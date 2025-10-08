"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/** Minimal opaque types so we don't depend on @types/google.maps */
export type LatLng = { lat: number; lng: number };

interface GMap {
  __mapBrand?: "GMap";
}
interface GMarker {
  __markerBrand?: "GMarker";
}
interface GPoint {
  __pointBrand?: "GPoint";
}
interface GSymbol {
  path: string;
  fillColor: string;
  fillOpacity: number;
  strokeColor?: string;
  strokeOpacity?: number;
  strokeWeight?: number;
  scale?: number;
  anchor?: GPoint;
}
interface GLatLngLiteral {
  lat(): number;
  lng(): number;
}
interface GMapsNS {
  Map: new (
    el: HTMLElement,
    opts: { center: LatLng; zoom: number; disableDefaultUI?: boolean }
  ) => GMap;
  Marker: new (opts: {
    map: GMap;
    position: LatLng;
    title?: string;
    icon?: string | GSymbol;
  }) => GMarker;
  Point: new (x: number, y: number) => GPoint;
  Geocoder: new () => {
    geocode: (
      request: { address: string } | { location: LatLng } | { placeId: string },
      cb: (
        results: { geometry: { location: GLatLngLiteral } }[],
        status: string
      ) => void
    ) => void;
  };
  event: {
    addListener: (
      instance: GMarker | GMap,
      eventName: string,
      handler: () => void
    ) => void;
  };
}

declare global {
  interface Window {
    google?: { maps: GMapsNS };
    __gmapsLoading?: Promise<void>;
  }
}

export type MapMarker = {
  id: string;
  position: LatLng;
  title?: string;
  href?: string;
  primary?: boolean;
};

type Props = {
  /** Either provide center (lat/lng)… */
  center?: LatLng;
  /** …or provide centerQuery (address string) and we’ll geocode it. */
  centerQuery?: string;
  zoom?: number;
  markers?: MapMarker[];
  className?: string;
  enableGoogle?: boolean;
};

function loadGoogleMaps(apiKey: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.__gmapsLoading) return window.__gmapsLoading;
  if (window.google?.maps) return Promise.resolve();

  window.__gmapsLoading = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&v=quarterly`;
    s.async = true;
    s.onerror = () => reject(new Error("Failed to load Google Maps JS"));
    s.onload = () => resolve();
    document.head.appendChild(s);
  });

  return window.__gmapsLoading;
}

function pinPath() {
  // clean 24x24 pin
  return "M12 2c-3.87 0-7 3.04-7 6.8 0 5.01 6.1 11.31 6.42 11.63.31.3.84.3 1.16 0C12.9 20.1 19 13.81 19 8.8 19 5.04 15.87 2 12 2zm0 9.3a2.5 2.5 0 110-5 2.5 2.5 0 010 5z";
}

function makeSymbol(color: string): GSymbol {
  const g = window.google!.maps;
  return {
    path: pinPath(),
    fillColor: color,
    fillOpacity: 1,
    strokeColor: "#0F172A33",
    strokeOpacity: 1,
    strokeWeight: 1,
    scale: 1,
    anchor: new g.Point(12, 21),
  };
}

/** Google map with geocoding + robust fallbacks (Static Maps + link) */
export default function GoogleMapWidget({
  center,
  centerQuery,
  zoom = 14,
  markers = [],
  className = "",
  enableGoogle = true,
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle"
  );
  const [staticFailed, setStaticFailed] = useState(false);
  const [resolvedCenter, setResolvedCenter] = useState<LatLng | null>(
    center ?? null
  );

  const apiKey = useMemo(
    () => process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
    []
  );

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!enableGoogle || !apiKey) {
        setStatus("error");
        return;
      }

      try {
        setStatus("loading");
        await loadGoogleMaps(apiKey);
        if (cancelled) return;
        if (!ref.current || !window.google?.maps) {
          throw new Error("Google Maps not available on window");
        }

        const g = window.google.maps;

        // If no numeric center provided but we have an address, geocode it.
        let centerToUse = resolvedCenter;
        if (!centerToUse && centerQuery) {
          const gc = new g.Geocoder();
          const pos = await new Promise<LatLng | null>((resolve) => {
            gc.geocode({ address: centerQuery }, (results, status) => {
              if (status === "OK" && results[0]) {
                const loc = results[0].geometry.location;
                resolve({ lat: loc.lat(), lng: loc.lng() });
              } else {
                resolve(null);
              }
            });
          });
          if (pos) {
            centerToUse = pos;
            if (!cancelled) setResolvedCenter(pos);
          }
        }

        if (!centerToUse) {
          setStatus("error");
          return;
        }

        const map = new g.Map(ref.current, {
          center: centerToUse,
          zoom,
          disableDefaultUI: true,
        });

        // If no markers provided, pin the center as the primary location
        const pins = markers.length
          ? markers
          : [
              {
                id: "center",
                position: centerToUse,
                title: "Location",
                primary: true,
              },
            ];

        pins.forEach((m) => {
          const symbol = makeSymbol(m.primary ? "#73981D" : "#D97913");
          const marker = new g.Marker({
            map,
            position: m.position,
            title: m.title,
            icon: symbol,
          });
          if (m.href) {
            g.event.addListener(marker, "click", () => {
              window.location.href = m.href!;
            });
          }
        });

        setStatus("ready");
      } catch (err) {
        console.warn("[GoogleMapWidget] Falling back to Static Maps:", err);
        setStatus("error");
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [apiKey, centerQuery, enableGoogle, markers, resolvedCenter, zoom]);

  // Build Static Maps fallback
  const hasKey = !!apiKey;
  const c = resolvedCenter ?? center ?? null;

  // If we have lat/lng, we can place markers; otherwise center by address.
  const staticCenterParam = c
    ? `${c.lat},${c.lng}`
    : centerQuery
    ? encodeURIComponent(centerQuery)
    : "";

  const staticMarkersParam =
    c && (markers?.length ?? 0) > 0
      ? (markers ?? [])
          .slice(0, 10)
          .map((m) => {
            const color = m.primary ? "0x73981D" : "0xD97913";
            return `markers=color:${color}%7C${m.position.lat},${m.position.lng}`;
          })
          .join("&")
      : "";

  const staticSrc =
    hasKey && staticCenterParam
      ? `https://maps.googleapis.com/maps/api/staticmap?center=${staticCenterParam}&zoom=${zoom}&size=640x360&scale=2&maptype=roadmap${
          staticMarkersParam ? `&${staticMarkersParam}` : ""
        }&key=${encodeURIComponent(apiKey)}`
      : null;

  const gmapsUrl = c
    ? `https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`
    : centerQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        centerQuery
      )}`
    : "https://maps.google.com";

  if (status === "ready") {
    return (
      <div ref={ref} className={`h-[360px] w-full rounded-xl ${className}`} />
    );
  }

  if (status === "loading") {
    return (
      <div
        className={`flex h-[360px] w-full items-center justify-center rounded-xl border border-[#0F172A1A] bg-[linear-gradient(135deg,#F4FAE9,#fff)] text-[#0F172A]/70 ${className}`}
      >
        Loading map…
      </div>
    );
  }

  if (staticSrc && !staticFailed) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <a
        href={gmapsUrl}
        target="_blank"
        rel="noreferrer"
        className={`block overflow-hidden rounded-xl border border-[#0F172A1A] ${className}`}
        aria-label="Open location in Google Maps"
        title="Open in Google Maps"
      >
        <img
          src={staticSrc}
          alt="Map preview"
          className="h-[360px] w-full object-cover"
          loading="lazy"
          onError={() => setStaticFailed(true)}
        />
      </a>
    );
  }

  return (
    <a
      href={gmapsUrl}
      target="_blank"
      rel="noreferrer"
      className={`flex h-[360px] w-full items-center justify-center rounded-xl border border-[#0F172A1A] bg-[linear-gradient(135deg,#F4FAE9,#fff)] text-[#0F172A]/70 ${className}`}
      aria-label="Open location in Google Maps"
      title="Open in Google Maps"
    >
      Map preview unavailable — open in Google Maps ↗
    </a>
  );
}
