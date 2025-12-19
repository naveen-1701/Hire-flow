import React, { useState, useEffect } from 'react';
import { Clock, User, ChevronRight, CheckCircle } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { interviewSlots, candidates } from '../services/mockData';
import { InterviewSlot } from '../types';

const Scheduling: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preSelectedId = searchParams.get('candidateId');

  const [selectedDate, setSelectedDate] = useState<string>('2023-11-06');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(preSelectedId || candidates[0]?.id || '');
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  useEffect(() => {
    if (preSelectedId) {
      setSelectedCandidateId(preSelectedId);
    }
  }, [preSelectedId]);

  const availableSlots = interviewSlots.filter(s => s.date === selectedDate);
  const selectedCandidate = candidates.find(c => c.id === selectedCandidateId);

  const handleSendInvite = () => {
    if (selectedCandidate && selectedSlot) {
      const slot = interviewSlots.find(s => s.id === selectedSlot);
      // In a real app, this would be a server call
      alert(`Invitation sent to ${selectedCandidate.name} for ${slot?.timeStart} on ${slot?.date}.`);
      navigate('/dashboard');
    }
  };

  return (
    <div className="space-y-6">
       <h1 className="text-2xl font-bold text-gray-800">Interview Scheduling</h1>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Configuration Panel */}
         <div className="lg:col-span-1 space-y-6">
           {/* Candidate Select */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
             <label className="block text-sm font-medium text-gray-700 mb-2">Select Candidate</label>
             <select 
              className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={selectedCandidateId}
              onChange={(e) => setSelectedCandidateId(e.target.value)}
             >
               {candidates.map(c => (
                 <option key={c.id} value={c.id}>{c.name} - {c.stage}</option>
               ))}
             </select>
             
             {selectedCandidate && (
               <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-100 animate-fade-in">
                 <p className="text-sm font-semibold text-gray-900">{selectedCandidate.name}</p>
                 <p className="text-xs text-gray-500 mt-1">{selectedCandidate.email}</p>
                 <p className="text-xs text-gray-500 mt-1">{selectedCandidate.role}</p>
                 <div className="mt-2 text-xs bg-blue-100 text-blue-700 inline-block px-2 py-0.5 rounded">
                   Current: {selectedCandidate.stage}
                 </div>
               </div>
             )}
           </div>

           {/* Date Picker (Mock) */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
             <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
             <input 
               type="date" 
               className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
               value={selectedDate}
               onChange={(e) => setSelectedDate(e.target.value)}
             />
           </div>
         </div>

         {/* Slots Panel */}
         <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Available Slots for {selectedDate}</h2>
            
            <div className="space-y-3">
              {availableSlots.length > 0 ? (
                availableSlots.map((slot: InterviewSlot) => (
                  <div 
                    key={slot.id}
                    onClick={() => slot.isAvailable && setSelectedSlot(slot.id)}
                    className={`
                      relative flex items-center justify-between p-4 rounded-lg border transition-all cursor-pointer
                      ${!slot.isAvailable ? 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed' : 
                        selectedSlot === slot.id ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm'}
                    `}
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <Clock className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{slot.timeStart} - {slot.timeEnd}</p>
                        <div className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
                           <User className="w-3 h-3" />
                           <span>Panel: {slot.interviewer}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      {!slot.isAvailable ? (
                        <span className="text-xs font-semibold bg-red-100 text-red-600 px-2 py-1 rounded">Booked</span>
                      ) : selectedSlot === slot.id ? (
                        <CheckCircle className="w-6 h-6 text-blue-600" />
                      ) : (
                        <span className="text-xs font-semibold bg-green-100 text-green-600 px-2 py-1 rounded">Available</span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 text-gray-500">
                  No slots configured for this date.
                </div>
              )}
            </div>

            <div className="mt-8 flex justify-end">
              <button 
                disabled={!selectedSlot}
                onClick={handleSendInvite}
                className={`
                  flex items-center gap-2 px-6 py-3 rounded-lg font-semibold shadow-md transition-all
                  ${selectedSlot ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}
                `}
              >
                Send Invite <ChevronRight className="w-4 h-4" />
              </button>
            </div>
         </div>
       </div>
    </div>
  );
};

export default Scheduling;