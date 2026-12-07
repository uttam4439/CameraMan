import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { AppRoute, CameraSettings } from './types/photography';
import { useLearningProgress } from './hooks/useLearningProgress';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/navigation/Footer';
import { Home } from './pages/Home';
import { Simulator } from './pages/Simulator';
import { Missions } from './pages/Missions';
import { Learn } from './pages/Learn';
import { About } from './pages/About';

const DEFAULT_SIMULATOR_SETTINGS: CameraSettings = {
  aperture: 2.0,
  focalLengthMm: 50,
  subjectDistanceM: 2.5,
  focusDistanceM: 2.5,
  sensorId: 'full-frame',
  sceneId: 'studio-portrait',
};

const VALID_ROUTES: AppRoute[] = ['home', 'simulator', 'missions', 'learn', 'about'];

function getRouteFromHash(): AppRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase() as AppRoute;
  return VALID_ROUTES.includes(raw) ? raw : 'home';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => getRouteFromHash());
  const [simulatorSettings, setSimulatorSettings] = useState<CameraSettings>(
    DEFAULT_SIMULATOR_SETTINGS
  );

  const {
    progress,
    comparison,
    markMissionCompleted,
    markConceptDiscovered,
    recordExperiment,
    setLastRoute,
    saveComparisonSlot,
    resetComparison,
    resetProgress,
  } = useLearningProgress();

  const navigate = useCallback(
    (next: AppRoute) => {
      setRoute(next);
      setLastRoute(next);
      window.location.hash = next === 'home' ? '' : `#/${next}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setLastRoute]
  );

  useEffect(() => {
    const onHashChange = () => {
      const next = getRouteFromHash();
      setRoute(next);
      setLastRoute(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [setLastRoute]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0c0c0e] text-[#f6f3ec]">
      <Navbar currentRoute={route} onNavigate={navigate} progress={progress} />

      <main id="main-content" className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {route === 'home' && (
              <Home onNavigate={navigate} progress={progress} />
            )}

            {route === 'simulator' && (
              <Simulator
                settings={simulatorSettings}
                onUpdateSettings={setSimulatorSettings}
                onResetSettings={() => setSimulatorSettings(DEFAULT_SIMULATOR_SETTINGS)}
                comparison={comparison}
                onSaveComparisonSlot={saveComparisonSlot}
                onResetComparison={resetComparison}
                onRecordExperiment={recordExperiment}
              />
            )}

            {route === 'missions' && (
              <Missions
                progress={progress}
                onMissionCompleted={markMissionCompleted}
              />
            )}

            {route === 'learn' && (
              <Learn
                progress={progress}
                onDiscoverConcept={markConceptDiscovered}
                onTryInSimulator={(preset) =>
                  setSimulatorSettings((prev) => ({ ...prev, ...preset }))
                }
                onNavigate={navigate}
              />
            )}

            {route === 'about' && (
              <About
                progress={progress}
                onResetProgress={resetProgress}
                onNavigate={navigate}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}

export default App;
