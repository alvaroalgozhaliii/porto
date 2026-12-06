import React, { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring, type MotionValue } from 'framer-motion';
import type { Project, ProjectCategory } from '../../types/portfolio';
import { FlagshipSlideCard } from './FlagshipProjectParallax';
import { FilteredProjectDock } from './FilteredProjectDock';
import { ProjectCaseStudyModal } from './ProjectCaseStudyModal';

interface ProjectShowcaseProps {
  onOpenProject?: (project: Project) => void;
}

interface IndicatorBarProps {
  index: number;
  smoothProgress: MotionValue<number>;
  totalCount: number;
}

const IndicatorBar: React.FC<IndicatorBarProps> = ({ index, smoothProgress, totalCount }) => {
  const step = 1 / totalCount;
  const scaleX = useTransform(
    smoothProgress,
    [index * step, (index + 1) * step],
    [0, 1],
    { clamp: true }
  );

  return (
    <div className="h-2 sm:h-2.5 rounded-full bg-[#faeed1] border border-[#0f172a] overflow-hidden w-4 sm:w-8">
      <motion.div className="h-full bg-[#0284c7]" style={{ scaleX }} />
    </div>
  );
};

interface FlagshipSlideStageProps {
  project: Project;
  index: number;
  totalStages: number;
  totalFlagships: number;
  smoothProgress: MotionValue<number>;
  onSelectProject: (project: Project) => void;
}

const FlagshipSlideStage: React.FC<FlagshipSlideStageProps> = ({
  project,
  index,
  totalStages,
  totalFlagships,
  smoothProgress,
  onSelectProject
}) => {
  const interval = 1 / totalStages;
  const start = (index - 0.2) * interval;
  const end = (index + 0.3) * interval;

  const y = useTransform(smoothProgress, [start, end], ['100%', '0%'], { clamp: true });
  const yMotion = index === 0 ? '0%' : y;

  return (
    <FlagshipSlideCard
      project={project}
      index={index}
      totalFlagships={totalFlagships}
      yMotion={yMotion}
      depthLevel={Math.min(index + 1, 5) as 1 | 2 | 3 | 4 | 5}
      onSelectProject={onSelectProject}
    />
  );
};

interface DockStageProps {
  dockIndex: number;
  totalStages: number;
  smoothProgress: MotionValue<number>;
  children: React.ReactNode;
}

const DockStage: React.FC<DockStageProps> = ({
  dockIndex,
  totalStages,
  smoothProgress,
  children
}) => {
  const interval = 1 / totalStages;
  const start = (dockIndex - 0.2) * interval;
  const end = (dockIndex + 0.3) * interval;
  const ySlide = useTransform(smoothProgress, [start, end], ['100%', '0%'], { clamp: true });

  return (
    <motion.div
      style={{ y: ySlide, zIndex: (dockIndex + 1) * 10 }}
      className="absolute inset-0 w-full h-full bg-[#020d18] shadow-[0_-8px_24px_rgba(15,23,42,0.35)]"
    >
      {children}
    </motion.div>
  );
};

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({ onOpenProject }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('all');
  const [localActiveProject, setLocalActiveProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const controller = new AbortController();
    fetch('https://api.github.com/users/alvaroalgozhaliii/repos?per_page=100&sort=updated', { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('GitHub request failed'); return response.json(); })
      .then((repos: Array<{ name: string; html_url: string; description: string | null; language: string | null; topics?: string[]; fork: boolean; archived: boolean; stargazers_count: number; updated_at: string; homepage?: string | null }>) => {
        setProjects(repos.map((repo, index) => {
          const stack = repo.topics?.length ? repo.topics : repo.language ? [repo.language] : [];
          return {
            id: repo.name, title: repo.name, subtitle: repo.description || 'Repository GitHub',
            category: 'fullstack', summary: repo.description || 'Tidak ada deskripsi untuk repository ini.',
            description: repo.description || 'Repository ini belum memiliki deskripsi.', architecture: [], stack,
            highlights: [], challenges: '', role: 'Repository Publik', githubUrl: repo.html_url,
            demoUrl: repo.homepage || undefined, imageUrl: '', featured: index < 3,
            metrics: [
              { label: 'Bahasa', value: repo.language || 'Tidak dicantumkan' },
              { label: 'Stars', value: String(repo.stargazers_count) },
              { label: 'Diperbarui', value: new Date(repo.updated_at).toLocaleDateString('id-ID') }
            ]
          };
        }));
        setLoadState('ready');
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        // Keep the showcase populated when the visitor's network blocks api.github.com.
        const fallback = [
          { name: 'angkringan-sekota', language: 'Blade' },
          { name: 'Jurnal_Sekolah', language: 'Blade' },
          { name: 'e_kantin', language: '' }
        ];
        setProjects(fallback.map((repo, index) => ({
          id: repo.name, title: repo.name, subtitle: 'Repository GitHub',
          category: 'fullstack', summary: 'Lihat repository ini untuk detail proyek dan source code.',
          description: 'Metadata repo tidak dapat dimuat saat ini. Buka GitHub untuk melihat detail terbaru.',
          architecture: [], stack: repo.language ? [repo.language] : [], highlights: [], challenges: '',
          role: 'Repository Publik', githubUrl: `https://github.com/alvaroalgozhaliii/${repo.name}`,
          imageUrl: '', featured: index < 3,
          metrics: [
            { label: 'Bahasa', value: repo.language || 'Tidak dicantumkan' },
            { label: 'Sumber', value: 'GitHub' },
            { label: 'Status', value: 'Publik' }
          ]
        })));
        setLoadState('ready');
      });
    return () => controller.abort();
  }, []);

  const handleSelect = onOpenProject || setLocalActiveProject;
  const activeProject = onOpenProject ? null : localActiveProject;

  // featured flagship projects
  const flagshipProjects = projects.filter((p) => p.featured);
  const totalStages = flagshipProjects.length + 1; // Flagships + Dock

  // pinning scroll progress
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  // responsive spring synced with Lenis smooth scrolling
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    mass: 0.1,
    restDelta: 0.0005
  });

  return (
    <section
      id="projects"
      ref={containerRef}
      style={{ height: `${totalStages * 140}vh` }}
      className="relative bg-[#fdf6db] select-none"
    >
      {/* pinned viewport stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {loadState !== 'ready' || projects.length === 0 ? (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#020d18] text-white font-mono text-center p-6">
            {loadState === 'loading' ? 'Memuat repository GitHub…' : loadState === 'error' ? 'Repository GitHub gagal dimuat. Coba muat ulang halaman.' : 'Belum ada repository publik untuk ditampilkan.'}
          </div>
        ) : null}
        {/* progress indicators */}
        <div className="absolute top-[76px] sm:top-24 right-4 sm:right-12 z-50 flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-xl sm:rounded-2xl bg-[#fffdf5] border-2 border-[#0f172a] shadow-[2.5px_2.5px_0px_#0f172a] sm:shadow-[4px_4px_0px_#0f172a]">
          {Array.from({ length: totalStages }).map((_, idx) => (
            <IndicatorBar
              key={idx}
              index={idx}
              smoothProgress={smoothProgress}
              totalCount={totalStages}
            />
          ))}
        </div>

        {/* flagship slide presentation */}
        {flagshipProjects.map((project, index) => (
          <FlagshipSlideStage
            key={project.id}
            project={project}
            index={index}
            totalStages={totalStages}
            totalFlagships={flagshipProjects.length}
            smoothProgress={smoothProgress}
            onSelectProject={handleSelect}
          />
        ))}

        {/* project index overview */}
        {projects.length > 0 && loadState === 'ready' && (
          <DockStage
            dockIndex={flagshipProjects.length}
            totalStages={totalStages}
            smoothProgress={smoothProgress}
          >
            <FilteredProjectDock
              projects={projects}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onSelectProject={handleSelect}
            />
          </DockStage>
        )}
      </div>

      {/* modal case study */}
      {activeProject && (
        <ProjectCaseStudyModal
          project={activeProject}
          isOpen={Boolean(activeProject)}
          onClose={() => setLocalActiveProject(null)}
        />
      )}
    </section>
  );
};
