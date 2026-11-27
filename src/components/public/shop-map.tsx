"use client";

import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  ColorScheme,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
} from "@vis.gl/react-google-maps";
import { useEffect, useRef, useState } from "react";
import { mapView } from "@/lib/map";
import { SHOP } from "@/lib/shop";
import { ShopMapTiles } from "./shop-map-tiles";

const frame = "h-72 w-full md:h-96";

/** Mapa interactivo en modo oscuro nativo: el pin conserva su rojo. */
function InteractiveMap({
  view,
  mapId,
  onFail,
}: {
  view: ReturnType<typeof mapView>;
  mapId: string;
  onFail: () => void;
}) {
  const status = useApiLoadingStatus();

  useEffect(() => {
    // Clave inválida, sin facturación o dominio no autorizado.
    if (status === APILoadingStatus.AUTH_FAILURE || status === APILoadingStatus.FAILED) onFail();
  }, [status, onFail]);

  return (
    <GoogleMap
      className={frame}
      mapId={mapId}
      colorScheme={ColorScheme.DARK}
      defaultCenter={view.center}
      defaultZoom={view.zoom}
      // En el celular se mueve con dos dedos: no atrapa el scroll de la página.
      gestureHandling="cooperative"
      disableDefaultUI
      zoomControl
    >
      <AdvancedMarker
        position={SHOP.location}
        title={`${SHOP.legalName}: abrir en Google Maps`}
        onClick={() => window.open(SHOP.mapsUrl, "_blank", "noopener")}
      >
        <Pin background="#e3342f" borderColor="#8f120d" glyphColor="#ffffff" scale={1.3} />
      </AdvancedMarker>
      <AdvancedMarker position={SHOP.landmark.location} title={SHOP.landmark.name}>
        <span className="block rounded-sm bg-white px-2 py-1 text-xs whitespace-nowrap text-black shadow-lg">
          {SHOP.landmark.name}
        </span>
      </AdvancedMarker>
    </GoogleMap>
  );
}

/**
 * Con clave usa la Maps JavaScript API; sin clave (o si Google la rechaza) muestra el mapa
 * propio sobre OpenStreetMap. Se carga recién al acercarse a la pantalla.
 */
export function ShopMap({ apiKey, mapId }: { apiKey?: string; mapId?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  const view = width === null ? null : mapView(width);
  const [failed, setFailed] = useState(false);
  const [fail] = useState(() => () => setFailed(true));

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setWidth(element.clientWidth);
        observer.disconnect();
      },
      { rootMargin: "300px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={frame}>
      {view === null ? null : apiKey && !failed ? (
        <APIProvider apiKey={apiKey} language="es" region="AR" onError={fail}>
          <InteractiveMap view={view} mapId={mapId || "DEMO_MAP_ID"} onFail={fail} />
        </APIProvider>
      ) : (
        <ShopMapTiles view={view} />
      )}
    </div>
  );
}
