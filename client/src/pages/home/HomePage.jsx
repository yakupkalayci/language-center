import Hero from "../../components/landing/Hero";
import Features from "../../components/landing/Features";
import HowTo from "../../components/landing/HowTo";
import CtaBand from "../../components/landing/CtaBand";
import ContactForm from "../../components/landing/ContactForm";

function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <HowTo />
      <CtaBand />
      <ContactForm />
    </>
  );
}

export default HomePage;
