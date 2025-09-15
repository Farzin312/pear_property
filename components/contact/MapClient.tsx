"use client";
import dynamic from "next/dynamic";

// This module is tiny and client-only. The inner map (with react-leaflet)
// is loaded on the client and NOT evaluated on the server.
const LocationMap = dynamic(() => import("@/components/reusable/LocationMap"), {
  ssr: false,
});

export default LocationMap;
