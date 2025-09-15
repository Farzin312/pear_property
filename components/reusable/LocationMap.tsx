"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Import marker assets so Next packs them and gives us URLs
import marker2x from "leaflet/dist/images/marker-icon-2x.png";
import marker1x from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Resolve URL across Turbopack/Next representations
function resolveUrl(u: string | { src: string }): string {
  return typeof u === "string" ? u : u.src;
}

// Concrete default icon (avoids “iconUrl not set”)
const defaultMarker = L.icon({
  iconUrl: resolveUrl(marker1x),
  iconRetinaUrl: resolveUrl(marker2x),
  shadowUrl: resolveUrl(markerShadow),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

type Props = {
  center: LatLngExpression; // you can pass [lat, lng]
  title?: string;
  subtitle?: string;
  className?: string;
  zoom?: number;
  roundedClass?: string;
};

export default function LocationMapInner({
  center,
  title = "Property Pear — HQ",
  subtitle = "New York, USA",
  className,
  zoom = 13,
  roundedClass = "rounded-2xl",
}: Props) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  if (!isClient) {
    return (
      <div
        className={`relative h-[320px] w-full ${roundedClass} overflow-hidden border border-black/10 bg-white ${
          className ?? ""
        }`}
        aria-hidden
      >
        <div className="absolute inset-0 grid place-items-center text-sm text-black/60">
          Loading map…
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative ${roundedClass} overflow-hidden border border-black/10 bg-white ${
        className ?? ""
      }`}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(1000px_300px_at_0%_0%,rgba(115,152,29,0.10),transparent_60%),radial-gradient(1000px_300px_at_100%_100%,rgba(217,121,19,0.10),transparent_60%)]" />

      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        className="h-[360px] w-full"
        aria-label="Map showing Property Pear headquarters location"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <Marker position={center as [number, number]} icon={defaultMarker}>
          <Popup>
            <div className="space-y-0.5">
              <p className="font-semibold">{title}</p>
              <p className="text-xs text-black/70">{subtitle}</p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
