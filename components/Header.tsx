
import React from 'react';
import { useLocation } from 'react-router-dom';
import UserMenu from './UserMenu';

const Header: React.FC = () => {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path.includes('/candidates')) return 'Candidate Tracker';
    if (path.includes('/screening')) return 'AI Resume Screening';
    if (path.includes('/scheduling')) return 'Interview Scheduling';
    if (path.includes('/analytics')) return 'Recruitment Analytics';
    return 'HireFlow';
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-8 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">{getPageTitle()}</h1>
      </div>
      <div className="flex items-center gap-6">
        <UserMenu />
      </div>
    </header>
  );
};

export default Header;
