import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navigation/Navbar';
import { HeroSection } from './components/Hero/HeroSection';
import { CameraSimulator } from './components/CameraSimulator/CameraSimulator';
import { ScienceSection } from './components/ScienceSection/ScienceSection';
import { ExperimentCards } from './components/ExperimentCards/ExperimentCards';
import { CompareSettings } from './components/Comparison/CompareSettings';
import { Footer } from './components/Footer/Footer';
import {
  INITIAL_STUDIO_SETTINGS,
  useStudioStorage,
} from './hooks/useStudioStorage';
import { calculateDepthOfFieldFromSettings } from './engine/depthOfField';
import type { CameraSettings, ExposureSettings } from './types/photography';

export function App() {
  const {
    settings,
    setSettings,
    progress,
    comparison,
    recordRun,
    markExperimentCompleted,
    markConceptExplored,
    saveComparisonSlot,
    resetComparison,
    resetProgress,
  } = useStudioStorage();

  const [activeSection, setActiveSection] = useState('discover');
  const [syncFocusToSubject, setSyncFocusToSubject] = useState(
    settings.focusDistanceM === settings.subjectDistanceM
  );
  const [unit, setUnit] = useState<'m' | 'ft'>('m');

  const currentResult = useMemo(
    () => calculateDepthOfFieldFromSettings(settings),
    [settings]
  );

  const jumpTo = useCallback((sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    const ids = ['discover', 'studio', 'science', 'experiments', 'compare', 'about'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handlePatch = (patch: Partial<CameraSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    recordRun();
  };

  const handleExposurePatch = (patch: Partial<ExposureSettings>) => {
    setSettings((prev) => ({
      ...prev,
      exposure: { ...prev.exposure, ...patch },
    }));
    recordRun();
  };

  return (
    <div className="min-h-screen bg-[#f4f0e8] text-[#242320]">
      <Navbar activeSection={activeSection} onJumpTo={jumpTo} />

      <main id="main-content">
        <HeroSection
          onExploreCamera={() => jumpTo('studio')}
          onUnderstandScience={() => jumpTo('science')}
        />

        <CameraSimulator
          settings={settings}
          syncFocusToSubject={syncFocusToSubject}
          unit={unit}
          onToggleUnit={() => setUnit((u) => (u === 'm' ? 'ft' : 'm'))}
          onToggleSyncFocus={() => {
            const next = !syncFocusToSubject;
            setSyncFocusToSubject(next);
            if (next) {
              setSettings((prev) => ({
                ...prev,
                focusDistanceM: prev.subjectDistanceM,
              }));
            }
          }}
          onChange={handlePatch}
          onChangeExposure={handleExposurePatch}
          onApplyPreset={(next) => {
            setSyncFocusToSubject(next.focusDistanceM === next.subjectDistanceM);
            setSettings(next);
            recordRun();
          }}
          onReset={() => {
            setSyncFocusToSubject(true);
            setSettings(INITIAL_STUDIO_SETTINGS);
          }}
        />

        <ScienceSection
          onConceptExplored={markConceptExplored}
          exploredConcepts={progress.conceptsExplored}
        />

        <ExperimentCards
          completedExperiments={progress.completedExperiments}
          onCompleteExperiment={markExperimentCompleted}
          onOpenInStudio={(expSettings) => {
            setSyncFocusToSubject(
              expSettings.focusDistanceM === expSettings.subjectDistanceM
            );
            setSettings(expSettings);
            jumpTo('studio');
          }}
        />

        <CompareSettings
          currentSettings={settings}
          currentResult={currentResult}
          slotA={comparison.slotA}
          slotB={comparison.slotB}
          unit={unit}
          onSaveSlot={saveComparisonSlot}
          onLoadSettings={(loaded) => {
            setSyncFocusToSubject(
              loaded.focusDistanceM === loaded.subjectDistanceM
            );
            setSettings(loaded);
            jumpTo('studio');
          }}
          onReset={resetComparison}
        />
      </main>

      <Footer
        progress={progress}
        onBeginExperiment={() => jumpTo('experiments')}
        onResetProgress={resetProgress}
        onJumpTo={jumpTo}
      />
    </div>
  );
}

export default App;
