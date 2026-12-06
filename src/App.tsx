import { lazy, Suspense, useState } from 'react';
import type { Project } from './types/portfolio';
import { useLenisSmoothScroll } from './hooks/useLenisSmoothScroll';
import { NavigationBar } from './components/navigation/NavigationBar';
import { HeroSection } from './components/hero/HeroSection';
import { WelcomeAnimation } from './components/hero/WelcomeAnimation';
import { EditorialProfile } from './components/profile/EditorialProfile';

const ProjectShowcase = lazy(() => import('./components/projects/ProjectShowcase').then((module) => ({ default: module.ProjectShowcase })));
const TechGrid = lazy(() => import('./components/tech/TechGrid').then((module) => ({ default: module.TechGrid })));
const GithubActivitySection = lazy(() => import('./components/activity/GithubActivitySection').then((module) => ({ default: module.GithubActivitySection })));
const JourneyTimeline = lazy(() => import('./components/journey/JourneyTimeline').then((module) => ({ default: module.JourneyTimeline })));
const ContactSection = lazy(() => import('./components/contact/ContactSection').then((module) => ({ default: module.ContactSection })));
const ProjectCaseStudyModal = lazy(() => import('./components/projects/ProjectCaseStudyModal').then((module) => ({ default: module.ProjectCaseStudyModal })));

export function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);

  useLenisSmoothScroll();

  return (
    <div className="min-h-screen bg-[#fdf6db] text-[#0f172a] selection:bg-[#0284c7] selection:text-white">
      {showWelcome && (
        <WelcomeAnimation onComplete={() => setShowWelcome(false)} />
      )}

      <NavigationBar />

      <main className="relative">
        <HeroSection />
        <EditorialProfile />
        <Suspense fallback={null}>
          <ProjectShowcase onOpenProject={setActiveModalProject} />
          <TechGrid onOpenProject={setActiveModalProject} />
          <GithubActivitySection />
          <JourneyTimeline />
          <ContactSection />
        </Suspense>
      </main>

      {activeModalProject && (
        <Suspense fallback={null}>
          <ProjectCaseStudyModal
            project={activeModalProject}
            isOpen
            onClose={() => setActiveModalProject(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
