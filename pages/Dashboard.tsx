import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import StatCard from '../components/StatCard';
import { candidates } from '../services/mockData';
import { Stage } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  // Derived Stats
  const activeCandidates = candidates.filter(c => c.stage !== Stage.Rejected && c.stage !== Stage.Onboarded).length;
  const interviewsScheduled = 5; // Matches mock data available slots usage or hardcoded for demo
  const offersReleased = candidates.filter(c => c.stage === Stage.Offer).length;
  const totalOnboarded = candidates.filter(c => c.stage === Stage.Onboarded).length;

  // Chart Data Preparation
  const pipelineData = [
    { name: 'Screening', value: candidates.filter(c => c.stage === Stage.Screening).length },
    { name: 'L1 Round', value: candidates.filter(c => c.stage === Stage.L1).length },
    { name: 'L2 Round', value: candidates.filter(c => c.stage === Stage.L2).length },
    { name: 'HR Round', value: candidates.filter(c => c.stage === Stage.HR).length },
    { name: 'Offer', value: candidates.filter(c => c.stage === Stage.Offer).length },
  ];

  const COLORS = ['#94a3b8', '#60a5fa', '#3b82f6', '#2563eb', '#10b981'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Overview</h1>
          <p className="text-gray-500 mt-1">Welcome back. Here is your daily recruitment summary.</p>
        </div>
        <button 
          onClick={() => navigate('/candidates')}
          className="bg-yellow-400 text-gray-900 px-4 py-2 rounded-lg font-semibold hover:bg-yellow-500 transition-colors shadow-sm text-sm"
        >
          + Add Candidate
        </button>
      </div>

      {/* KPI Cards - Clickable for navigation */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Active Candidates" 
          value={activeCandidates} 
          iconName="Users" 
          trend="12%" 
          trendUp={true} 
          onClick={() => navigate('/candidates')}
        />
        <StatCard 
          label="Interviews Today" 
          value={interviewsScheduled} 
          iconName="Calendar" 
          trend="5%" 
          trendUp={true} 
          onClick={() => navigate('/scheduling')}
        />
        <StatCard 
          label="Offers Released" 
          value={offersReleased} 
          iconName="Award" 
          trend="2%" 
          trendUp={true} 
          onClick={() => navigate('/candidates')} 
        />
        <StatCard 
          label="Total Onboarded" 
          value={totalOnboarded} 
          iconName="CheckCircle" 
          trend="0%" 
          trendUp={false} 
          onClick={() => navigate('/analytics')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-bold text-gray-800 mb-6">Hiring Pipeline</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f9fafb'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {pipelineData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity / Shortcuts */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4 flex-1">
            <button 
              onClick={() => navigate('/candidates')}
              className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-100 group"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2 text-blue-600 group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
              </div>
              <span className="text-sm font-medium text-gray-700">Add Candidate</span>
            </button>
            <button 
              onClick={() => navigate('/scheduling')}
              className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-100 group"
            >
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mb-2 text-purple-600 group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
              <span className="text-sm font-medium text-gray-700">Schedule Interview</span>
            </button>
            <button 
              onClick={() => navigate('/screening')}
              className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-100 group"
            >
               <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mb-2 text-green-600 group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
              </div>
              <span className="text-sm font-medium text-gray-700">Screening</span>
            </button>
            <button 
              onClick={() => navigate('/analytics')}
              className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-100 group"
            >
               <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mb-2 text-orange-600 group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
              </div>
              <span className="text-sm font-medium text-gray-700">Analytics Report</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;