
import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, Filter, Eye, UserPlus, X, FileSpreadsheet, MapPin, 
  Clock, Zap, Download, Mail, Send, Calendar, Phone, Briefcase, FileText, Share2,
  Info, ChevronDown, User, Hash, Users
} from 'lucide-react';
import { candidateApi } from '../services/api';
import { Priority, Stage, Candidate, ServingNoticeStatus, Skillset } from '../types';
import { useSearchParams, useNavigate } from 'react-router-dom';

const CandidateTracker: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const stageParam = searchParams.get('stage');

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('All');
  const [showModal, setShowModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [previewCandidate, setPreviewCandidate] = useState<Candidate | null>(null);
  
  const csvInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  const calculatePriority = (lwdStr: string): Priority => {
    const lwd = new Date(lwdStr);
    const today = new Date();
    const diffTime = lwd.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 15) return Priority.P1;
    if (diffDays <= 30) return Priority.P2;
    return Priority.P3;
  };

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const data = await candidateApi.getAll();
        setCandidates(data);
      } catch (error) {
        console.error('Failed to fetch candidates, using fallback:', error);
        // Fallback sample data when API unavailable
        setCandidates([
          { id: 'CD-001', name: 'John Smith', email: 'john@example.com', mobile: '1234567890', skillset: Skillset.Skill1, totalExp: 5, relevantExp: 3, servingNotice: ServingNoticeStatus.Yes, lwd: new Date(Date.now() + 14*24*60*60*1000).toISOString().split('T')[0], currentLocation: 'New York', preferredLocation: 'Remote', currentCtc: 80000, expectedCtc: 100000, source: 'LinkedIn', stage: Stage.Screening, priority: Priority.P1, addedDate: new Date().toISOString().split('T')[0], resumeLink: '' },
          { id: 'CD-002', name: 'Jane Doe', email: 'jane@example.com', mobile: '0987654321', skillset: Skillset.Skill2, totalExp: 7, relevantExp: 5, servingNotice: ServingNoticeStatus.No, lwd: new Date(Date.now() + 45*24*60*60*1000).toISOString().split('T')[0], currentLocation: 'San Francisco', preferredLocation: 'San Francisco', currentCtc: 120000, expectedCtc: 150000, source: 'Referral', stage: Stage.Interview, priority: Priority.P2, addedDate: new Date().toISOString().split('T')[0], resumeLink: '' },
          { id: 'CD-003', name: 'Bob Wilson', email: 'bob@example.com', mobile: '5551234567', skillset: Skillset.Skill3, totalExp: 3, relevantExp: 2, servingNotice: ServingNoticeStatus.Yes, lwd: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0], currentLocation: 'Chicago', preferredLocation: 'Chicago', currentCtc: 60000, expectedCtc: 75000, source: 'Direct', stage: Stage.Offer, priority: Priority.P1, addedDate: new Date().toISOString().split('T')[0], resumeLink: '' }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchCandidates();
  }, []);

  useEffect(() => {
    if (stageParam) setStageFilter(stageParam);
  }, [stageParam]);

  const filteredCandidates = candidates.filter(c => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      c.name.toLowerCase().includes(term) || 
      c.email.toLowerCase().includes(term) ||
      c.skillset.toLowerCase().includes(term) ||
      c.id.toLowerCase().includes(term);
    const matchesStage = stageFilter === 'All' || c.stage === stageFilter;
    return matchesSearch && matchesStage;
  });

  const getPriorityStyle = (p: Priority) => {
    switch (p) {
      case Priority.P1: return 'bg-rose-50 text-rose-600 border border-rose-100';
      case Priority.P2: return 'bg-amber-50 text-amber-600 border border-amber-100';
      case Priority.P3: return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
      default: return 'bg-gray-50 text-gray-500 border border-gray-100';
    }
  };

  const renderStageBadge = (c: Candidate) => {
    if (c.stage === Stage.Rejected) {
      return (
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-rose-600 uppercase tracking-tight">Rejected</span>
          <span className="text-[8px] font-bold text-rose-400 uppercase">at {c.rejectionRound || 'Screening'}</span>
        </div>
      );
    }
    return <span className="text-[10px] font-black text-indigo-600 uppercase tracking-tight">{c.stage}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
            {/* Added missing import for Users icon */}
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-gray-900 tracking-tight uppercase">Talent Ecosystem</h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Enterprise Pipeline Hub</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowBulkModal(true)} className="px-4 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 flex items-center gap-2 transition-all">
            <FileSpreadsheet className="w-3.5 h-3.5" /> Bulk Intake
          </button>
          <button onClick={() => setShowModal(true)} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 flex items-center gap-2 transition-all">
            <UserPlus className="w-3.5 h-3.5" /> New Candidate
          </button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex items-center">
          <div className="pl-4 pr-2 text-gray-400"><Search className="w-4 h-4" /></div>
          <input 
            type="text" 
            placeholder="Search by skill domain, name, or candidate UID..." 
            className="flex-1 bg-transparent border-none py-3 font-bold text-xs focus:ring-0"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-2">
          <div className="pl-3 text-indigo-500"><Filter className="w-3.5 h-3.5" /></div>
          <select 
            className="bg-transparent border-none py-2 text-[10px] font-black uppercase tracking-widest cursor-pointer pr-10 focus:ring-0"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
          >
            <option value="All">Global Filter</option>
            {Object.values(Stage).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Table Interface */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left border-collapse min-w-[2200px]">
            <thead>
              <tr className="bg-gray-50/50 text-slate-400 text-[9px] font-black uppercase tracking-widest border-b border-gray-100">
                <th className="px-6 py-5 w-24 text-center">Urgency</th>
                <th className="px-6 py-5">Full Identity</th>
                <th className="px-6 py-5">Communications</th>
                <th className="px-6 py-5">Primary Tech Stack</th>
                <th className="px-6 py-5">Years of Exp (T/R)</th>
                <th className="px-6 py-5 text-center">Notice Status</th>
                <th className="px-6 py-5">Availability LWD</th>
                <th className="px-6 py-5">Projected Joining</th>
                <th className="px-6 py-5">Current Base</th>
                <th className="px-6 py-5">Preferred Hub</th>
                <th className="px-6 py-5">Pipeline Status</th>
                <th className="px-6 py-5">Acquisition Path</th>
                <th className="px-6 py-5">Dossier Owner</th>
                <th className="px-6 py-5 text-right sticky right-0 bg-white/95 backdrop-blur-sm shadow-[-12px_0_15px_-4px_rgba(0,0,0,0.03)]">Action Center</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredCandidates.map((c) => {
                const priority = calculatePriority(c.lastWorkingDay);
                const isRejected = c.stage === Stage.Rejected;
                
                return (
                  <tr key={c.id} className={`hover:bg-indigo-50/5 transition-all group ${isRejected ? 'bg-rose-50/20' : ''}`}>
                    <td className="px-6 py-6">
                      <div className={`px-2 py-1 rounded-lg text-[9px] font-black text-center tracking-tighter ${getPriorityStyle(priority)}`}>
                        {priority}
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black ${isRejected ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-600'}`}>
                           {c.name.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                          <span className={`text-[13px] font-black leading-tight ${isRejected ? 'text-rose-700' : 'text-gray-900'}`}>{c.name}</span>
                          <span className="text-[9px] text-gray-400 font-bold uppercase mt-0.5">{c.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex flex-col text-[10px] font-bold text-gray-500 space-y-1">
                        <div className="flex items-center gap-1.5"><Phone className="w-3 h-3 text-indigo-400" /> {c.mobile}</div>
                        <div className="flex items-center gap-1.5"><Mail className="w-3 h-3 text-indigo-400" /> {c.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <span className="text-[9px] font-black text-indigo-600 uppercase bg-indigo-50 px-3 py-1.5 rounded-full">
                        {c.skillset}
                      </span>
                    </td>
                    <td className="px-6 py-6 text-[11px] font-black text-gray-800">
                      {c.totalExp}Y <span className="text-gray-300 mx-1">/</span> <span className="text-indigo-500">{c.relevantExp}Y</span>
                    </td>
                    <td className="px-6 py-6 text-center">
                      <span className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest border-2 ${c.servingNotice === 'No' ? 'bg-rose-600 text-white border-rose-700' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                        {c.servingNotice}
                      </span>
                    </td>
                    <td className="px-6 py-6 text-[11px] font-black text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-gray-300" />
                        {c.lastWorkingDay}
                      </div>
                    </td>
                    <td className="px-6 py-6 text-[10px] font-bold text-gray-400 italic">
                      {c.nextJoiningDate || 'TBD'}
                    </td>
                    <td className="px-6 py-6 text-[10px] font-black text-gray-700 uppercase">
                      {c.currentLocation}
                    </td>
                    <td className="px-6 py-6 text-[10px] font-black text-indigo-600 uppercase">
                      {c.preferredLocation}
                    </td>
                    <td className="px-6 py-6">
                      {renderStageBadge(c)}
                    </td>
                    <td className="px-6 py-6 text-[9px] font-black text-gray-400 uppercase tracking-widest">
                      {c.sourceChannel}
                    </td>
                    <td className="px-6 py-6 text-[9px] font-black text-slate-800 uppercase tracking-widest">
                      {c.sourcer}
                    </td>
                    <td className="px-6 py-6 text-right sticky right-0 bg-white/95 backdrop-blur-sm shadow-[-12px_0_15px_-4px_rgba(0,0,0,0.03)]">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setPreviewCandidate(c)} className="p-2.5 bg-gray-50 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => navigate(`/scheduling?candidateId=${c.id}`)} className="p-2.5 bg-gray-50 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                          <Zap className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredCandidates.length === 0 && (
            <div className="py-32 flex flex-col items-center justify-center bg-gray-50/50">
               <User className="w-16 h-16 text-gray-200 mb-4" />
               <p className="text-xs font-black text-gray-400 uppercase tracking-[0.4em]">Zero Assets Identified</p>
               <p className="text-[10px] text-gray-400 mt-2 font-bold uppercase tracking-widest">Modify your search criteria</p>
            </div>
          )}
        </div>
      </div>

      {/* Resume Preview Overlay */}
      {previewCandidate && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md">
           <div className="bg-white w-full max-w-4xl h-[90vh] rounded-[3rem] overflow-hidden flex flex-col shadow-2xl animate-fadeIn">
              <div className="p-8 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                 <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-3xl bg-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-xl shadow-indigo-100">
                       {previewCandidate.name.charAt(0)}
                    </div>
                    <div>
                       <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight leading-none">{previewCandidate.name}</h2>
                       <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mt-2">Dossier ID: {previewCandidate.id}</p>
                    </div>
                 </div>
                 <button onClick={() => setPreviewCandidate(null)} className="p-3 hover:bg-gray-200 rounded-2xl transition-all"><X className="w-6 h-6 text-gray-400" /></button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-12 bg-slate-50 flex justify-center custom-scrollbar">
                 <div className="bg-white w-full max-w-[800px] shadow-sm p-16 space-y-12 rounded-xl text-slate-800 font-serif">
                    <div className="text-center border-b border-slate-100 pb-8 space-y-2">
                       <h1 className="text-4xl font-bold uppercase tracking-[0.15em]">{previewCandidate.name}</h1>
                       <div className="flex justify-center gap-6 text-[12px] font-sans font-black uppercase text-slate-400 tracking-widest">
                          <span>{previewCandidate.email}</span>
                          <span>{previewCandidate.mobile}</span>
                          <span>{previewCandidate.currentLocation}</span>
                       </div>
                    </div>

                    <div className="grid grid-cols-12 gap-10">
                       <div className="col-span-4 space-y-8 font-sans">
                          <section className="space-y-3">
                             <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Qualifications</h3>
                             <div className="space-y-2">
                                <div className="p-3 bg-slate-50 rounded-xl">
                                   <p className="text-[8px] font-black text-slate-400 uppercase">Experience</p>
                                   <p className="text-sm font-black">{previewCandidate.totalExp} Years</p>
                                </div>
                                <div className="p-3 bg-indigo-50/50 rounded-xl">
                                   <p className="text-[8px] font-black text-indigo-400 uppercase">Skill Domain</p>
                                   <p className="text-sm font-black text-indigo-700">{previewCandidate.skillset}</p>
                                </div>
                             </div>
                          </section>
                          <section className="space-y-3">
                             <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Tech Artifacts</h3>
                             <div className="flex flex-wrap gap-2">
                                {['React', 'Node.js', 'Typescript', 'System Arch', 'Cloud Ops'].map(s => (
                                   <span key={s} className="px-2.5 py-1 bg-slate-100 text-[9px] font-black uppercase rounded-lg">{s}</span>
                                ))}
                             </div>
                          </section>
                       </div>
                       <div className="col-span-8 space-y-8">
                          <section className="space-y-3">
                             <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 border-b border-slate-50 pb-2">Professional Thesis</h3>
                             <p className="text-xs leading-relaxed opacity-70">"Strategic technical lead with demonstrated excellence in building scalable {previewCandidate.skillset} architectures. Expert in end-to-end lifecycle management and system optimization protocols for high-load enterprise environments."</p>
                          </section>
                          <section className="space-y-6">
                             <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 border-b border-slate-50 pb-2">Engagement History</h3>
                             <div className="space-y-6">
                                <div className="relative pl-6 border-l-2 border-indigo-50">
                                   <div className="absolute -left-[5px] top-0 w-2 h-2 bg-indigo-600 rounded-full" />
                                   <div className="flex justify-between items-baseline">
                                      <h4 className="text-sm font-bold uppercase tracking-tight">Engineering Manager • TechCorp</h4>
                                      <span className="text-[9px] font-black text-slate-400 uppercase">2021 — PRESENT</span>
                                   </div>
                                   <p className="text-[10px] opacity-70 mt-2">Engineered microservices orchestration layer reducing system latency by 45%. Lead architect for the proprietary data streaming platform.</p>
                                </div>
                                <div className="relative pl-6 border-l-2 border-slate-50">
                                   <div className="absolute -left-[5px] top-0 w-2 h-2 bg-slate-300 rounded-full" />
                                   <div className="flex justify-between items-baseline">
                                      <h4 className="text-sm font-bold uppercase tracking-tight">Senior Developer • Innovate Hub</h4>
                                      <span className="text-[9px] font-black text-slate-400 uppercase">2018 — 2021</span>
                                   </div>
                                   <p className="text-[10px] opacity-70 mt-2">Spearheaded the UI/UX component library modernization. Implemented strict automated testing protocols for zero-defect releases.</p>
                                </div>
                             </div>
                          </section>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="p-8 bg-white border-t border-gray-100 flex justify-end gap-3">
                 <button onClick={() => setPreviewCandidate(null)} className="px-8 py-4 text-[11px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors">Discard View</button>
                 <button onClick={() => { navigate(`/scheduling?candidateId=${previewCandidate.id}`); setPreviewCandidate(null); }} className="px-10 py-4 bg-indigo-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-2xl hover:bg-indigo-700 transition-all active:scale-95">Initiate Evaluation</button>
              </div>
           </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/70 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-[3rem] p-10 space-y-10 animate-fadeInScale shadow-2xl">
             <div className="flex justify-between items-center border-b border-gray-50 pb-6">
                <div>
                   <h2 className="text-lg font-black uppercase tracking-widest">Mass Intake Control</h2>
                   <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Ingest multiple talent artifacts</p>
                </div>
                <button onClick={() => setShowBulkModal(false)} className="p-3 hover:bg-gray-100 rounded-2xl transition-all"><X className="w-5 h-5 text-gray-400" /></button>
             </div>
             
             <div className="space-y-4">
                <div onClick={() => csvInputRef.current?.click()} className="p-8 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] text-center cursor-pointer hover:border-indigo-400 transition-all group">
                   <FileSpreadsheet className="w-10 h-10 mx-auto mb-4 text-indigo-500 group-hover:scale-110 transition-transform" />
                   <p className="text-[11px] font-black uppercase tracking-widest text-gray-900">Upload Data Archive (CSV)</p>
                   <input type="file" ref={csvInputRef} className="hidden" accept=".csv" />
                </div>
                <div onClick={() => resumeInputRef.current?.click()} className="p-8 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] text-center cursor-pointer hover:border-indigo-400 transition-all group">
                   <Briefcase className="w-10 h-10 mx-auto mb-4 text-indigo-500 group-hover:scale-110 transition-transform" />
                   <p className="text-[11px] font-black uppercase tracking-widest text-gray-900">Zip Resource Dossiers</p>
                   <input type="file" ref={resumeInputRef} className="hidden" multiple accept=".pdf, .zip" />
                </div>
             </div>
             
             <div className="flex gap-4">
                <button onClick={() => setShowBulkModal(false)} className="flex-1 py-5 border border-gray-200 text-gray-400 rounded-3xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-gray-50 transition-all active:scale-95">Cancel Operation</button>
                <button onClick={() => setShowBulkModal(false)} className="flex-[2] py-5 bg-indigo-600 text-white rounded-3xl text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">Execute Import Cycle</button>
             </div>
          </div>
        </div>
      )}

      {/* Manual Entry Form */}
      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/70 backdrop-blur-md overflow-y-auto">
           <div className="bg-white w-full max-w-5xl rounded-[3.5rem] p-12 animate-fadeInScale my-8 shadow-2xl">
              <div className="flex justify-between items-center mb-12 border-b border-gray-50 pb-8">
                 <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600">
                       <UserPlus className="w-7 h-7" />
                    </div>
                    <div>
                       <h2 className="text-3xl font-black uppercase tracking-tight text-gray-900 leading-none">Resource Enrollment</h2>
                       <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.3em] mt-3">Individual Talent Protocol</p>
                    </div>
                 </div>
                 <button onClick={() => setShowModal(false)} className="p-4 hover:bg-gray-100 rounded-[2rem] transition-all"><X className="w-6 h-6 text-gray-400" /></button>
              </div>
              
              <form onSubmit={(e) => { e.preventDefault(); setShowModal(false); }} className="space-y-12">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    {/* Identification Block */}
                    <div className="space-y-8">
                       <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-500 flex items-center gap-3">
                          <User className="w-4 h-4" /> Identity & Artifacts
                       </h3>
                       <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Full Legal Name</label>
                             <input placeholder="Ex: Rahul Sharma" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-bold text-sm outline-none transition-all" required />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Professional Email</label>
                             <input type="email" placeholder="rahul@domain.com" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-bold text-sm outline-none transition-all" required />
                          </div>
                       </div>
                       <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Communications Access (Mobile)</label>
                             <input placeholder="+91 99887 76655" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-bold text-sm outline-none transition-all" required />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Skill Domain Vertical</label>
                             <select className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-black text-xs uppercase outline-none transition-all cursor-pointer">
                                <option>Skill 1</option>
                                <option>Skill 2</option>
                                <option>Skill 3</option>
                             </select>
                          </div>
                       </div>
                    </div>

                    {/* Matrix Block */}
                    <div className="space-y-8">
                       <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-500 flex items-center gap-3">
                          <Hash className="w-4 h-4" /> Expertise Metrics
                       </h3>
                       <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Total Career Arc (Yrs)</label>
                             <input type="number" step="0.1" placeholder="8.5" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-bold text-sm outline-none transition-all" required />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Relevant Core Experience (Yrs)</label>
                             <input type="number" step="0.1" placeholder="6.2" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-bold text-sm outline-none transition-all" required />
                          </div>
                       </div>
                       <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Notice Engagement Status</label>
                             <select className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-black text-xs uppercase outline-none transition-all cursor-pointer">
                                <option value="Yes">Serving Notice</option>
                                <option value="No">No, Standard Period</option>
                                <option value="Already Served">Immediately Available</option>
                             </select>
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Artifact Availability LWD</label>
                             <input type="date" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-black text-xs outline-none transition-all" required />
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Logistics Block */}
                 <div className="pt-12 border-t border-gray-50 grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-8">
                       <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-500 flex items-center gap-3">
                          <MapPin className="w-4 h-4" /> Geolocation & Mobility
                       </h3>
                       <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Current Base Base</label>
                             <input placeholder="Ex: Pune" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-bold text-sm outline-none transition-all" />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Target Hub Location</label>
                             <input placeholder="Ex: Remote" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-bold text-sm outline-none transition-all" />
                          </div>
                       </div>
                    </div>

                    <div className="space-y-8">
                       <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-500 flex items-center gap-3">
                          <Share2 className="w-4 h-4" /> Pipeline Alignment
                       </h3>
                       <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Acquisition Channel</label>
                             <input placeholder="LinkedIn / Direct" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-bold text-sm outline-none transition-all" />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-500 uppercase px-1">Internal Owner / Sourcer</label>
                             <input placeholder="Anita R" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-indigo-100 focus:bg-white font-bold text-sm outline-none transition-all" />
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="pt-12 flex justify-end items-center gap-8">
                    <button type="button" onClick={() => setShowModal(false)} className="text-[11px] font-black uppercase tracking-[0.4em] text-gray-400 hover:text-gray-900 transition-all">Abort Request</button>
                    <button type="submit" className="px-16 py-6 bg-indigo-600 text-white rounded-[2.5rem] text-[11px] font-black uppercase tracking-[0.4em] shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-4">
                      <Send className="w-5 h-5" /> Execute Protocol
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default CandidateTracker;
