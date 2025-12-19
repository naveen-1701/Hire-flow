import React from 'react';
import * as LucideIcons from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  iconName: string;
  trend?: string;
  trendUp?: boolean;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, iconName, trend, trendUp, onClick }) => {
  // Dynamically resolve icon from Lucide
  const Icon = (LucideIcons as any)[iconName] || LucideIcons.HelpCircle;

  return (
    <div 
      onClick={onClick}
      className={`bg-white p-6 rounded-xl shadow-sm border border-gray-200 transition-all duration-200 
        ${onClick ? 'cursor-pointer hover:shadow-md hover:border-blue-400 hover:scale-[1.02] active:scale-95' : ''}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${onClick ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-sm">
          <span className={`font-medium ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
            {trendUp ? '↑' : '↓'} {trend}
          </span>
          <span className="text-gray-400 ml-2">vs last month</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;