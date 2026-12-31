import React, { useState, useCallback } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import HeroSection from './sections/HeroSection';
import SystemsBento from './sections/SystemsBento';
import ProjectsSection from './sections/ProjectsSection';
import AboutSection from './sections/AboutSection';
import ContactSection from './sections/ContactSection';
import Footer from './sections/Footer';
import GateSparks from './effects/GateSparks';
import ArchitectureDrawer from './components/ArchitectureDrawer';

export default function App() {
  const [selectedProject, setSelectedProject] = useState(null);
  const handleCloseDrawer = useCallback(() => setSelectedProject(null), []);

  return (
    <ThemeProvider>
      <div className="min-h-screen flex flex-col overflow-x-hidden bg-brand-bg dark:bg-brand-dark-bg text-brand-text dark:text-brand-dark-text transition-colors duration-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-[#0071E3] focus:text-white focus:text-sm focus:font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Skip to main content
        </a>
        <GateSparks />
        <Navbar />
        <main id="main-content" className="flex-grow">
          <HeroSection />
          <SystemsBento onInspectProject={setSelectedProject} />
          <ProjectsSection onInspectProject={setSelectedProject} />
          <AboutSection />
          <ContactSection />
        </main>
        <Footer />
        <ArchitectureDrawer
          project={selectedProject}
          onClose={handleCloseDrawer}
        />
      </div>
    </ThemeProvider>
  );
}
