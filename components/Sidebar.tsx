import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Calendar, 
  BarChart2, 
  Settings,
  Briefcase
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/candidates', icon: Users, label: 'Candidate Tracker' },
    { to: '/screening', icon: FileText, label: 'Screening' },
    { to: '/scheduling', icon: Calendar, label: 'Scheduling' },
    { to: '/analytics', icon: BarChart2, label: 'Analytics' },
  ];

  return (
    <aside className="w-64 bg-[#1a1c23] text-gray-300 flex flex-col h-screen fixed left-0 top-0 border-r border-gray-800 shadow-xl z-10">
      <div className="h-16 flex items-center px-6 border-b border-gray-700 bg-[#2e313b]">
        <Briefcase className="w-8 h-8 text-yellow-400 mr-3" />
        <span className="text-xl font-bold text-white tracking-tight">HireFlow</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-6">
        <div className="px-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Main Menu
        </div>
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center px-6 py-3 text-sm font-medium transition-colors duration-200 border-l-4 ${
                    isActive
                      ? 'bg-gray-800 text-yellow-400 border-yellow-400'
                      : 'hover:bg-gray-800 hover:text-white border-transparent'
                  }`
                }
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button className="flex items-center px-4 py-2 text-sm font-medium hover:text-white w-full transition-colors">
          <Settings className="w-5 h-5 mr-3" />
          Settings
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;