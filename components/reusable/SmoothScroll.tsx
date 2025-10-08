"use client";
import React from "react";

/** Enables smooth anchor scrolling without touching globals.css */
export default function SmoothScroll() {
  React.useEffect(() => {
    const el = document.documentElement;
    const prev = el.style.scrollBehavior;
    el.style.scrollBehavior = "smooth";
    return () => {
      el.style.scrollBehavior = prev;
    };
  }, []);
  return null;
}
