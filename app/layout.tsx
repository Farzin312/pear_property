import type { Metadata } from "next";
import { Geist } from "next/font/google";
import ChatWidget from "@/components/ChatWidget";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Pear Property",
  description: "Browse properties, connect with sellers, and manage favorites.",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.className} antialiased`}>
        <div className="flex min-h-screen flex-col bg-white animated-border page-assemble">
          <Navbar />
          <main
            className="flex-1 assemble-child"
            style={{ ["--d" as string]: "120ms" }}
          >
            {children}
          </main>
          <Footer />
        </div>

        {/* ChatWidget is now outside the transformed element */}
        <ChatWidget />
      </body>
    </html>
  );
}
