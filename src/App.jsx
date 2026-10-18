import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import HeroSection from './sections/HeroSection';
import SkillsSection from './sections/SkillsSection';
import FeaturedProjectsSection from './sections/FeaturedProjectsSection';
import AdditionalProjectsSection from './sections/AdditionalProjectsSection';
import AboutSection from './sections/AboutSection';
import ContactSection from './sections/ContactSection';
import Footer from './sections/Footer';
import GateSparks from './effects/GateSparks';

export default function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-brand-dark-bg text-brand-text dark:text-brand-dark-text transition-colors duration-200">
        <GateSparks />
        <Navbar />
        <main className="flex-grow">
          <HeroSection />
          <SkillsSection />
          <FeaturedProjectsSection />
          <AdditionalProjectsSection />
          <AboutSection />
          <ContactSection />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}
