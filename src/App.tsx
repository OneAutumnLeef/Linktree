import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';

const StudioLogin = lazy(() => import('./pages/StudioLogin').then((m) => ({ default: m.StudioLogin })));
const StudioDashboard = lazy(() =>
  import('./pages/StudioDashboard').then((m) => ({ default: m.StudioDashboard })),
);

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/studio" element={<Suspense fallback={null}><StudioLogin /></Suspense>} />
      <Route
        path="/studio/dashboard"
        element={<Suspense fallback={null}><StudioDashboard /></Suspense>}
      />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
