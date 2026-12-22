/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { PreferencesProvider, usePreferences } from './context/PreferencesContext';
import { getEducation, getProjects } from './data/portfolioData';
import type { ProjectTrack, SkillTabId } from './types/portfolio';
import {
  CursorSpotlight,
  SectionDivider,
} from './components/MotionPrimitives';
import { RoyalEnchantedUniverse } from './components/RoyalEnchantedUniverse';
import { WelcomeIntro } from './components/WelcomeIntro';
import { FlightTrajectoryRail, Navbar } from './components/NavbarAndRail';
import { HeroSection } from './components/HeroSection';
import { AboutSection, CertificateModal, EducationSection } from './components/AboutAndEducation';
import { SkillsSection } from './components/SkillsSection';
import { ExperienceSection, ServicesSection } from './components/ExperienceAndServices';
import { PricingPlansModal } from './components/PricingPlansModal';
import { ProjectDetailModal, ProjectsSection } from './components/ProjectsSection';
import {
  AchievementsSection,
  ContactAndFooter,
  TestimonialsSection,
} from './components/AchievementsTestimonialsContact';
import { RoyalCrystalButterflyCursor } from './components/RoyalCrystalButterflyCursor';
import { PortfolioChatbot } from './components/PortfolioChatbot';
import { ScrollUniverseProvider } from './lib/scrollUniverse';

function PortfolioShell() {
  const { lang } = usePreferences();
  const [introDone, setIntroDone] = useState(false);
  const [selectedCertId, setSelectedCertId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [selectedPlanRequest, setSelectedPlanRequest] = useState<{
    subject: string;
    nonce: number;
  } | null>(null);
  const [activeTrack, setActiveTrack] = useState<ProjectTrack>('All');
  const [activeSkillTab, setActiveSkillTab] = useState<SkillTabId>(() =>
    typeof window !== 'undefined' && window.location.hash === '#soft-skills'
      ? 'soft'
      : 'ml-techniques'
  );

  useEffect(() => {
    const syncProjectHash = () => {
      const hash = window.location.hash;
      if (hash === '#soft-skills') {
        setActiveSkillTab('soft');
      } else if (hash.startsWith('#project-')) {
        const id = hash.slice('#project-'.length);
        if (getProjects(lang).some((p) => p.id === id)) {
          setSelectedProjectId(id);
        }
      }
    };
    syncProjectHash();
    window.addEventListener('hashchange', syncProjectHash);
    return () => window.removeEventListener('hashchange', syncProjectHash);
  }, [lang]);

  const allProjects = getProjects(lang);
  const selectedCert = selectedCertId
    ? getEducation(lang).find((e) => e.id === selectedCertId) ?? null
    : null;
  const selectedProjectIdx = selectedProjectId
    ? allProjects.findIndex((p) => p.id === selectedProjectId)
    : -1;
  const selectedProject = selectedProjectIdx >= 0 ? allProjects[selectedProjectIdx] : null;
  const openProjectById = (id: string) => {
    setSelectedProjectId(id);
    window.history.replaceState(null, '', `#project-${id}`);
  };
  const closeProjectModal = () => {
    setSelectedProjectId(null);
    if (window.location.hash.startsWith('#project-')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  return (
    <ScrollUniverseProvider rescanKey={`${lang}-${activeSkillTab}-${activeTrack}`}>
      <div className="relative min-h-screen overflow-x-clip bg-[var(--bg-main)] text-[var(--text-primary)]">
        <RoyalCrystalButterflyCursor />
        <RoyalEnchantedUniverse />
        <CursorSpotlight />
        <WelcomeIntro onComplete={() => setIntroDone(true)} />
        <Navbar activeSkillTab={activeSkillTab} onNavigateSkillTab={setActiveSkillTab} />
        <FlightTrajectoryRail
          activeSkillTab={activeSkillTab}
          onNavigateSkillTab={setActiveSkillTab}
        />

        <main className="relative z-10">
          <HeroSection ready={introDone} />
          <SectionDivider variant="flight-arc" />
          <AboutSection />
          <EducationSection onSelectCertificate={(cert) => setSelectedCertId(cert.id)} />
          <SectionDivider variant="node-telemetry" />
          <SkillsSection activeTab={activeSkillTab} onTabChange={setActiveSkillTab} />
          <ExperienceSection />
          <SectionDivider variant="contour-wave" />
          <ServicesSection onOpenPricing={() => setPricingOpen(true)} />
          <SectionDivider variant="radar-horizon" />
          <ProjectsSection
            activeTrack={activeTrack}
            onTrackChange={setActiveTrack}
            onSelectProject={(project) => openProjectById(project.id)}
          />
          <SectionDivider variant="approach-vector" />
          <AchievementsSection />
          <TestimonialsSection />
          <ContactAndFooter selectedPlanRequest={selectedPlanRequest} />
        </main>

        <CertificateModal certificate={selectedCert} onClose={() => setSelectedCertId(null)} />
        <ProjectDetailModal
          project={selectedProject}
          onClose={closeProjectModal}
          onPrevProject={
            selectedProjectIdx >= 0
              ? () => openProjectById(allProjects[(selectedProjectIdx - 1 + allProjects.length) % allProjects.length].id)
              : undefined
          }
          onNextProject={
            selectedProjectIdx >= 0
              ? () => openProjectById(allProjects[(selectedProjectIdx + 1) % allProjects.length].id)
              : undefined
          }
          projectPosition={
            selectedProjectIdx >= 0 ? `${selectedProjectIdx + 1} / ${allProjects.length}` : undefined
          }
        />
        <PricingPlansModal
          open={pricingOpen}
          onClose={() => setPricingOpen(false)}
          onSelectPlan={(subject) =>
            setSelectedPlanRequest((prev) => ({ subject, nonce: (prev?.nonce ?? 0) + 1 }))
          }
        />
        <PortfolioChatbot onOpenPricing={() => setPricingOpen(true)} />
      </div>
    </ScrollUniverseProvider>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <MotionConfig reducedMotion="user">
        <PortfolioShell />
      </MotionConfig>
    </PreferencesProvider>
  );
}
