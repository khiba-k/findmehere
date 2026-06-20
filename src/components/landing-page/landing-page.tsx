import CTASection from "./cta-section";
import ContactSection from "./contact-section";
import Features from "./features";
import Footer from "./footer";
import Hero from "./hero";
import HowItWorks from "./how-it-works";
import LogosStrip from "./logos-strip";
import Navbar from "./nav-bar";
import Pricing from "./pricing";
import WhoItsFor from "./who-is-it-for";


export default function LandingPage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <LogosStrip />
      <HowItWorks />
      <Features />
      <Pricing />
      <WhoItsFor />
      <CTASection />
      <ContactSection />
      <Footer />
    </main>
  );
}