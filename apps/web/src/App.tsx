import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Navbar, type AppRoute } from './components/Navbar';
import { Hero } from './components/Hero';
import { WorkflowFlow } from './components/WorkflowFlow';
import { BentoSection } from './components/BentoSection';
import { SkillsGrid } from './components/SkillsGrid';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { DocsPage, isValidDocSlug, type DocSlug } from './pages/DocsPage';

const SpecMachine3D = lazy(() => import('./components/SpecMachine3D'));

interface ParsedHashRoute {
  view: AppRoute;
  docSlug: DocSlug;
}

function parseHashRoute(hash: string): ParsedHashRoute {
  if (hash === '#/docs' || hash === '#/docs/' || hash.startsWith('#/docs/')) {
    const rawSlug = hash.replace(/^#\/docs\/?/, '').split(/[?#]/)[0] ?? '';
    const docSlug: DocSlug = isValidDocSlug(rawSlug) ? rawSlug : 'quickstart';
    return { view: 'docs', docSlug };
  }
  return { view: 'home', docSlug: 'quickstart' };
}

function MachineStagePlaceholder() {
  return (
    <section id="machine" className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="mb-6 text-2xl font-bold tracking-tight text-[#181C20] sm:text-3xl">
          Interactive 3D Workflow Console
        </h2>
        <div className="flex h-[440px] items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] font-mono text-xs text-[#5A626A]">
          Loading 3D Workflow Console...
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [locationState, setLocationState] = useState<ParsedHashRoute>(() =>
    typeof window !== 'undefined'
      ? parseHashRoute(window.location.hash)
      : { view: 'home', docSlug: 'quickstart' },
  );

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setLocationState(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (locationState.view === 'docs') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [locationState.view, locationState.docSlug]);

  const navigate = useCallback((targetHash: string) => {
    const normalizedHash =
      targetHash === '#/docs' || targetHash === '#/docs/' ? '#/docs/quickstart' : targetHash;
    const next = parseHashRoute(normalizedHash);

    if (window.location.hash !== normalizedHash) {
      window.location.hash = normalizedHash;
    }
    setLocationState(next);

    if (next.view === 'docs' || normalizedHash === '#/') {
      window.scrollTo(0, 0);
      return;
    }

    if (next.view === 'home' && normalizedHash.startsWith('#')) {
      const sectionId = normalizedHash.slice(1);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }, []);

  const openDocs = useCallback(() => navigate('#/docs/quickstart'), [navigate]);
  const openDocsSkills = useCallback(() => navigate('#/docs/skills'), [navigate]);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FFFFFF] text-[#181C20]">
      <Navbar route={locationState.view} onNavigate={navigate} />
      <main>
        {locationState.view === 'docs' ? (
          <DocsPage slug={locationState.docSlug} onNavigate={navigate} />
        ) : (
          <>
            <Hero onOpenDocs={openDocs} />
            <Suspense fallback={<MachineStagePlaceholder />}>
              <SpecMachine3D />
            </Suspense>
            <WorkflowFlow />
            <BentoSection />
            <SkillsGrid onOpenDocs={openDocsSkills} />
            <FaqSection />
          </>
        )}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}
