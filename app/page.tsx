import React from "react";
import Hero from "@/components/Hero";
import AboutUs from "@/components/AbousUs";
import TrendingProperties from "@/components/listings/TrendingProperties";

function page() {
  return (
    <div>
      <Hero />
      <TrendingProperties />
      <AboutUs />
    </div>
  );
}

export default page;
