import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // simplest
    domains: ["images.unsplash.com"],

    // or use remotePatterns if you want to be precise:
    // remotePatterns: [
    //   { protocol: "https", hostname: "images.unsplash.com" }
    // ]
  },
};

export default nextConfig;
