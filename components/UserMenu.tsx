
import React, { useState, useRef, useEffect } from 'react';
import { User, Settings, Lock, LogOut, ChevronDown } from 'lucide-react';

const UserMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const menuItems = [
    { icon: Settings, label: 'Account Settings', onClick: () => alert('Settings clicked') },
    { icon: Lock, label: 'Reset Password', onClick: () => alert('Reset Password clicked') },
    { icon: LogOut, label: 'Logout', onClick: () => alert('Logout clicked'), className: 'text-red-600 hover:bg-red-50' },
  ];

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-1 pr-3 rounded-full hover:bg-gray-100 transition-all duration-200 outline-none"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center text-white font-bold shadow-md border-2 border-white">
          MK
        </div>
        <div className="hidden md:block text-left">
          <p className="text-sm font-bold text-gray-800 leading-none">Manoj K.</p>
          <p className="text-xs text-gray-500 mt-1">Hiring Manager</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 dropdown-enter">
          <div className="px-4 py-3 border-b border-gray-50 mb-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">User Account</p>
          </div>
          {menuItems.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                item.onClick();
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                item.className || 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserMenu;
