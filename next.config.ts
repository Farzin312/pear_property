import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // simplest
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],

    // or use remotePatterns if you want to be precise:
    // remotePatterns: [
    //   { protocol: "https", hostname: "images.unsplash.com" }
    // ]
  },
  serverExternalPackages: ['nodemailer'],
};

export default nextConfig;
