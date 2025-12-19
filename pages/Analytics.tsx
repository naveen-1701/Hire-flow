import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const Analytics: React.FC = () => {
  const hiringVelocityData = [
    { name: 'Week 1', apps: 40, hires: 2 },
    { name: 'Week 2', apps: 55, hires: 3 },
    { name: 'Week 3', apps: 35, hires: 5 },
    { name: 'Week 4', apps: 80, hires: 8 },
    { name: 'Week 5', apps: 60, hires: 6 },
  ];

  const sourceData = [
    { name: 'Mon', value: 12 },
    { name: 'Tue', value: 19 },
    { name: 'Wed', value: 15 },
    { name: 'Thu', value: 25 },
    { name: 'Fri', value: 32 },
    { name: 'Sat', value: 10 },
    { name: 'Sun', value: 5 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Recruitment Analytics</h1>
      <p className="text-gray-500">Deep dive into hiring efficiency and funnel metrics.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Hiring Velocity */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-800">Hiring Velocity</h2>
            <select className="text-xs border-gray-300 rounded border px-2 py-1 outline-none">
              <option>Last Month</option>
              <option>Last Quarter</option>
            </select>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hiringVelocityData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{fill: '#9ca3af', fontSize: 12}} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{fill: '#9ca3af', fontSize: 12}} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Line type="monotone" dataKey="apps" stroke="#60a5fa" strokeWidth={3} dot={{r: 4}} name="Applications" />
                <Line type="monotone" dataKey="hires" stroke="#10b981" strokeWidth={3} dot={{r: 4}} name="Hires" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Application Volume Trend */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-bold text-gray-800 mb-6">Daily Application Volume</h2>
          <div className="h-72">
             <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sourceData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e5e7eb" />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#f59e0b" fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-gray-500 font-medium text-sm">Avg. Time to Hire</h3>
          <p className="text-3xl font-bold text-gray-800 mt-2">24 Days</p>
          <p className="text-green-600 text-sm mt-1">↓ 3 days from last month</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-gray-500 font-medium text-sm">Offer Acceptance Rate</h3>
          <p className="text-3xl font-bold text-gray-800 mt-2">78%</p>
          <p className="text-red-600 text-sm mt-1">↓ 2% from last month</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-gray-500 font-medium text-sm">Cost Per Hire</h3>
          <p className="text-3xl font-bold text-gray-800 mt-2">$1,250</p>
          <p className="text-green-600 text-sm mt-1">Stable</p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;