"use client";

import React, { useState } from "react";
import { Droplets, Loader2, MapPin, Maximize2, Ruler, Sprout, Trash2, X } from "lucide-react";
import type { FieldPlot } from "@/types/agronova";
import {
  formatAreaParts,
  formatLatLng,
  polygonAreaSqm,
  ringCentroid,
  sqmToHectares,
  type LngLat,
} from "@/lib/geo";

export interface DraftBoundary {
  id: string;
  ring: LngLat[];
  areaSqm: number;
}

const NEW_FIELD = "__new__";

async function sendJson(method: "POST" | "PATCH", body: unknown) {
  const res = await fetch("/api/fields", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json as FieldPlot;
}

function AreaReadout({ ring }: { ring: LngLat[] }) {
  const ha = sqmToHectares(polygonAreaSqm(ring));
  const { hectares, acres } = formatAreaParts(ha);
  const c = ringCentroid(ring);
  return (
    <dl className="grid grid-cols-2 gap-2 text-sm">
      <div className="rounded-lg bg-emerald-400/10 p-2.5">
        <dt className="text-[11px] uppercase tracking-wider text-emerald-200/60">Area</dt>
        <dd className="mt-0.5 font-semibold text-emerald-50">{hectares} ha</dd>
        <dd className="text-xs text-emerald-200/70">{acres} acres</dd>
      </div>
      <div className="rounded-lg bg-emerald-400/10 p-2.5">
        <dt className="text-[11px] uppercase tracking-wider text-emerald-200/60">Corners</dt>
        <dd className="mt-0.5 font-semibold text-emerald-50">{ring.length}</dd>
        <dd className="text-xs text-emerald-200/70">vertices</dd>
      </div>
      <div className="col-span-2 rounded-lg bg-emerald-400/10 p-2.5">
        <dt className="text-[11px] uppercase tracking-wider text-emerald-200/60">Centre</dt>
        <dd className="mt-0.5 font-mono text-xs text-emerald-50">{formatLatLng(c.lat, c.lng)}</dd>
      </div>
    </dl>
  );
}

export function FieldMapPanel({
  draft,
  field,
  editedRing,
  fields,
  editable,
  isDemo,
  onClose,
  onDraftSaved,
  onDiscardDraft,
  onEditSaved,
  onDiscardEdit,
  onBoundaryRemoved,
  onZoomTo,
}: {
  draft: DraftBoundary | null;
  field: FieldPlot | null;
  editedRing?: LngLat[];
  fields: FieldPlot[];
  editable: boolean;
  isDemo?: boolean;
  onClose: () => void;
  onDraftSaved: (fieldId: string) => Promise<void>;
  onDiscardDraft: () => void;
  onEditSaved: (fieldId: string) => Promise<void>;
  onDiscardEdit: (fieldId: string) => void;
  onBoundaryRemoved: (fieldId: string) => Promise<void>;
  onZoomTo: (field: FieldPlot) => void;
}) {
  const unmapped = fields.filter((f) => !f.boundary);
  const [target, setTarget] = useState<string>(unmapped[0]?.id || NEW_FIELD);
  const [name, setName] = useState("");
  const [cropType, setCropType] = useState("Wheat");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const saveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    run(async () => {
      const saved =
        target === NEW_FIELD
          ? await sendJson("POST", { name: name.trim() || "New Plot", cropType, boundary: draft.ring })
          : await sendJson("PATCH", { id: target, boundary: draft.ring });
      await onDraftSaved(saved.id);
    });
  };

  const ring = draft?.ring || editedRing || (field?.boundary as LngLat[] | undefined);

  return (
    <aside
      className="absolute inset-x-3 bottom-3 z-20 max-h-[70%] overflow-y-auto rounded-2xl border border-emerald-400/20 bg-[#04130c]/95 p-4 shadow-2xl backdrop-blur-md sm:inset-x-auto sm:bottom-auto sm:right-14 sm:top-16 sm:w-80 lg:top-16"
      aria-label={draft ? "New field boundary" : `Field ${field?.name}`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-lime-300">
            {draft ? "New boundary" : editedRing ? "Unsaved edits" : "Field"}
          </p>
          <h3 className="text-balance text-base font-semibold text-emerald-50">
            {draft ? "Save this field" : field?.name}
          </h3>
        </div>
        <button type="button" onClick={onClose} aria-label="Close panel" className="rounded-md p-1 text-emerald-200/70 hover:text-emerald-50">
          <X className="h-4 w-4" />
        </button>
      </div>

      {ring && <AreaReadout ring={ring} />}

      {draft && (
        <form onSubmit={saveDraft} className="mt-3 flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="draft-target" className="text-xs text-emerald-200/75">
              Attach to
            </label>
            <select
              id="draft-target"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="h-9 rounded-lg border border-emerald-400/20 bg-[#061c13] px-2 text-sm text-emerald-50"
            >
              <option value={NEW_FIELD}>A new field</option>
              {unmapped.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} (unmapped)
                </option>
              ))}
            </select>
          </div>
          {target === NEW_FIELD && (
            <>
              <div className="flex flex-col gap-1">
                <label htmlFor="draft-name" className="text-xs text-emerald-200/75">
                  Field name
                </label>
                <input
                  id="draft-name"
                  value={name}
                  maxLength={80}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. North Plot — Wheat"
                  className="h-9 rounded-lg border border-emerald-400/20 bg-[#061c13] px-2.5 text-sm text-emerald-50 placeholder:text-emerald-200/40"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="draft-crop" className="text-xs text-emerald-200/75">
                  Crop
                </label>
                <input
                  id="draft-crop"
                  value={cropType}
                  maxLength={60}
                  onChange={(e) => setCropType(e.target.value)}
                  className="h-9 rounded-lg border border-emerald-400/20 bg-[#061c13] px-2.5 text-sm text-emerald-50"
                />
              </div>
            </>
          )}
          <p className="text-xs leading-relaxed text-emerald-200/65">
            Drag corners to adjust before saving. The area is recalculated from the boundary on the server.
          </p>
          {error && <p className="text-xs text-amber-200">{error}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-lime-400 text-sm font-semibold text-[#062014] hover:bg-lime-300 disabled:opacity-60"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Save field
            </button>
            <button
              type="button"
              onClick={onDiscardDraft}
              className="h-9 rounded-lg border border-emerald-400/25 px-3 text-sm text-emerald-100 hover:bg-emerald-400/10"
            >
              Discard
            </button>
          </div>
        </form>
      )}

      {field && !draft && (
        <div className="mt-3 flex flex-col gap-3">
          <ul className="flex flex-col gap-1.5 text-sm text-emerald-100/90">
            <li className="flex items-center gap-2">
              <Sprout className="h-4 w-4 text-lime-300" aria-hidden /> {field.cropType}
            </li>
            <li className="flex items-center gap-2">
              <Droplets className="h-4 w-4 text-emerald-300" aria-hidden /> Moisture {field.moisturePct}% · Health{" "}
              {field.healthScore}
            </li>
            <li className="flex items-center gap-2">
              <Ruler className="h-4 w-4 text-emerald-300" aria-hidden /> Recorded area{" "}
              {formatAreaParts(Number(field.areaHectares)).hectares} ha
            </li>
          </ul>
          {isDemo && (
            <p className="text-xs text-amber-200/85">Moisture and health values are sample demo data, not sensor readings.</p>
          )}

          {!field.boundary && (
            <p className="flex items-start gap-2 text-xs text-emerald-200/75">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              This field has no boundary yet. Use Draw field and attach the shape to it.
            </p>
          )}

          {field.boundary && editable && !editedRing && (
            <p className="text-xs leading-relaxed text-emerald-200/65">
              Drag the yellow corners to reshape, drag a midpoint to add a corner, or right-click a corner to remove it.
            </p>
          )}

          {error && <p className="text-xs text-amber-200">{error}</p>}

          {editedRing && editable && (
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await sendJson("PATCH", { id: field.id, boundary: editedRing });
                    await onEditSaved(field.id);
                  })
                }
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-lime-400 text-sm font-semibold text-[#062014] hover:bg-lime-300 disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                Save changes
              </button>
              <button
                type="button"
                onClick={() => onDiscardEdit(field.id)}
                className="h-9 rounded-lg border border-emerald-400/25 px-3 text-sm text-emerald-100 hover:bg-emerald-400/10"
              >
                Undo
              </button>
            </div>
          )}

          {field.boundary && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onZoomTo(field)}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-400/25 text-sm text-emerald-100 hover:bg-emerald-400/10"
              >
                <Maximize2 className="h-4 w-4" aria-hidden /> Zoom to field
              </button>
              {editable && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (!window.confirm(`Remove the mapped boundary for "${field.name}"? The field record is kept.`)) return;
                    run(async () => {
                      await sendJson("PATCH", { id: field.id, boundary: null });
                      await onBoundaryRemoved(field.id);
                    });
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-400/30 px-3 text-sm text-red-200 hover:bg-red-400/10"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                  <span className="sr-only sm:not-sr-only">Remove</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
