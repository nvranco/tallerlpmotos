/**
 * Estilo oscuro propio sobre datos de OpenStreetMap (teselas gratuitas de OpenFreeMap,
 * esquema OpenMapTiles). Calles finas y parejas; color solo en agua y plazas,
 * sin puntos de comercios, escuelas ni paradas.
 */
import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";

const FONT = ["Noto Sans Regular"];
const NAME: ExpressionSpecification = ["coalesce", ["get", "name:es"], ["get", "name"]];

/** En San Martín muchas calles figuran como "101 - Iturraspe": se muestra solo el nombre. */
const DASH: ExpressionSpecification = ["index-of", " - ", NAME];
const STREET_NAME: ExpressionSpecification = [
  "case",
  ["all", [">", DASH, 0], ["<", DASH, 5]],
  ["slice", NAME, ["+", DASH, 3]],
  NAME,
];
const MAIN_ROADS = ["motorway", "trunk", "primary", "secondary"];
const isMain: ExpressionSpecification = ["match", ["get", "class"], MAIN_ROADS, true, false];

const label = (color: string | ExpressionSpecification) => ({
  "text-color": color,
  "text-halo-color": "#17181b",
  "text-halo-width": 1.2,
});

export const mapStyle: StyleSpecification = {
  version: 8,
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: { osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" } },
  layers: [
    { id: "fondo", type: "background", paint: { "background-color": "#1a1b1e" } },
    {
      id: "manzanas",
      type: "fill",
      source: "osm",
      "source-layer": "building",
      paint: { "fill-color": "#222327" },
    },
    {
      id: "verde",
      type: "fill",
      source: "osm",
      "source-layer": "landcover",
      filter: ["match", ["get", "class"], ["grass", "wood"], true, false],
      paint: { "fill-color": "#1d3325" },
    },
    {
      id: "plazas",
      type: "fill",
      source: "osm",
      "source-layer": "park",
      paint: { "fill-color": "#1d3325" },
    },
    {
      id: "agua",
      type: "fill",
      source: "osm",
      "source-layer": "water",
      paint: { "fill-color": "#1c334b" },
    },
    {
      id: "vias",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      filter: ["==", ["get", "class"], "rail"],
      paint: { "line-color": "#3a3b41", "line-width": 0.8, "line-dasharray": [4, 3] },
    },
    {
      id: "calles",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      filter: ["match", ["get", "class"], ["rail", "transit", "path", "ferry"], false, true],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        // Las avenidas apenas se distinguen: un pelo más claras y anchas.
        "line-color": ["case", isMain, "#4a4b53", "#32333a"],
        "line-width": ["interpolate", ["linear"], ["zoom"], 13, 0.8, 16, 1.8],
      },
    },
    {
      id: "nombres-calles",
      type: "symbol",
      source: "osm",
      "source-layer": "transportation_name",
      minzoom: 12.5,
      filter: ["!", isMain],
      layout: {
        "symbol-placement": "line",
        "text-field": STREET_NAME,
        "text-font": FONT,
        "text-size": 10,
      },
      paint: label("#85868e"),
    },
    {
      id: "barrios",
      type: "symbol",
      source: "osm",
      "source-layer": "place",
      filter: [
        "match",
        ["get", "class"],
        ["suburb", "neighbourhood", "village", "town"],
        true,
        false,
      ],
      layout: { "text-field": NAME, "text-font": FONT, "text-size": 12.5 },
      paint: label("#c4c5cc"),
    },
    {
      // Arriba de todo: son la referencia para ubicar el taller.
      id: "nombres-avenidas",
      type: "symbol",
      source: "osm",
      "source-layer": "transportation_name",
      filter: isMain,
      layout: {
        "symbol-placement": "line",
        "symbol-spacing": 160,
        "text-field": STREET_NAME,
        "text-font": FONT,
        "text-size": 11.5,
        "text-max-angle": 60,
      },
      paint: label("#e4e5ea"),
    },
  ],
};
