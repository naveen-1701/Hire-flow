
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import StatCard from '../components/StatCard';
import { analyticsApi, DashboardStats, PipelineData } from '../services/api';
import { Stage } from '../types';
import { Zap, Users, Award, CheckCircle } from 'lucide-react';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    activePipeline: 0,
    evaluationsToday: 0,
    offersPending: 0,
    successfulHires: 0
  });
  const [pipelineData, setPipelineData] = useState<PipelineData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardStats, pipeline] = await Promise.all([
          analyticsApi.getDashboardStats(),
          analyticsApi.getPipelineData()
        ]);
        setStats(dashboardStats);
        setPipelineData(pipeline);
      } catch (error) {
        console.error('Failed to fetch dashboard data, using fallback:', error);
        // Fallback data when API is unavailable
        setStats({ activePipeline: 42, evaluationsToday: 8, offersPending: 5, successfulHires: 12 });
        setPipelineData([
          { name: 'Screening', value: 18 },
          { name: 'Interview', value: 12 },
          { name: 'Offer', value: 5 },
          { name: 'Onboarded', value: 7 }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#10b981'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Talent Control Center</h1>
          <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1 opacity-60">Real-time performance metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Active Pipeline" value={stats.activePipeline} iconName="Users" trend="12.4%" trendUp={true} onClick={() => navigate('/candidates')} />
        <StatCard label="Evaluations Today" value={stats.evaluationsToday} iconName="Zap" trend="5.1%" trendUp={true} onClick={() => navigate('/scheduling')} />
        <StatCard label="Offers Pending" value={stats.offersPending} iconName="Award" trend="2.3%" trendUp={true} onClick={() => navigate(`/candidates?stage=${Stage.Offer}`)} />
        <StatCard label="Successful Hires" value={stats.successfulHires} iconName="CheckCircle" trend="0%" trendUp={false} onClick={() => navigate(`/candidates?stage=${Stage.Onboarded}`)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Pipeline Velocity</h2>
            <div className="flex gap-4">
               <div className="flex items-center gap-1.5 text-[9px] font-black uppercase text-indigo-500"><div className="w-2 h-2 bg-indigo-500 rounded-full" /> Load</div>
               <div className="flex items-center gap-1.5 text-[9px] font-black uppercase text-emerald-500"><div className="w-2 h-2 bg-emerald-500 rounded-full" /> Output</div>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} allowDecimals={false} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                  {pipelineData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#1a1c23] p-8 rounded-[2.5rem] shadow-2xl flex flex-col justify-between overflow-hidden relative group">
           <div className="absolute -right-20 -top-20 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/30 transition-all" />
           <div className="relative z-10 space-y-8">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-500/20 rounded-2xl text-indigo-400"><Zap className="w-6 h-6" /></div>
                <h2 className="font-black text-lg text-white tracking-tight uppercase">Quick Access</h2>
              </div>
              
              <div className="space-y-3">
                 <button onClick={() => navigate('/scheduling')} className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Schedule Evaluation</span>
                    <Zap className="w-4 h-4 text-indigo-500" />
                 </button>
                 <button onClick={() => navigate('/availability')} className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">View Panels</span>
                    <Users className="w-4 h-4 text-emerald-500" />
                 </button>
                 <button onClick={() => navigate('/analytics')} className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">View Insights</span>
                    <Award className="w-4 h-4 text-amber-500" />
                 </button>
              </div>
           </div>
           
           <div className="relative z-10 pt-6 mt-6 border-t border-white/5">
              <div className="flex justify-between items-center text-white mb-2">
                 <span className="text-[9px] font-black uppercase text-gray-500 tracking-[0.2em]">Efficiency Rating</span>
                 <span className="text-xs font-black">98.2%</span>
              </div>
              <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                 <div className="w-[98%] h-full bg-indigo-500" />
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
