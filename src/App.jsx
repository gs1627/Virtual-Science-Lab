import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ThemeProvider from './app/providers/ThemeProvider';
import Layout from './components/layout/Layout';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const PhysicsLab = lazy(() => import('./pages/PhysicsLab'));
const ChemistryLab = lazy(() => import('./pages/ChemistryLab'));
const MyExperiments = lazy(() => import('./pages/MyExperiments'));
const MyProgress = lazy(() => import('./pages/MyProgress'));
const Settings = lazy(() => import('./pages/Settings'));
const ExperimentPage = lazy(() => import('./pages/ExperimentPage'));

function RouteLoader() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="flex flex-col items-center gap-3 text-slate-500">
        <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin" />
        <span className="text-xs font-semibold tracking-wide">Loading module…</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Layout>
          {({ searchQuery }) => (
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route path="/" element={<Dashboard searchQuery={searchQuery} />} />
                <Route path="/physics" element={<PhysicsLab />} />
                <Route path="/chemistry" element={<ChemistryLab />} />
                <Route path="/experiments" element={<MyExperiments />} />
                <Route path="/progress" element={<MyProgress />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/experiment/:id" element={<ExperimentPage />} />
              </Routes>
            </Suspense>
          )}
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
}
