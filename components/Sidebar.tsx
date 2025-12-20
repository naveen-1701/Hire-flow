
import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileSearch, 
  Calendar, 
  BarChart2, 
  Settings,
  Briefcase,
  Archive,
  UserCheck,
  Zap
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/candidates', icon: Users, label: 'Candidate Tracker' },
    { to: '/scheduling', icon: Zap, label: 'Evaluation Hub' },
    { to: '/screening', icon: FileSearch, label: 'Screening Deck' },
    { to: '/availability', icon: UserCheck, label: 'Panel Availability' },
    { to: '/analytics', icon: BarChart2, label: 'Analytics' },
    { to: '/archive', icon: Archive, label: 'Archive' },
  ];

  return (
    <aside className="w-64 bg-[#1a1c23] text-gray-300 flex flex-col h-screen fixed left-0 top-0 border-r border-gray-800 shadow-xl z-10">
      <div className="h-16 flex items-center px-6 border-b border-gray-700 bg-[#2e313b]">
        <Briefcase className="w-8 h-8 text-yellow-400 mr-3" />
        <span className="text-xl font-bold text-white tracking-tight uppercase">HireFlow</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-6">
        <div className="px-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-widest opacity-30">
          Main Control
        </div>
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center px-6 py-4 text-xs font-black uppercase tracking-widest transition-all border-l-4 ${
                    isActive
                      ? 'bg-indigo-600/10 text-white border-indigo-500'
                      : 'hover:bg-gray-800/50 hover:text-white border-transparent'
                  }`
                }
              >
                <item.icon className="w-4 h-4 mr-3" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button className="flex items-center px-4 py-2 text-xs font-bold hover:text-white w-full transition-colors opacity-40 hover:opacity-100">
          <Settings className="w-4 h-4 mr-3" />
          System Settings
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
