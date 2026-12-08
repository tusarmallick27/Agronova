import type { StyleSpecification } from "maplibre-gl";

export type MapLayerId = "satellite" | "street" | "hybrid" | "terrain" | "ndvi" | "agri";

export interface MapLayerDefinition {
  id: MapLayerId;
  label: string;
  shortLabel: string;
  description: string;
  provider: string;
  resolution: string;
  styleLayers: string[];
  /** Raster sources whose tiles must load for this view to be useful. */
  criticalSources: string[];
  terrain?: boolean;
  /** Above this zoom the overlay is upsampled from coarser satellite pixels. */
  nativeMaxZoom?: number;
  legend?: { label: string; stops: { color: string; label: string }[] };
  caveat?: string;
}

const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services";
const GIBS = "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best";
const TERRARIUM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

const ESRI_IMAGERY_ATTR =
  'Imagery &copy; <a href="https://www.esri.com/" target="_blank" rel="noreferrer">Esri</a>, Maxar, Earthstar Geographics, and the GIS User Community';
const ESRI_REF_ATTR = 'Labels &copy; <a href="https://www.esri.com/" target="_blank" rel="noreferrer">Esri</a>';
const OSM_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';
const GIBS_ATTR =
  'Satellite data: <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noreferrer">NASA GIBS</a> / MODIS Terra';
const DEM_ATTR =
  'Elevation: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">Mapzen Terrain Tiles</a> (AWS Open Data)';

export const RASTER_SOURCE_TILES: Record<string, string[]> = {
  "esri-imagery": [`${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`],
  osm: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
  "esri-topo": [`${ESRI}/World_Topo_Map/MapServer/tile/{z}/{y}/{x}`],
  "esri-places": [`${ESRI}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`],
  "esri-transport": [`${ESRI}/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}`],
  "gibs-ndvi": [
    `${GIBS}/MODIS_Terra_NDVI_8Day/default/default/GoogleMapsCompatible_Level9/{z}/{y}/{x}.png`,
  ],
  "gibs-721": [
    `${GIBS}/MODIS_Terra_CorrectedReflectance_Bands721/default/default/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`,
  ],
};

export const MAP_LAYERS: MapLayerDefinition[] = [
  {
    id: "satellite",
    label: "Satellite View",
    shortLabel: "Satellite",
    description: "True-colour satellite and aerial imagery.",
    provider: "Esri World Imagery (Maxar, Earthstar Geographics)",
    resolution: "Up to ~0.5 m per pixel in many regions",
    styleLayers: ["lyr-esri-imagery"],
    criticalSources: ["esri-imagery"],
  },
  {
    id: "street",
    label: "Street View",
    shortLabel: "Street",
    description: "Standard road and place map.",
    provider: "OpenStreetMap",
    resolution: "Vector-derived raster tiles",
    styleLayers: ["lyr-osm"],
    criticalSources: ["osm"],
  },
  {
    id: "hybrid",
    label: "Hybrid View",
    shortLabel: "Hybrid",
    description: "Satellite imagery with roads, boundaries, and place labels.",
    provider: "Esri World Imagery + Esri Reference layers",
    resolution: "Up to ~0.5 m per pixel in many regions",
    styleLayers: ["lyr-esri-imagery", "lyr-esri-transport", "lyr-esri-places"],
    criticalSources: ["esri-imagery"],
  },
  {
    id: "terrain",
    label: "Terrain View",
    shortLabel: "Terrain",
    description: "Topographic map with hillshading and 3D elevation. Tilt with right-drag or two fingers.",
    provider: "Esri World Topo + Mapzen Terrain Tiles",
    resolution: "Elevation ~30 m (SRTM-derived)",
    styleLayers: ["lyr-esri-topo", "lyr-hillshade"],
    criticalSources: ["esri-topo"],
    terrain: true,
    caveat: "Boundary drawing is disabled in 3D terrain. Switch to a 2D view to draw or edit fields.",
  },
  {
    id: "ndvi",
    label: "NDVI Layer",
    shortLabel: "NDVI",
    description: "Normalized Difference Vegetation Index from the latest MODIS Terra 8-day composite.",
    provider: "NASA GIBS: MODIS_Terra_NDVI_8Day",
    resolution: "250 m per pixel",
    styleLayers: ["lyr-esri-imagery", "lyr-gibs-ndvi", "lyr-esri-places"],
    criticalSources: ["gibs-ndvi"],
    nativeMaxZoom: 9,
    legend: {
      label: "NDVI",
      stops: [
        { color: "#a0522d", label: "Bare / stressed" },
        { color: "#e6d27a", label: "Sparse" },
        { color: "#8cc152", label: "Moderate" },
        { color: "#1a7f37", label: "Dense, healthy" },
      ],
    },
    caveat:
      "Each NDVI pixel covers about 250 × 250 m (6.25 ha), so small plots can share a single value. Field-level (10 m) NDVI needs a Sentinel-2 provider such as Sentinel Hub, which isn't connected.",
  },
  {
    id: "agri",
    label: "Agricultural Analysis",
    shortLabel: "Agri",
    description:
      "MODIS false-colour (bands 7-2-1). Active vegetation appears bright green, bare or tilled soil pink-brown, and water dark blue.",
    provider: "NASA GIBS: MODIS_Terra_CorrectedReflectance_Bands721",
    resolution: "250–500 m per pixel, latest daily pass",
    styleLayers: ["lyr-esri-imagery", "lyr-gibs-721", "lyr-esri-places"],
    criticalSources: ["gibs-721"],
    nativeMaxZoom: 9,
    legend: {
      label: "Bands 7-2-1",
      stops: [
        { color: "#2fbf4a", label: "Vegetation" },
        { color: "#c98a7a", label: "Bare soil" },
        { color: "#1d2f6b", label: "Water" },
        { color: "#5fd0f0", label: "Cloud / ice" },
      ],
    },
    caveat:
      "This is a regional daily pass, and clouds or swath gaps can hide areas. Use it to compare broad crop vigour, not single fields.",
  },
];

export const MAP_LAYER_BY_ID = Object.fromEntries(MAP_LAYERS.map((l) => [l.id, l])) as Record<
  MapLayerId,
  MapLayerDefinition
>;

export const ALL_TOGGLE_LAYERS = Array.from(new Set(MAP_LAYERS.flatMap((l) => l.styleLayers)));

function raster(id: string, attribution: string, maxzoom: number) {
  return {
    type: "raster" as const,
    tiles: RASTER_SOURCE_TILES[id],
    tileSize: 256,
    maxzoom,
    attribution,
  };
}

export function buildMapStyle(initial: MapLayerId): StyleSpecification {
  const visible = new Set(MAP_LAYER_BY_ID[initial].styleLayers);
  const vis = (id: string) => ({ visibility: visible.has(id) ? ("visible" as const) : ("none" as const) });

  return {
    version: 8,
    sources: {
      "esri-imagery": raster("esri-imagery", ESRI_IMAGERY_ATTR, 19),
      osm: raster("osm", OSM_ATTR, 19),
      "esri-topo": raster("esri-topo", ESRI_IMAGERY_ATTR.replace("Imagery", "Basemap"), 19),
      "esri-places": raster("esri-places", ESRI_REF_ATTR, 19),
      "esri-transport": raster("esri-transport", ESRI_REF_ATTR, 19),
      "gibs-ndvi": raster("gibs-ndvi", GIBS_ATTR, 9),
      "gibs-721": raster("gibs-721", GIBS_ATTR, 9),
      "dem-terrain": {
        type: "raster-dem",
        tiles: [TERRARIUM],
        tileSize: 256,
        maxzoom: 15,
        encoding: "terrarium",
        attribution: DEM_ATTR,
      },
      "dem-hillshade": {
        type: "raster-dem",
        tiles: [TERRARIUM],
        tileSize: 256,
        maxzoom: 15,
        encoding: "terrarium",
      },
    },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": "#061c13" } },
      { id: "lyr-esri-imagery", type: "raster", source: "esri-imagery", layout: vis("lyr-esri-imagery") },
      { id: "lyr-osm", type: "raster", source: "osm", layout: vis("lyr-osm") },
      { id: "lyr-esri-topo", type: "raster", source: "esri-topo", layout: vis("lyr-esri-topo") },
      {
        id: "lyr-hillshade",
        type: "hillshade",
        source: "dem-hillshade",
        layout: vis("lyr-hillshade"),
        paint: { "hillshade-exaggeration": 0.45, "hillshade-shadow-color": "#0b2a1c" },
      },
      {
        id: "lyr-gibs-ndvi",
        type: "raster",
        source: "gibs-ndvi",
        layout: vis("lyr-gibs-ndvi"),
        paint: { "raster-opacity": 0.78, "raster-resampling": "nearest" },
      },
      {
        id: "lyr-gibs-721",
        type: "raster",
        source: "gibs-721",
        layout: vis("lyr-gibs-721"),
        paint: { "raster-opacity": 0.85 },
      },
      { id: "lyr-esri-transport", type: "raster", source: "esri-transport", layout: vis("lyr-esri-transport") },
      { id: "lyr-esri-places", type: "raster", source: "esri-places", layout: vis("lyr-esri-places") },
    ],
  };
}
