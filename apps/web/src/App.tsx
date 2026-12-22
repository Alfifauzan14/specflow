import { Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { WorkflowFlow } from './components/WorkflowFlow';
import { BentoSection } from './components/BentoSection';
import { SkillsGrid } from './components/SkillsGrid';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';

const SpecMachine3D = lazy(() => import('./components/SpecMachine3D'));

function MachineStagePlaceholder() {
  return (
    <section id="machine" className="border-b border-[#E3DFD6] bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#2A8C6A]">
            INTERACTIVE HARDWARE CONSOLE
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1E242B] sm:text-3xl">
            The SpecFlow 3D Patch Console
          </h2>
        </div>
        <div className="flex h-[460px] items-center justify-center rounded-xl border border-[#E3DFD6] bg-[#EFECE4] font-mono text-xs text-[#5C646D]">
          Loading 3D Spec Machine...
        </div>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1E242B]">
      <Navbar />
      <main>
        <Hero />
        <Suspense fallback={<MachineStagePlaceholder />}>
          <SpecMachine3D />
        </Suspense>
        <WorkflowFlow />
        <BentoSection />
        <SkillsGrid />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
