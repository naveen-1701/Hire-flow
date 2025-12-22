
import React, { useState, useEffect } from 'react';
import { Clock, Calendar, CheckCircle2, Zap, Briefcase, Plus, X, BellRing, Info } from 'lucide-react';
import { slotsApi, panelistApi } from '../services/api';
import { InterviewSlot, ScreeningType, Skillset, Panelist } from '../types';

const PanelAvailability: React.FC = () => {
  const [slots, setSlots] = useState<InterviewSlot[]>([]);
  const [panelists, setPanelists] = useState<Panelist[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePanelist, setActivePanelist] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [slotsData, panelistsData] = await Promise.all([
          slotsApi.getAll(),
          panelistApi.getAll()
        ]);
        setSlots(slotsData);
        setPanelists(panelistsData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const upcomingWeekSlots = slots.filter(s => new Date(s.date) >= new Date());
  
  const dates = upcomingWeekSlots.map(s => new Date(s.date).getTime());
  const minDate = dates.length > 0 ? new Date(Math.min(...dates)).toLocaleDateString() : 'Today';
  const maxDate = dates.length > 0 ? new Date(Math.max(...dates)).toLocaleDateString() : 'Future';

  const getSlotsByType = () => {
    const types: Record<string, number> = { 'IS': 0, 'L1': 0, 'L2': 0, 'L3': 0 };
    upcomingWeekSlots.forEach(s => { if (s.type) types[s.type]++; });
    return types;
  };

  const getSlotsBySkill = () => {
    const skills: Record<string, number> = { 'Skill 1': 0, 'Skill 2': 0, 'Skill 3': 0, 'All': 0 };
    upcomingWeekSlots.forEach(s => { if (s.skillset) skills[s.skillset]++; });
    return skills;
  };

  const typeStats = getSlotsByType();
  const skillStats = getSlotsBySkill();

  const handleSendReminders = () => {
    const inactive = panelists.filter(p => !slots.some(s => s.interviewer === p.name && new Date(s.date) >= new Date()));
    alert(`System reminder broadcasted to ${inactive.length} panelists pending availability updates.`);
  };

  const handleAddSlot = (e: React.FormEvent, panelistName: string, panelistSkill: Skillset) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const newSlot: InterviewSlot = {
      id: Math.random().toString(36).substr(2, 9),
      date: formData.get('date') as string,
      timeStart: formData.get('timeStart') as string,
      timeEnd: formData.get('timeEnd') as string,
      interviewer: panelistName,
      isAvailable: true,
      type: formData.get('type') as ScreeningType,
      skillset: panelistSkill,
    };
    setSlots([newSlot, ...slots]);
    setActivePanelist(null);
  };

  return (
    <div className="space-y-8">
      <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5"><Zap className="w-48 h-48" /></div>
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start gap-8">
          <div className="flex-1">
            <h1 className="text-2xl font-black tracking-tight mb-2 uppercase">Availability Snapshot</h1>
            <div className="flex items-center gap-2 text-indigo-300 font-bold uppercase tracking-widest text-[9px]">
               <Calendar className="w-3.5 h-3.5" />
               <span>Cycle: {minDate} — {maxDate}</span>
            </div>
            
            <button 
              onClick={handleSendReminders}
              className="mt-6 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 transition-all active:scale-95 shadow-xl shadow-indigo-500/20"
            >
              <BellRing className="w-4 h-4" /> Broadcast Reminders
            </button>
          </div>

          <div className="lg:w-[500px] grid grid-cols-2 gap-4">
            <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
              <h3 className="text-[9px] font-black uppercase tracking-widest text-indigo-200 mb-4 border-b border-white/5 pb-2">Screening Type</h3>
              <div className="space-y-2">
                {Object.entries(typeStats).map(([type, count]) => (
                  <div key={type} className="flex justify-between items-center text-[10px] font-black uppercase tracking-tighter">
                    <span className="text-slate-400">{type} Rounds</span>
                    <span className="text-white bg-white/10 px-1.5 rounded">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
              <h3 className="text-[9px] font-black uppercase tracking-widest text-indigo-200 mb-4 border-b border-white/5 pb-2">Skill Affinity</h3>
              <div className="space-y-2">
                {Object.entries(skillStats).map(([skill, count]) => (
                  <div key={skill} className="flex justify-between items-center text-[10px] font-black uppercase tracking-tighter">
                    <span className="text-slate-400">{skill}</span>
                    <span className="text-white bg-white/10 px-1.5 rounded">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {panelists.map(panelist => (
          <div key={panelist.id} className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col relative group">
            <div className="flex items-center gap-4 mb-6 border-b border-gray-50 pb-4">
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-black uppercase tracking-tighter">
                {panelist.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h3 className="text-sm font-black text-gray-900 leading-tight">{panelist.name}</h3>
                <p className="text-[9px] text-gray-400 font-bold uppercase mt-0.5 tracking-tighter">{panelist.designation}</p>
                <span className="text-[8px] font-black text-indigo-600 uppercase bg-indigo-50 px-2 py-0.5 rounded-full mt-2 inline-block">Affinity: {panelist.skillset}</span>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-hidden">
              <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Active Windows</p>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                {slots.filter(s => s.interviewer === panelist.name).map(slot => (
                  <div key={slot.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 text-[10px]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3 h-3 text-indigo-400" />
                      <div>
                        <p className="font-black text-gray-900">{slot.date} @ {slot.timeStart}</p>
                        <p className="text-[8px] font-bold text-gray-400 uppercase">{slot.type} evaluation</p>
                      </div>
                    </div>
                    {slot.isAvailable ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Clock className="w-3.5 h-3.5 text-gray-300" />}
                  </div>
                ))}
              </div>
            </div>

            <button 
              onClick={() => setActivePanelist(panelist.id)}
              className="mt-6 w-full py-3 bg-white border border-gray-100 text-gray-900 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-sm hover:border-indigo-600 hover:text-indigo-600 transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-3.5 h-3.5" /> Register Availability
            </button>

            {activePanelist === panelist.id && (
              <div className="absolute inset-0 bg-white rounded-[2rem] z-20 p-6 flex flex-col border border-indigo-600 shadow-2xl animate-fadeIn">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-600">New Slot</h4>
                  <button onClick={() => setActivePanelist(null)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4 text-gray-400" /></button>
                </div>
                
                <form onSubmit={(e) => handleAddSlot(e, panelist.name, panelist.skillset)} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-gray-400 uppercase">Date</label>
                    <input type="date" name="date" required className="w-full bg-slate-50 border-none rounded-xl p-2.5 text-xs font-black" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-gray-400 uppercase">Start</label>
                      <input type="time" name="timeStart" required className="w-full bg-slate-50 border-none rounded-xl p-2.5 text-xs font-black" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-gray-400 uppercase">End</label>
                      <input type="time" name="timeEnd" required className="w-full bg-slate-50 border-none rounded-xl p-2.5 text-xs font-black" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-gray-400 uppercase">Type</label>
                    <select name="type" className="w-full bg-slate-50 border-none rounded-xl p-2.5 text-xs font-black uppercase">
                      <option value="IS">IS Round</option>
                      <option value="L1">L1 Tech</option>
                      <option value="L2">L2 System</option>
                      <option value="L3">L3 Culture</option>
                    </select>
                  </div>
                  <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl">Confirm Window</button>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PanelAvailability;
