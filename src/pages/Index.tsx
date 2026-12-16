import { useEffect } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import Integrations from "@/components/sections/Integrations";
import PlatformTour from "@/components/sections/PlatformTour";
import HowItWorks from "@/components/sections/HowItWorks";
import Features from "@/components/sections/Features";
import ResultsPanel from "@/components/sections/ResultsPanel";
import Comparison from "@/components/sections/Comparison";
import TestimonialsGrid from "@/components/sections/TestimonialsGrid";
import Security from "@/components/sections/Security";
import Partners from "@/components/sections/Partners";
import Pricing from "@/components/sections/Pricing";
import Faq from "@/components/sections/Faq";
import ClosingCtaSection from "@/components/sections/ClosingCtaSection";
import AffiliateCTA from "@/components/sections/AffiliateCTA";
import CursorAgents from "@/components/agents/CursorAgents";
import WistiaScriptLoader from "@/components/utils/WistiaScriptLoader";
import { Toaster } from "@/components/ui/toaster";
import { useClickButtonTracking } from "@/utils/trackClick";

const Index = () => {
  useClickButtonTracking();

  useEffect(() => {
    // Handle hash scrolling on mount
    const hash = window.location.hash;
    if (hash) {
      setTimeout(() => {
        const id = hash.replace('#', '');
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 300);
    }
  }, []);

  useEffect(() => {
    // Use simple dot patterns instead of gradients
    document.body.classList.add('pattern-background');
    document.body.classList.add('apple-animations');

    // Intersection Observer for revealing elements
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            entry.target.classList.add("in-view");
          }
        });
      },
      { threshold: 0.1 }
    );

    // Apply to all reveal elements
    const revealElements = document.querySelectorAll(".reveal");
    revealElements.forEach((el) => observer.observe(el));

    // Apply to all animation classes
    const animatedElements = document.querySelectorAll(
      '.fade-in-left, .fade-in-right, .fade-in-up, .fade-in-down, .fade-in, .scale-in, .rotate-in, .blur-reveal'
    );
    animatedElements.forEach((el) => observer.observe(el));

    // Stagger animations for grouped elements
    const staggerContainers = document.querySelectorAll('.stagger-container');
    staggerContainers.forEach(container => {
      const items = container.querySelectorAll('.stagger-item');
      items.forEach((item, index) => {
        (item as HTMLElement).style.transitionDelay = `${index * 100}ms`;
        observer.observe(item);
      });
    });

    // Add Apple-inspired smooth scrolling
    document.documentElement.style.scrollBehavior = 'smooth';

    // Animation handler for sections
    const animateSections = () => {
      const sections = document.querySelectorAll('section');
      sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const isInView = (rect.top <= window.innerHeight * 0.75) && (rect.bottom >= 0);
        if (isInView) {
          section.classList.add('animate-in');
        }
      });
    };

    // Animation handler for animated sections
    const animateCustomSections = () => {
      const animatedSections = document.querySelectorAll('.animated-section');
      animatedSections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const isInView = (rect.top <= window.innerHeight * 0.85) && (rect.bottom >= 0);
        if (isInView) {
          section.classList.add('show');
        }
      });
    };

    // Run once on load
    animateSections();
    animateCustomSections();

    // Add event listeners
    window.addEventListener('scroll', animateSections);
    window.addEventListener('scroll', animateCustomSections);
    window.addEventListener('resize', animateSections);
    window.addEventListener('resize', animateCustomSections);

    return () => {
      document.body.classList.remove('pattern-background');
      document.body.classList.remove('apple-animations');
      revealElements.forEach((el) => observer.unobserve(el));
      animatedElements.forEach((el) => observer.unobserve(el));
      document.documentElement.style.scrollBehavior = 'auto';
      window.removeEventListener('scroll', animateSections);
      window.removeEventListener('scroll', animateCustomSections);
      window.removeEventListener('resize', animateSections);
      window.removeEventListener('resize', animateCustomSections);
    };
  }, []);

  return (
    <TooltipProvider>
      <div className="global-scroll-container">
        <Navbar />
        <WistiaScriptLoader />

        <main>
          {/* promessa e CTA */}
          <Hero />
          {/* segunda dobra: a plataforma por dentro, apresentada pela Lia */}
          <PlatformTour />
          {/* com o que conecta */}
          <Integrations />
          {/* mecanismo: os três momentos da venda */}
          <HowItWorks />
          {/* o que a plataforma faz */}
          <Features />
          {/* resultado visível (conta de exemplo) */}
          <ResultsPanel />
          {/* antes e depois */}
          <Comparison />
          {/* prova */}
          <TestimonialsGrid />
          {/* segurança e parceiros, antes do preço */}
          <Security />
          <Partners />
          {/* oferta */}
          <Pricing />
          {/* objeções */}
          <Faq />
          {/* fechamento */}
          <ClosingCtaSection />
          {/* indicação, depois da decisão */}
          <AffiliateCTA />
        </main>

        <Footer />
        <Toaster />
        <CursorAgents />
      </div>
    </TooltipProvider>
  );
};

export default Index;
