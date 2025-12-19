import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, X, MessageSquare, Bot, Sparkles, User, Mail, Phone, MapPin, FileText } from 'lucide-react';
import { candidates } from '../services/mockData';
import { generateResumeSummary, generateInterviewQuestions } from '../services/geminiService';

const Screening: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const candidateId = searchParams.get('id');
  
  const candidate = candidates.find(c => c.id === candidateId);
  
  const [aiSummary, setAiSummary] = useState<string>('');
  const [aiQuestions, setAiQuestions] = useState<string[]>([]);
  const [loadingAi, setLoadingAi] = useState(false);
  const [comment, setComment] = useState('');

  useEffect(() => {
    // If we land here with no ID, default back to list
    if (!candidateId) {
      navigate('/candidates');
    }
  }, [candidateId, navigate]);

  const handleAiAnalysis = async () => {
    if (!candidate) return;
    setLoadingAi(true);
    
    // Create a text representation of the candidate for the AI
    const candidateText = `
      Name: ${candidate.name}
      Role: ${candidate.role}
      Skills: ${candidate.skillset.join(', ')}
      Experience: ${candidate.experience}
      Notes: ${candidate.notes || 'No notes'}
    `;

    try {
      // Parallel execution for speed
      const [summary, questions] = await Promise.all([
        generateResumeSummary(candidateText),
        generateInterviewQuestions(candidate.role, candidate.skillset)
      ]);

      setAiSummary(summary);
      setAiQuestions(questions);
    } catch (e) {
      console.error(e);
      setAiSummary("Failed to generate analysis.");
    } finally {
      setLoadingAi(false);
    }
  };

  const handleProceed = () => {
    if (candidate) {
      // Logic to update candidate stage would usually happen here via API
      navigate(`/scheduling?candidateId=${candidate.id}`);
    }
  };

  const handleReject = () => {
    const confirm = window.confirm(`Are you sure you want to reject ${candidate?.name}?`);
    if(confirm) {
      // Logic to update status would happen here
      navigate('/candidates');
    }
  };

  if (!candidate) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="mr-4 p-2 hover:bg-gray-200 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{candidate.name}</h1>
            <p className="text-sm text-gray-500">Initial Screening • {candidate.id}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleAiAnalysis}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            disabled={loadingAi}
          >
             {loadingAi ? <Sparkles className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
             {loadingAi ? 'Analyzing...' : 'AI Insights'}
          </button>
        </div>
      </div>

      {/* Main Split Content */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
        {/* Left Pane: Candidate Details & AI Insights */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-y-auto custom-scrollbar p-6 space-y-8">
          
          {/* AI Section (Conditional) */}
          {(aiSummary || aiQuestions.length > 0) && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-5">
              <div className="flex items-center gap-2 mb-3 text-indigo-800 font-semibold">
                <Sparkles className="w-4 h-4" />
                <h2>Gemini AI Insights</h2>
              </div>
              
              {aiSummary && (
                 <div className="mb-4">
                   <h3 className="text-xs font-bold text-indigo-600 uppercase mb-2">Profile Summary</h3>
                   <div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                     {aiSummary}
                   </div>
                 </div>
              )}

              {aiQuestions.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-indigo-600 uppercase mb-2">Suggested Interview Questions</h3>
                  <ul className="list-disc list-inside space-y-1">
                    {aiQuestions.map((q, i) => (
                      <li key={i} className="text-sm text-gray-700">{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Profile Details */}
          <section>
             <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Profile Details</h3>
             <div className="space-y-4">
               <div className="flex items-start gap-3">
                 <User className="w-5 h-5 text-gray-400 mt-1" />
                 <div>
                   <p className="text-sm font-medium text-gray-900">Experience</p>
                   <p className="text-sm text-gray-600">{candidate.experience} in {candidate.role}</p>
                 </div>
               </div>
               <div className="flex items-start gap-3">
                 <Mail className="w-5 h-5 text-gray-400 mt-1" />
                 <div>
                   <p className="text-sm font-medium text-gray-900">Email</p>
                   <p className="text-sm text-gray-600">{candidate.email}</p>
                 </div>
               </div>
               <div className="flex items-start gap-3">
                 <Phone className="w-5 h-5 text-gray-400 mt-1" />
                 <div>
                   <p className="text-sm font-medium text-gray-900">Phone</p>
                   <p className="text-sm text-gray-600">{candidate.phone}</p>
                 </div>
               </div>
               <div className="flex items-start gap-3">
                 <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                 <div>
                   <p className="text-sm font-medium text-gray-900">Location</p>
                   <p className="text-sm text-gray-600">{candidate.location}</p>
                 </div>
               </div>
             </div>
          </section>

          {/* Skills */}
          <section>
             <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Skills</h3>
             <div className="flex flex-wrap gap-2">
               {candidate.skillset.map(skill => (
                 <span key={skill} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                   {skill}
                 </span>
               ))}
             </div>
          </section>

          {/* Education - Hardcoded for demo matching screenshot */}
          <section>
             <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Education</h3>
             <div className="mb-3">
               <p className="font-semibold text-gray-800">B.Tech | Electrical & Electronics</p>
               <p className="text-sm text-gray-600">SRM University, Chennai</p>
               <p className="text-xs text-gray-400">05/2020</p>
             </div>
          </section>
        </div>

        {/* Right Pane: Resume Viewer (Mock) & Actions */}
        <div className="flex flex-col gap-6 h-full">
           {/* Resume Preview */}
           <div className="bg-gray-800 rounded-xl shadow-sm border border-gray-700 flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden group">
             <div className="absolute inset-0 bg-white opacity-5"></div>
             <FileText className="w-16 h-16 text-gray-500 mb-4" />
             <h3 className="text-gray-300 text-lg font-medium">Resume Preview</h3>
             <p className="text-gray-500 text-sm mb-6">CD-BID-100016_PayalKumariNarnoli.pdf</p>
             <button className="bg-transparent border border-gray-500 text-gray-300 px-4 py-2 rounded hover:bg-gray-700 transition-colors">
               Download Original
             </button>
             {/* Note: In a real app, an <iframe src={pdfUrl} /> would go here */}
           </div>

           {/* Action Panel */}
           <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
             <div className="relative mb-4">
               <textarea
                 className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none h-24"
                 placeholder="Add screening comments here..."
                 value={comment}
                 onChange={(e) => setComment(e.target.value)}
               ></textarea>
               <MessageSquare className="absolute right-3 bottom-3 text-gray-400 w-4 h-4" />
             </div>
             
             <div className="flex gap-4">
               <button 
                 onClick={handleReject}
                 className="flex-1 bg-red-50 text-red-700 border border-red-200 py-3 rounded-lg font-semibold hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
               >
                 <X className="w-5 h-5" /> Reject
               </button>
               <button 
                 onClick={handleProceed}
                 className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-md"
               >
                 <Check className="w-5 h-5" /> Proceed to L1
               </button>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Screening;