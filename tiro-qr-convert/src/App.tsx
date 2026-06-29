import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import DownloadPage from './pages/DownloadPage';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/v/:id" element={<DownloadPage />} />
      <Route path="/admin" element={<Dashboard />} />
    </Routes>
  );
}
