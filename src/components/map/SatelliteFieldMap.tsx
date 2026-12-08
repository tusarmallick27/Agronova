"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import React, { useCallback, useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { Map as MLMap, RasterTileSource } from "maplibre-gl";
import {
  TerraDraw,
  TerraDrawPolygonMode,
  TerraDrawRenderMode,
  TerraDrawSelectMode,
  ValidateNotSelfIntersecting,
  type GeoJSONStoreFeatures,
  type HexColor,
} from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import { AlertTriangle, Crosshair, Loader2, PenLine, RefreshCw, X } from "lucide-react";
import type { FieldPlot } from "@/types/agronova";
import {
  INDIA_CENTER,
  INDIA_ZOOM,
  formatLatLng,
  openRing,
  polygonAreaSqm,
  ringBounds,
  ringCentroid,
  toClosedPolygonCoords,
  type LngLat,
} from "@/lib/geo";
import {
  ALL_TOGGLE_LAYERS,
  MAP_LAYER_BY_ID,
  RASTER_SOURCE_TILES,
  buildMapStyle,
  type MapLayerId,
} from "@/lib/map-layers";
import { MapLayerSwitcher, MapLegend } from "./MapLayerSwitcher";
import { MapSearch, type SearchSelection } from "./MapSearch";
import { FieldMapPanel, type DraftBoundary } from "./FieldMapPanel";

type MapStatus = "loading" | "ready" | "error";
type DrawMode = "idle" | "drawing";

const DRAFT_PREFIX = "draft_";
const TILE_ERROR_THRESHOLD = 4;

function healthColor(score: unknown): HexColor {
  const n = Number(score);
  if (!Number.isFinite(n)) return "#a3e635";
  if (n >= 80) return "#a3e635";
  if (n >= 60) return "#facc15";
  return "#f87171";
}

function ringFromFeature(f: GeoJSONStoreFeatures | undefined): LngLat[] | null {
  if (!f || f.geometry.type !== "Polygon") return null;
  return openRing(f.geometry.coordinates[0] as LngLat[]);
}

export interface FocusRequest {
  fieldId: string;
  nonce: number;
}

export function SatelliteFieldMap({
  fields,
  editable,
  isDemo,
  onFieldsChanged,
  focusRequest,
  className,
}: {
  fields: FieldPlot[];
  editable: boolean;
  isDemo?: boolean;
  onFieldsChanged: () => Promise<void>;
  focusRequest?: FocusRequest | null;
  className?: string;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const drawRef = useRef<TerraDraw | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const pinRef = useRef<maplibregl.Marker | null>(null);
  const tileErrorsRef = useRef<Record<string, number>>({});
  const fittedRef = useRef(false);
  const fieldsRef = useRef(fields);
  const editsRef = useRef<Record<string, LngLat[]>>({});

  const [status, setStatus] = useState<MapStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [drawReady, setDrawReady] = useState(false);
  const [activeLayer, setActiveLayer] = useState<MapLayerId>("satellite");
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const [zoom, setZoom] = useState(INDIA_ZOOM);
  const [drawMode, setDrawMode] = useState<DrawMode>("idle");
  const [draft, setDraft] = useState<DraftBoundary | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, LngLat[]>>({});
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  fieldsRef.current = fields;
  editsRef.current = edits;

  const layerDef = MAP_LAYER_BY_ID[activeLayer];
  const drawingDisabled = !editable || !!layerDef.terrain;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    setStatus("loading");
    setDrawReady(false);
    fittedRef.current = false;
    tileErrorsRef.current = {};

    let map: MLMap;
    try {
      // Turbopack cannot bundle MapLibre's module worker, so serve the prebuilt copy from /public (synced by postinstall).
      maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");
      map = new maplibregl.Map({
        container,
        style: buildMapStyle("satellite"),
        center: INDIA_CENTER,
        zoom: INDIA_ZOOM,
        maxZoom: 20,
        maxPitch: 70,
        attributionControl: { compact: true },
        cooperativeGestures: false,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error && /webgl/i.test(err.message)
          ? "Your browser or device doesn't support WebGL, which the map needs."
          : "The map couldn't start in this browser."
      );
      setStatus("error");
      return;
    }
    mapRef.current = map;

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    if (wrapperRef.current) {
      map.addControl(new maplibregl.FullscreenControl({ container: wrapperRef.current }), "top-right");
    }
    map.addControl(new maplibregl.ScaleControl({ unit: "metric", maxWidth: 120 }), "bottom-left");

    map.on("error", (e) => {
      const sourceId = (e as unknown as { sourceId?: string }).sourceId;
      if (sourceId) {
        const count = (tileErrorsRef.current[sourceId] || 0) + 1;
        tileErrorsRef.current[sourceId] = count;
        if (count === TILE_ERROR_THRESHOLD) {
          setFailedSources((prev) => (prev.includes(sourceId) ? prev : [...prev, sourceId]));
        }
        return;
      }
      if (!map.loaded()) {
        setErrorMessage("The map failed to load. Check your connection and retry.");
        setStatus("error");
      }
    });

    map.on("zoomend", () => setZoom(map.getZoom()));
    map.on("mousemove", (e) => {
      if (cursorRef.current) cursorRef.current.textContent = formatLatLng(e.lngLat.lat, e.lngLat.lng);
    });
    map.on("mouseout", () => {
      if (cursorRef.current) cursorRef.current.textContent = "";
    });

    map.on("load", () => {
      setStatus("ready");

      const draw = new TerraDraw({
        adapter: new TerraDrawMapLibreGLAdapter({ map }),
        idStrategy: {
          isValidId: (id) => typeof id === "string" && id.length > 0,
          getId: () => `${DRAFT_PREFIX}${crypto.randomUUID()}`,
        },
        modes: [
          new TerraDrawPolygonMode({
            validation: (feature, { updateType }) =>
              updateType === "finish" || updateType === "commit"
                ? ValidateNotSelfIntersecting(feature)
                : { valid: true },
            styles: {
              fillColor: (f) => healthColor(f.properties.health),
              fillOpacity: 0.22,
              outlineColor: (f) => healthColor(f.properties.health),
              outlineWidth: 2.5,
              closingPointColor: "#a3e635",
              closingPointOutlineColor: "#062014",
            },
          }),
          new TerraDrawSelectMode({
            flags: {
              polygon: {
                feature: {
                  draggable: false,
                  coordinates: { midpoints: true, draggable: true, deletable: true },
                  validation: (feature) => ValidateNotSelfIntersecting(feature),
                },
              },
            },
            styles: {
              selectedPolygonColor: "#facc15",
              selectedPolygonFillOpacity: 0.18,
              selectedPolygonOutlineColor: "#facc15",
              selectedPolygonOutlineWidth: 3,
              selectionPointColor: "#facc15",
              selectionPointOutlineColor: "#062014",
              midPointColor: "#ecfccb",
              midPointOutlineColor: "#062014",
            },
          }),
          new TerraDrawRenderMode({ modeName: "static", styles: {} }),
        ],
      });

      draw.start();
      draw.setMode(editable ? "select" : "static");

      draw.on("finish", (id, ctx) => {
        if (ctx.mode !== "polygon" || ctx.action !== "draw") return;
        const ring = ringFromFeature(draw.getSnapshotFeature(id));
        if (!ring) return;
        setDraft({ id: String(id), ring, areaSqm: polygonAreaSqm(ring) });
        setSelectedId(null);
        setDrawMode("idle");
        draw.setMode("select");
        draw.selectFeature(id);
      });

      draw.on("change", (ids, type) => {
        if (type !== "update") return;
        for (const rawId of ids) {
          const id = String(rawId);
          const f = draw.getSnapshotFeature(rawId);
          if (!f || f.properties.mode !== "polygon" || f.properties.currentlyDrawing) continue;
          const ring = ringFromFeature(f);
          if (!ring) continue;
          if (id.startsWith(DRAFT_PREFIX)) {
            setDraft((d) => (d && d.id === id ? { ...d, ring, areaSqm: polygonAreaSqm(ring) } : d));
          } else {
            setEdits((prev) => ({ ...prev, [id]: ring }));
          }
        }
      });

      draw.on("select", (id) => {
        const sid = String(id);
        if (!sid.startsWith(DRAFT_PREFIX)) setSelectedId(sid);
      });

      drawRef.current = draw;
      setDrawReady(true);
    });

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      pinRef.current?.remove();
      pinRef.current = null;
      try {
        drawRef.current?.stop();
      } catch {
        // Terra Draw may already be torn down if the map failed mid-load.
      }
      drawRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, [retryKey, editable]);

  const syncFieldsToDraw = useCallback(() => {
    const draw = drawRef.current;
    const map = mapRef.current;
    if (!draw || !map) return;

    const existing = draw
      .getSnapshot()
      .filter((f) => f.properties.mode === "polygon" && !String(f.id).startsWith(DRAFT_PREFIX))
      .map((f) => f.id as string);
    for (const id of existing) {
      try {
        draw.deselectFeature(id);
      } catch {
        // Not selected.
      }
    }
    if (existing.length) draw.removeFeatures(existing);

    const mapped = fieldsRef.current.filter((f) => f.boundary && f.boundary.length >= 3);
    const features: GeoJSONStoreFeatures[] = mapped.map((f) => ({
      id: f.id,
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: toClosedPolygonCoords(editsRef.current[f.id] || (f.boundary as LngLat[])),
      },
      properties: { mode: "polygon", health: f.healthScore },
    }));
    if (features.length) {
      const results = draw.addFeatures(features);
      const invalid = results.filter((r) => !r.valid);
      if (invalid.length) console.warn("[AgroNova] Skipped invalid field boundaries:", invalid);
    }

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = mapped.map((f) => {
      const c = f.centroid || ringCentroid(f.boundary as LngLat[]);
      const el = document.createElement("button");
      el.type = "button";
      el.className = "agro-field-label";
      el.textContent = f.name;
      el.setAttribute("aria-label", `Select field ${f.name}`);
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        setSelectedId(f.id);
        if (editable && draw.getMode() === "select") {
          try {
            draw.selectFeature(f.id);
          } catch {
            // Feature may be mid-sync.
          }
        }
      });
      return new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat([c.lng, c.lat]).addTo(map);
    });

    if (!fittedRef.current && mapped.length) {
      fittedRef.current = true;
      const all = mapped.flatMap((f) => f.boundary as LngLat[]);
      map.fitBounds(ringBounds(all), { padding: 60, maxZoom: 17, duration: 0 });
    }
  }, [editable]);

  useEffect(() => {
    if (drawReady) syncFieldsToDraw();
  }, [drawReady, fields, syncFieldsToDraw]);

  const flyToField = useCallback((field: FieldPlot) => {
    const map = mapRef.current;
    if (!map || !field.boundary) return;
    map.fitBounds(ringBounds(field.boundary as LngLat[]), { padding: 80, maxZoom: 18, duration: 1200 });
    setSelectedId(field.id);
  }, []);

  useEffect(() => {
    if (!focusRequest || status !== "ready") return;
    const f = fieldsRef.current.find((x) => x.id === focusRequest.fieldId);
    if (f) flyToField(f);
  }, [focusRequest, status, flyToField]);

  const switchLayer = (id: MapLayerId) => {
    const map = mapRef.current;
    if (!map) return;
    const def = MAP_LAYER_BY_ID[id];
    const visible = new Set(def.styleLayers);
    for (const layerId of ALL_TOGGLE_LAYERS) {
      if (map.getLayer(layerId)) {
        map.setLayoutProperty(layerId, "visibility", visible.has(layerId) ? "visible" : "none");
      }
    }
    if (def.terrain) {
      map.setTerrain({ source: "dem-terrain", exaggeration: 1.5 });
      if (map.getPitch() < 30) map.easeTo({ pitch: 55, duration: 800 });
      if (drawMode === "drawing") cancelDrawing();
      drawRef.current?.setMode("static");
    } else {
      map.setTerrain(null);
      if (map.getPitch() > 0) map.easeTo({ pitch: 0, duration: 600 });
      if (editable) drawRef.current?.setMode("select");
    }
    setActiveLayer(id);
  };

  const retryTiles = () => {
    const map = mapRef.current;
    if (!map) return;
    for (const sourceId of failedSources) {
      const src = map.getSource(sourceId) as RasterTileSource | undefined;
      tileErrorsRef.current[sourceId] = 0;
      src?.setTiles(RASTER_SOURCE_TILES[sourceId]);
    }
    setFailedSources([]);
  };

  const startDrawing = () => {
    const draw = drawRef.current;
    if (!draw || drawingDisabled) return;
    if (draft) {
      try {
        draw.removeFeatures([draft.id]);
      } catch {
        // Already removed.
      }
      setDraft(null);
    }
    setSelectedId(null);
    draw.setMode("polygon");
    setDrawMode("drawing");
  };

  function cancelDrawing() {
    drawRef.current?.setMode(editable ? "select" : "static");
    setDrawMode("idle");
  }

  const discardDraft = () => {
    if (draft) {
      try {
        drawRef.current?.removeFeatures([draft.id]);
      } catch {
        // Already removed.
      }
    }
    setDraft(null);
  };

  const discardEdit = (fieldId: string) => {
    setEdits((prev) => {
      const next = { ...prev };
      delete next[fieldId];
      editsRef.current = next;
      return next;
    });
    syncFieldsToDraw();
  };

  const afterSave = async (fieldId: string | null, clearedEditId?: string) => {
    if (clearedEditId) {
      setEdits((prev) => {
        const next = { ...prev };
        delete next[clearedEditId];
        editsRef.current = next;
        return next;
      });
    }
    await onFieldsChanged();
    if (fieldId) setSelectedId(fieldId);
  };

  const onDraftSaved = async (fieldId: string) => {
    discardDraft();
    await afterSave(fieldId);
  };

  const handleSearch = (sel: SearchSelection) => {
    const map = mapRef.current;
    if (!map) return;
    if (sel.kind === "field") {
      flyToField(sel.field);
      return;
    }
    pinRef.current?.remove();
    const el = document.createElement("div");
    el.className = "agro-search-pin";
    el.setAttribute("aria-label", sel.label);
    pinRef.current = new maplibregl.Marker({ element: el }).setLngLat([sel.lng, sel.lat]).addTo(map);
    if (sel.bbox) {
      const [w, s, e, n] = sel.bbox;
      map.fitBounds(
        [
          [w, s],
          [e, n],
        ],
        { padding: 40, maxZoom: 16, duration: 1400 }
      );
    } else {
      map.flyTo({ center: [sel.lng, sel.lat], zoom: 16, duration: 1400 });
    }
  };

  const locateMe = () => {
    if (!("geolocation" in navigator)) {
      setGeoMessage("Location isn't available in this browser.");
      return;
    }
    setLocating(true);
    setGeoMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude, accuracy } = pos.coords;
        handleSearch({ kind: "place", lat: latitude, lng: longitude, label: "Your location" });
        mapRef.current?.flyTo({ center: [longitude, latitude], zoom: accuracy > 500 ? 13 : 16 });
        setGeoMessage(`Located within about ${Math.round(accuracy)} m.`);
      },
      (err) => {
        setLocating(false);
        setGeoMessage(
          err.code === err.PERMISSION_DENIED
            ? "Location permission was denied. Allow it in your browser settings to jump to your farm."
            : err.code === err.TIMEOUT
              ? "Getting your location timed out. Try again outdoors or search instead."
              : "Your location couldn't be determined. Search for your village instead."
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  const selectedField = fields.find((f) => f.id === selectedId) || null;
  const visibleFailures = failedSources.filter((s) => layerDef.criticalSources.includes(s));
  const overzoomed = layerDef.nativeMaxZoom !== undefined && zoom > layerDef.nativeMaxZoom + 1;
  const unmappedCount = fields.filter((f) => !f.boundary).length;

  return (
    <div
      ref={wrapperRef}
      className={`relative overflow-hidden rounded-2xl border border-emerald-400/15 bg-[#061c13] ${className || "h-[560px]"}`}
    >
      <div ref={containerRef} style={{ position: "absolute", inset: 0 }} aria-label="Interactive farm map" role="region" />

      {status === "ready" && (
        <>
          <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col gap-2 pr-12 lg:flex-row lg:items-start">
            <div className="pointer-events-auto w-full lg:max-w-md">
              <MapSearch fields={fields} onSelect={handleSearch} />
            </div>
            <div className="pointer-events-auto min-w-0">
              <MapLayerSwitcher active={activeLayer} onChange={switchLayer} />
            </div>
          </div>

          <div className="absolute bottom-10 right-3 z-10 flex flex-col items-end gap-2">
            <MapLegend active={activeLayer} />
            <button
              type="button"
              onClick={locateMe}
              disabled={locating}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-400/20 bg-[#04130c]/88 px-3 text-sm font-medium text-emerald-50 backdrop-blur-md hover:bg-[#0a2a1b] disabled:opacity-60"
            >
              {locating ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Crosshair className="h-4 w-4" aria-hidden />}
              My location
            </button>
            {editable && (
              <button
                type="button"
                onClick={drawMode === "drawing" ? cancelDrawing : startDrawing}
                disabled={drawingDisabled || !drawReady}
                title={layerDef.terrain ? layerDef.caveat : undefined}
                className={
                  drawMode === "drawing"
                    ? "inline-flex h-10 items-center gap-2 rounded-xl border border-amber-300/40 bg-amber-400/20 px-3 text-sm font-semibold text-amber-100 backdrop-blur-md"
                    : "inline-flex h-10 items-center gap-2 rounded-xl bg-lime-400 px-3 text-sm font-semibold text-[#062014] hover:bg-lime-300 disabled:opacity-50"
                }
              >
                {drawMode === "drawing" ? <X className="h-4 w-4" aria-hidden /> : <PenLine className="h-4 w-4" aria-hidden />}
                {drawMode === "drawing" ? "Cancel drawing" : "Draw field"}
              </button>
            )}
          </div>

          <div className="pointer-events-none absolute bottom-10 left-3 z-10 flex max-w-[60%] flex-col gap-2">
            {drawMode === "drawing" && (
              <p className="rounded-xl border border-lime-400/30 bg-[#04130c]/90 px-3 py-2 text-xs leading-relaxed text-emerald-50 backdrop-blur-md">
                Click each corner of the field. Click the first point again to close the shape. Press Esc to cancel.
              </p>
            )}
            {overzoomed && (
              <p className="rounded-xl border border-amber-300/30 bg-[#04130c]/90 px-3 py-2 text-xs leading-relaxed text-amber-100 backdrop-blur-md">
                You&apos;re zoomed in past this layer&apos;s {layerDef.resolution.split(",")[0]} pixels. Colours are enlarged from coarse satellite cells.
              </p>
            )}
            {geoMessage && (
              <p className="pointer-events-auto flex items-start gap-2 rounded-xl border border-emerald-400/20 bg-[#04130c]/90 px-3 py-2 text-xs text-emerald-50 backdrop-blur-md">
                {geoMessage}
                <button type="button" onClick={() => setGeoMessage(null)} aria-label="Dismiss" className="text-emerald-200/70">
                  <X className="h-3.5 w-3.5" />
                </button>
              </p>
            )}
            <span
              ref={cursorRef}
              className="w-fit rounded-md bg-[#04130c]/80 px-2 py-0.5 font-mono text-[11px] text-emerald-100/85 empty:hidden"
              aria-hidden
            />
          </div>

          {visibleFailures.length > 0 && (
            <div className="absolute left-1/2 top-28 z-20 flex w-[min(92%,28rem)] -translate-x-1/2 items-start gap-2.5 rounded-xl border border-amber-300/40 bg-[#1c1606]/95 p-3 text-sm text-amber-100 shadow-xl lg:top-20" role="alert">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <div className="flex-1">
                <p className="font-semibold">{layerDef.label} tiles failed to load</p>
                <p className="mt-0.5 text-xs text-amber-100/80">
                  {layerDef.provider} isn&apos;t responding or has no data here. Try again, or switch layers.
                </p>
              </div>
              <button
                type="button"
                onClick={retryTiles}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-300 px-2.5 py-1 text-xs font-semibold text-[#1c1606]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Retry
              </button>
            </div>
          )}

          {(draft || selectedField) && (
            <FieldMapPanel
              draft={draft}
              field={draft ? null : selectedField}
              editedRing={selectedField ? edits[selectedField.id] : undefined}
              fields={fields}
              editable={editable && !layerDef.terrain}
              isDemo={isDemo}
              onClose={() => {
                if (draft) discardDraft();
                setSelectedId(null);
              }}
              onDraftSaved={onDraftSaved}
              onDiscardDraft={discardDraft}
              onEditSaved={(id) => afterSave(id, id)}
              onDiscardEdit={discardEdit}
              onBoundaryRemoved={(id) => afterSave(null, id)}
              onZoomTo={flyToField}
            />
          )}

          {fields.length > 0 && unmappedCount === fields.length && !draft && drawMode === "idle" && !selectedField && (
            <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 justify-center px-4">
              <p className="max-w-sm rounded-xl border border-emerald-400/20 bg-[#04130c]/88 px-4 py-3 text-center text-sm leading-relaxed text-emerald-50 backdrop-blur-md">
                None of your {fields.length} fields have a mapped boundary yet. Search for your village, zoom in on the imagery, then
                {editable ? " use Draw field to trace each plot." : " trace them on the Fields page."}
              </p>
            </div>
          )}
        </>
      )}

      {status === "loading" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#061c13]/90 text-emerald-100">
          <Loader2 className="h-7 w-7 animate-spin text-lime-300" aria-hidden />
          <p className="text-sm">Loading satellite map…</p>
        </div>
      )}

      {status === "error" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#061c13] px-6 text-center text-emerald-100" role="alert">
          <AlertTriangle className="h-7 w-7 text-amber-300" aria-hidden />
          <p className="max-w-sm text-sm">{errorMessage}</p>
          <button
            type="button"
            onClick={() => setRetryKey((k) => k + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-sm font-semibold text-[#062014]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden /> Retry
          </button>
        </div>
      )}
    </div>
  );
}
