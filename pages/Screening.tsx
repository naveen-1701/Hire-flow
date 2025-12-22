
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, Briefcase, Clock, ShieldCheck, Star, User
} from 'lucide-react';
import { candidateApi } from '../services/api';
import { Stage, Priority, Candidate } from '../types';

const Screening: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const data = await candidateApi.getAll();
        setCandidates(data);
      } catch (error) {
        console.error('Failed to fetch candidates:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCandidates();
  }, []);
  
  // Filter ONLY candidates in the Screening stage
  const screeningCandidates = candidates.filter(c => 
    c.stage === Stage.Screening && 
    (c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
     c.skillset.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getPriorityBadge = (p: Priority) => {
    switch(p) {
      case Priority.P1: return 'bg-rose-500 text-white';
      case Priority.P2: return 'bg-amber-500 text-white';
      case Priority.P3: return 'bg-emerald-500 text-white';
      default: return 'bg-gray-400 text-white';
    }
  };

  const handleProposeSchedule = (candidateId: string) => {
    // Navigate to the unified Evaluation Hub (Scheduling page) with the candidate pre-selected
    navigate(`/scheduling?candidateId=${candidateId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase tracking-widest">Screening Deck</h1>
          <p className="text-sm text-gray-500 font-medium italic">Evaluations for candidates awaiting initial validation.</p>
        </div>
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search deck..." 
            className="w-full pl-9 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-50 font-black text-black shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {screeningCandidates.map(c => (
          <div 
            key={c.id} 
            className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:border-indigo-100 transition-all overflow-hidden flex flex-col group"
          >
            <div className="p-8 border-b border-gray-50 bg-slate-50/50 flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black shadow-2xl shadow-indigo-200 text-xl">
                  {c.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-black text-gray-900 group-hover:text-indigo-600 transition-colors text-lg tracking-tight">{c.name}</h3>
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mt-0.5">{c.id}</p>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest shadow-sm ${getPriorityBadge(c.priority)}`}>
                {c.priority}
              </div>
            </div>

            <div className="p-8 flex-1 space-y-6">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-black text-black uppercase tracking-tight">{c.skillset}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-black text-black">{c.totalExp}Y Stack</span>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Notice</p>
                    <span className="text-xs font-black text-indigo-600">{c.servingNotice}</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Target</p>
                    <span className="text-xs font-black text-black">{c.preferredLocation}</span>
                  </div>
               </div>
            </div>

            <button 
              onClick={() => handleProposeSchedule(c.id)}
              className="px-8 py-5 bg-indigo-50/50 group-hover:bg-indigo-600 group-hover:text-white text-indigo-600 font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 cursor-pointer transition-all border-t border-gray-100"
            >
              <ShieldCheck className="w-4 h-4" /> Schedule Evaluation
            </button>
          </div>
        ))}

        {screeningCandidates.length === 0 && (
          <div className="col-span-full py-32 text-center bg-gray-50 rounded-[3rem] border-4 border-dashed border-gray-100">
            <User className="w-16 h-16 text-gray-200 mx-auto mb-6 opacity-50" />
            <h3 className="text-xl font-black text-gray-400 uppercase tracking-widest">Deck Empty</h3>
            <p className="text-sm text-gray-300 font-bold">No candidates currently await initial screening.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Screening;
