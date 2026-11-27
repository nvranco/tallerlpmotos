/** Encuadre del mapa: el taller a la izquierda y el cruce de San Martín y Gral. Paz a la derecha. */
import { SHOP } from "./shop";

/** Proyección Web Mercator: coordenadas ↔ píxeles a un zoom dado. */
export function project({ lat, lng }: { lat: number; lng: number }, zoom: number) {
  const size = 256 * 2 ** zoom;
  const sin = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * size,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
  };
}

export function unproject({ x, y }: { x: number; y: number }, zoom: number) {
  const size = 256 * 2 ** zoom;
  const n = Math.PI * (1 - (2 * y) / size);
  return {
    lat: (Math.atan(Math.sinh(n)) * 180) / Math.PI,
    lng: (x / size) * 360 - 180,
  };
}

/**
 * Vista inicial de cada pantalla: zoom y dónde cae el taller (fracción del ancho y
 * píxeles respecto del centro vertical). Salen de encuadres elegidos a mano.
 */
const VIEWS = {
  celular: { zoom: 13.265, pinAt: 0.208, pinY: 37 },
  escritorio: { zoom: 15.29, pinAt: 0.256, pinY: -13.5 },
};

export function mapView(width: number) {
  const { zoom, pinAt, pinY } = width < 640 ? VIEWS.celular : VIEWS.escritorio;

  const shop = project(SHOP.location, zoom);
  const centerPx = { x: shop.x + (0.5 - pinAt) * width, y: shop.y - pinY };

  return {
    zoom,
    center: unproject(centerPx, zoom),
    /** Posición del taller respecto del centro, en píxeles de pantalla. */
    pin: { x: shop.x - centerPx.x, y: shop.y - centerPx.y },
  };
}
