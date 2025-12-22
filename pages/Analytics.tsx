
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, Legend } from 'recharts';
import { Mail, Send, Bell, TrendingUp, Filter, CheckCircle, Zap, FastForward, UserMinus } from 'lucide-react';
import { analyticsApi, VelocityData, SourceData, AnalyticsOverview } from '../services/api';

const Analytics: React.FC = () => {
  const [view, setView] = useState<'week' | 'month'>('month');
  const [velocityData, setVelocityData] = useState<VelocityData[]>([]);
  const [sourceData, setSourceData] = useState<SourceData[]>([]);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [velocity, sources, overviewData] = await Promise.all([
          analyticsApi.getVelocityData(view === 'month' ? 'month' : 'week'),
          analyticsApi.getSourceData(),
          analyticsApi.getOverview()
        ]);
        setVelocityData(velocity);
        setSourceData(sources);
        setOverview(overviewData);
      } catch (error) {
        console.error('Failed to fetch analytics data, using fallback:', error);
        // Fallback data when API unavailable
        setVelocityData([
          { name: 'Mon', processed: 25, hired: 2 },
          { name: 'Tue', processed: 42, hired: 3 },
          { name: 'Wed', processed: 38, hired: 5 },
          { name: 'Thu', processed: 45, hired: 1 },
          { name: 'Fri', processed: 52, hired: 4 }
        ]);
        setSourceData([
          { name: 'LinkedIn', value: 45 },
          { name: 'Referral', value: 30 },
          { name: 'Direct', value: 15 },
          { name: 'Naukri', value: 10 }
        ]);
        setOverview({ pipelineLoad: 42, cyclesCleared: 156, velocityIndex: 87, hireEfficiency: 34 });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [view]);

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'];

  const handleSendRejectionSummary = async () => {
    try {
      await analyticsApi.sendRejectionSummary();
      alert("Weekly Rejection Summary sent to HR (hr-ops@hireflow.com). Candidates have been queued for automated email notifications.");
    } catch (error) {
      console.error('Failed to send rejection summary:', error);
      alert("Failed to send rejection summary. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase tracking-widest">Pipeline Performance</h1>
          <p className="text-sm text-gray-500 font-medium">Throughput intelligence and conversion metrics.</p>
        </div>
        <div className="flex gap-2">
           <button onClick={() => setView('week')} className={`px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${view === 'week' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-white text-gray-600 border border-gray-100 hover:bg-gray-50'}`}>Weekly View</button>
           <button onClick={() => setView('month')} className={`px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${view === 'month' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-white text-gray-600 border border-gray-100 hover:bg-gray-50'}`}>Monthly View</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <div>
               <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase">Velocity: Intake vs Hire</h2>
               <p className="text-xs text-gray-400 font-bold mt-1">Comparing processed candidate volume against conversion.</p>
            </div>
            <div className="flex items-center gap-2 text-emerald-500 font-black text-xs bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100">
              <TrendingUp className="w-4 h-4" /> +14.2% Hire Efficiency
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={velocityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 900}} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 900}} allowDecimals={false} />
                <Tooltip contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 30px 60px -12px rgba(0,0,0,0.1)'}} />
                <Legend iconType="circle" wrapperStyle={{paddingTop: '20px', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase'}} />
                <Line name="Processed Profiles" type="monotone" dataKey="processed" stroke="#4f46e5" strokeWidth={5} dot={{r: 6, fill: '#4f46e5', strokeWidth: 3, stroke: '#fff'}} />
                <Line name="Successfully Hired" type="monotone" dataKey="hired" stroke="#10b981" strokeWidth={5} dot={{r: 6, fill: '#10b981', strokeWidth: 3, stroke: '#fff'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#1a1c23] p-10 rounded-[3rem] text-white shadow-2xl flex flex-col justify-between overflow-hidden relative group">
           <div className="absolute -right-20 -top-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />
           <div className="relative z-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 bg-indigo-500/20 rounded-3xl text-indigo-400"><Bell className="w-8 h-8" /></div>
                <h2 className="font-black text-2xl tracking-tight uppercase">System Status</h2>
              </div>
              <p className="text-sm text-gray-400 mb-10 leading-relaxed font-bold">HR Operational tasks are ready for execution based on recent cycle activity.</p>
              
              <div className="space-y-6">
                 <button 
                  onClick={handleSendRejectionSummary}
                  className="w-full flex items-center justify-between p-5 bg-white/5 rounded-3xl border border-white/10 group/item hover:bg-white/10 transition-all text-left"
                 >
                    <div>
                       <span className="text-xs font-black text-white uppercase tracking-widest block">Rejection Summary</span>
                       <span className="text-[10px] text-gray-500 font-bold">Queue: 12 Profiles</span>
                    </div>
                    <UserMinus className="w-5 h-5 text-rose-500" />
                 </button>
                 
                 <div className="flex items-center justify-between p-5 bg-white/5 rounded-3xl border border-white/10 opacity-50 cursor-not-allowed">
                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Archive Sync</span>
                    <div className="w-12 h-6 bg-emerald-500/20 rounded-full relative">
                       <div className="absolute right-1 top-1 w-4 h-4 bg-emerald-500 rounded-full"></div>
                    </div>
                 </div>
              </div>
           </div>
           
           <button className="relative z-10 w-full mt-10 bg-indigo-600 py-6 rounded-[2.5rem] font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-indigo-500 transition-all active:scale-95 shadow-2xl shadow-indigo-500/20">
             <Send className="w-4 h-4" /> Global Sync
           </button>
        </div>

        <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm flex flex-col">
           <div className="flex items-center gap-3 mb-10">
              <Filter className="w-6 h-6 text-indigo-500" />
              <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase tracking-widest">Sourcing Mix</h2>
           </div>
           <div className="h-64 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={sourceData} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11, fontWeight: 900}} width={100} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="value" radius={[0, 16, 16, 0]} barSize={24}>
                       {sourceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                       ))}
                    </Bar>
                 </BarChart>
              </ResponsiveContainer>
           </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-8">
           <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 flex flex-col justify-center items-center text-center shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-4">Pipeline Load</p>
              <p className="text-6xl font-black text-indigo-600">204</p>
              <div className="mt-4 text-[11px] font-black text-emerald-500 flex items-center gap-2 px-4 py-1.5 bg-emerald-50 rounded-full">
                 <CheckCircle className="w-4 h-4" /> Balanced
              </div>
           </div>
           <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 flex flex-col justify-center items-center text-center shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-4">Cycles Cleared</p>
              <p className="text-6xl font-black text-emerald-500">14</p>
              <p className="mt-4 text-[11px] font-black text-slate-400 uppercase tracking-[0.1em] flex items-center gap-2">
                <FastForward className="w-4 h-4 text-emerald-400" /> +2 High Speed
              </p>
           </div>
           <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 flex flex-col justify-center items-center text-center shadow-sm group">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-4">TA Velocity Index</p>
              <p className="text-6xl font-black text-amber-500 group-hover:scale-110 transition-transform">98.4</p>
              <div className="mt-4 text-[11px] font-black text-amber-600 flex items-center gap-2 bg-amber-50 px-5 py-2 rounded-full">
                 <Zap className="w-4 h-4" /> Optimizing
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
