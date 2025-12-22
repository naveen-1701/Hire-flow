
import React, { useState, useEffect } from 'react';
import { 
  Clock, User, CheckCircle2, Calendar as CalendarIcon, 
  Mail, Video, BellRing, Info, ShieldCheck, Briefcase, Star, Send, ExternalLink, X, ChevronRight
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { slotsApi, candidateApi, interviewApi } from '../services/api';
import { InterviewSlot, ScreeningType, Candidate, Interview } from '../types';

const Scheduling: React.FC = () => {
  const [searchParams] = useSearchParams();
  const preSelectedId = searchParams.get('candidateId');

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [interviewSlots, setInterviewSlots] = useState<InterviewSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(preSelectedId || '');
  const [roundType, setRoundType] = useState<ScreeningType>('IS');
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [isScheduling, setIsScheduling] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [candidatesData, slotsData, interviewsData] = await Promise.all([
          candidateApi.getAll(),
          slotsApi.getAvailable(),
          interviewApi.getAll()
        ]);
        setCandidates(candidatesData);
        setInterviewSlots(slotsData);
        setInterviews(interviewsData);
        if (!preSelectedId && candidatesData.length > 0) {
          setSelectedCandidateId(candidatesData[0].id);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [preSelectedId]);

  const selectedCandidate = candidates.find(c => c.id === selectedCandidateId);
  
  const filteredSlots = interviewSlots.filter(s => 
    s.isAvailable && 
    s.type === roundType && 
    (s.skillset === 'All' || s.skillset === selectedCandidate?.skillset)
  );

  const handleSchedule = async () => {
    const slot = interviewSlots.find(s => s.id === selectedSlotId);
    if (!slot || !selectedCandidate) return;

    setIsScheduling(true);
    try {
      const newInterview = await interviewApi.schedule({
        candidateId: selectedCandidate.id,
        candidateName: selectedCandidate.name,
        candidateEmail: selectedCandidate.email,
        interviewerName: slot.interviewer,
        date: slot.date,
        time: slot.timeStart,
        roundType: roundType,
      });

      setInterviews([newInterview, ...interviews]);
      setSelectedSlotId(null);
      alert(`INVITE SENT: Teams meeting link and interview details dispatched to ${selectedCandidate.email}. Candidate 24h reminder and Panelist morning-of reminder are now queued.`);
    } catch (error) {
      console.error('Failed to schedule interview:', error);
      alert('Failed to schedule interview. Please try again.');
    } finally {
      setIsScheduling(false);
    }
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
         <div>
           <h1 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Evaluation Hub</h1>
           <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1 opacity-60">Unified Scheduling & Sync</p>
         </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
         {/* Config Panel */}
         <div className="lg:col-span-4 space-y-6">
           <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
             <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">1. Candidate Selection</label>
                <select 
                  className="w-full bg-gray-50 border-none rounded-xl p-3 text-xs font-black" 
                  value={selectedCandidateId} 
                  onChange={(e) => setSelectedCandidateId(e.target.value)}
                >
                  {candidates.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                
                {selectedCandidate && (
                  <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-black text-sm">
                      {selectedCandidate.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-black text-gray-900">{selectedCandidate.name}</p>
                      <p className="text-[9px] font-bold text-indigo-500 uppercase mt-0.5">{selectedCandidate.skillset} Affinity</p>
                    </div>
                  </div>
                )}
             </div>

             <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">2. Assessment Round</label>
                <div className="grid grid-cols-2 gap-2">
                  {['IS', 'L1', 'L2', 'L3'].map((type) => (
                    <button
                      key={type}
                      onClick={() => {setRoundType(type as ScreeningType); setSelectedSlotId(null);}}
                      className={`py-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${roundType === type ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}
                    >
                      {type} Round
                    </button>
                  ))}
                </div>
             </div>

             <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex items-start gap-3">
               <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
               <p className="text-[9px] text-amber-800 font-bold leading-relaxed uppercase tracking-tighter">
                 Filtering {roundType} slots for {selectedCandidate?.skillset} domain expertise.
               </p>
             </div>
           </div>
         </div>

         {/* Slot Picker */}
         <div className="lg:col-span-8 space-y-6">
            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col h-full">
               <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Available Windows</h2>
                  <span className="text-[9px] font-black text-indigo-500 bg-indigo-50 px-2 py-1 rounded-md uppercase">{filteredSlots.length} Matching slots</span>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                  {filteredSlots.length > 0 ? filteredSlots.map((slot) => (
                    <div 
                      key={slot.id} 
                      onClick={() => setSelectedSlotId(slot.id)} 
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${selectedSlotId === slot.id ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-gray-50 hover:border-indigo-100'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedSlotId === slot.id ? 'bg-white/20' : 'bg-gray-50'}`}>
                           <CalendarIcon className={`w-4 h-4 ${selectedSlotId === slot.id ? 'text-white' : 'text-indigo-600'}`} />
                        </div>
                        <div>
                           <p className="text-xs font-black">{slot.interviewer}</p>
                           <p className={`text-[9px] font-bold mt-0.5 ${selectedSlotId === slot.id ? 'text-white/60' : 'text-gray-400'}`}>
                             {slot.date} • {slot.timeStart}
                           </p>
                        </div>
                      </div>
                      {selectedSlotId === slot.id && <CheckCircle2 className="w-5 h-5" />}
                    </div>
                  )) : (
                    <div className="col-span-full py-12 text-center border-2 border-dashed border-gray-50 rounded-2xl">
                       <p className="text-[10px] text-gray-300 font-black uppercase tracking-widest">No matching slots for this configuration.</p>
                    </div>
                  )}
               </div>

               <div className="mt-6 flex justify-end">
                  <button 
                    disabled={!selectedSlotId || isScheduling}
                    onClick={handleSchedule}
                    className={`px-10 py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 transition-all ${selectedSlotId ? 'bg-indigo-600 text-white shadow-xl hover:bg-indigo-700' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}
                  >
                    {isScheduling ? "Syncing..." : "Schedule & Send Invites"}
                    {!isScheduling && <Send className="w-3.5 h-3.5" />}
                  </button>
               </div>
            </div>
         </div>
       </div>

       {/* Evaluations Feed */}
       <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl overflow-hidden relative">
          <div className="absolute top-0 right-0 p-8 opacity-5"><ShieldCheck className="w-48 h-48" /></div>
          <div className="relative z-10 flex justify-between items-end mb-8 border-b border-white/5 pb-6">
             <div>
                <h2 className="text-lg font-black uppercase tracking-widest">Evaluations Timeline</h2>
                <p className="text-[9px] text-slate-500 font-bold uppercase mt-1 tracking-tighter">Automated communication & reminder status</p>
             </div>
             <div className="flex items-center gap-4 text-[9px] font-black uppercase text-slate-400 tracking-widest">
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 bg-emerald-500 rounded-full" /> Email Sent</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 bg-amber-500 rounded-full" /> Pending Reminder</div>
             </div>
          </div>

          <div className="space-y-3">
             {interviews.map((int) => (
               <div key={int.id} className="flex items-center gap-6 p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all group">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-black text-xs uppercase border border-indigo-500/30">
                     {int.roundType}
                  </div>
                  
                  <div className="flex-1 grid grid-cols-4 gap-4 items-center">
                    <div>
                        <p className="text-xs font-black">{int.candidateName}</p>
                        <p className="text-[9px] text-slate-500 font-bold uppercase mt-0.5">{int.id}</p>
                    </div>
                    <div>
                        <p className="text-xs font-black">{int.interviewerName}</p>
                        <p className="text-[9px] text-indigo-400 font-bold uppercase mt-0.5">{int.date} @ {int.time}</p>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="flex flex-col items-center opacity-60">
                          <Mail className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-[7px] font-black uppercase mt-1">Invite</span>
                       </div>
                       <div className="flex flex-col items-center opacity-60">
                          <BellRing className="w-3.5 h-3.5 text-amber-500" />
                          <span className="text-[7px] font-black uppercase mt-1">Cand. -24h</span>
                       </div>
                       <div className="flex flex-col items-center opacity-60">
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          <span className="text-[7px] font-black uppercase mt-1">Panelist D-Day</span>
                       </div>
                    </div>
                    <div className="flex justify-end gap-2">
                       <a href={int.meetingLink} target="_blank" rel="noreferrer" className="p-2.5 bg-white/10 rounded-xl hover:bg-indigo-600 transition-colors">
                          <Video className="w-3.5 h-3.5 text-white" />
                       </a>
                       <button className="p-2.5 bg-white/5 rounded-xl hover:bg-rose-500/20 text-slate-400 hover:text-rose-500 transition-colors">
                          <X className="w-3.5 h-3.5" />
                       </button>
                    </div>
                  </div>
               </div>
             ))}
          </div>
       </div>
    </div>
  );
};

export default Scheduling;
