import AboutHero from "./about/AboutHero";
import ValueProps from "./reusable/ValueProps";
import Testimonial from "./Testimonials";

export default function AboutUs() {
  // server component (no "use client"); great for SEO
  return (
    <>
      <AboutHero />
      <ValueProps />
      <Testimonial />
    </>
  );
}
