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
  GlobalFlightPath,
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
    const onHashChange = () => {
      if (window.location.hash === '#soft-skills') {
        setActiveSkillTab('soft');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectedCert = selectedCertId
    ? getEducation(lang).find((e) => e.id === selectedCertId) ?? null
    : null;
  const selectedProject = selectedProjectId
    ? getProjects(lang).find((p) => p.id === selectedProjectId) ?? null
    : null;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--bg-main)] text-[var(--text-primary)]">
      <RoyalCrystalButterflyCursor />
      <RoyalEnchantedUniverse />
      <GlobalFlightPath />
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
          onSelectProject={(project) => setSelectedProjectId(project.id)}
        />
        <SectionDivider variant="approach-vector" />
        <AchievementsSection />
        <TestimonialsSection />
        <ContactAndFooter selectedPlanRequest={selectedPlanRequest} />
      </main>

      <CertificateModal certificate={selectedCert} onClose={() => setSelectedCertId(null)} />
      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProjectId(null)} />
      <PricingPlansModal
        open={pricingOpen}
        onClose={() => setPricingOpen(false)}
        onSelectPlan={(subject) =>
          setSelectedPlanRequest((prev) => ({ subject, nonce: (prev?.nonce ?? 0) + 1 }))
        }
      />
    </div>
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
