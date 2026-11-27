"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import type { mapView } from "@/lib/map";
import { mapStyle } from "@/lib/map-style";
import { SHOP } from "@/lib/shop";

const PIN = `<svg viewBox="0 0 24 34" width="32" height="45" aria-hidden="true"><path fill="#e3342f" d="M12 0C5.4 0 0 5.4 0 12c0 8.5 12 22 12 22s12-13.5 12-22C24 5.4 18.6 0 12 0Z"/><circle cx="12" cy="12" r="4.5" fill="#fff"/></svg>`;

const TILE_TIMEOUT_MS = 5000;

const TEXTS = {
  "CooperativeGesturesHandler.WindowsHelpText": "Usá Ctrl + rueda para acercar el mapa",
  "CooperativeGesturesHandler.MacHelpText": "Usá ⌘ + rueda para acercar el mapa",
  "CooperativeGesturesHandler.MobileHelpText": "Usá dos dedos para mover el mapa",
};

function pinLink() {
  const link = document.createElement("a");
  link.href = SHOP.mapsUrl;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.title = `${SHOP.legalName}: abrir en Google Maps`;
  link.setAttribute("aria-label", link.title);
  link.innerHTML = PIN;
  return link;
}

/** Mapa vectorial con estilo propio, sin clave ni cookies. */
export function ShopMapTiles({ view }: { view: ReturnType<typeof mapView> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  // El encuadre se toma una sola vez, al montar el mapa.
  const initial = useRef(view);

  useEffect(() => {
    let remove: (() => void) | undefined;
    let cancelled = false;
    let giveUp: number | undefined;
    const dispose = () => {
      window.clearTimeout(giveUp);
      remove?.();
      remove = undefined;
    };
    // La librería pesa: se descarga recién cuando el mapa va a verse.
    import("maplibre-gl")
      .then(({ default: maplibre }) => {
        if (cancelled || !ref.current) return;
        const { center, zoom } = initial.current;
        const map = new maplibre.Map({
          container: ref.current,
          style: mapStyle,
          center: [center.lng, center.lat],
          // MapLibre usa teselas de 512 px: un nivel menos que la proyección clásica.
          zoom: zoom - 1,
          // Los créditos van aparte, en letra chica.
          attributionControl: false,
          cooperativeGestures: true,
          dragRotate: false,
          pitchWithRotate: false,
          locale: TEXTS,
        });
        map.touchZoomRotate.disableRotation();
        new maplibre.Marker({ element: pinLink(), anchor: "bottom" })
          .setLngLat([SHOP.location.lng, SHOP.location.lat])
          .addTo(map);
        remove = () => map.remove();
        // Los fallos de red no rechazan nada: MapLibre los avisa con "error". Si pasa un
        // rato sin que llegue ni una tesela, se cambia el mapa por el enlace.
        let drawn = false;
        map.on("data", (event) => {
          if (event.dataType === "source" && "tile" in event && event.tile) drawn = true;
        });
        map.on("error", () => {
          if (drawn || giveUp) return;
          giveUp = window.setTimeout(() => {
            if (drawn) return;
            dispose();
            setFailed(true);
          }, TILE_TIMEOUT_MS);
        });
      })
      // Sin WebGL o sin red: queda el enlace a Google Maps.
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      dispose();
    };
  }, []);

  if (failed) {
    return (
      <a
        href={SHOP.mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="grid size-full place-items-center bg-surface underline underline-offset-4"
      >
        Abrir en Google Maps
      </a>
    );
  }
  return (
    <div className="relative size-full bg-[#1a1b1e]">
      <section
        ref={ref}
        aria-label={`Mapa: ${SHOP.address.full}, cerca de ${SHOP.landmark.name}`}
        className="size-full text-black"
      />
      <Credits />
    </div>
  );
}

/** La licencia de los datos obliga a acreditarlos: discreto, pero visible. */
function Credits() {
  const link = "hover:text-fg hover:underline";
  return (
    <p className="absolute right-2 bottom-1 text-[11px] text-white/50">
      ©{" "}
      <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer" className={link}>
        OpenMapTiles
      </a>{" "}
      ©{" "}
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
        className={link}
      >
        OpenStreetMap
      </a>
    </p>
  );
}
