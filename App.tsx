
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import CandidateTracker from './pages/CandidateTracker';
import Screening from './pages/Screening';
import Scheduling from './pages/Scheduling';
import Analytics from './pages/Analytics';
import Archive from './pages/Archive';
import PanelAvailability from './pages/PanelAvailability';

const AppContent: React.FC = () => {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-[#f8fafc]">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden ml-64">
        <Header />
        <main className="flex-1 overflow-y-auto p-8 relative">
          <div key={location.pathname} className="max-w-7xl mx-auto page-transition">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/candidates" element={<CandidateTracker />} />
              <Route path="/screening" element={<Screening />} />
              <Route path="/scheduling" element={<Scheduling />} />
              <Route path="/availability" element={<PanelAvailability />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/archive" element={<Archive />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
