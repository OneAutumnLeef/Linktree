import { Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { StudioLogin } from './pages/StudioLogin';
import { StudioDashboard } from './pages/StudioDashboard';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/studio" element={<StudioLogin />} />
      <Route path="/studio/dashboard" element={<StudioDashboard />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
