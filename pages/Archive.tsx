
import React, { useState, useEffect } from 'react';
import { Search, Download, Trash2, RotateCcw } from 'lucide-react';
import { candidateApi } from '../services/api';
import { Stage, Candidate } from '../types';

const Archive: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArchived = async () => {
      try {
        const data = await candidateApi.getArchived();
        setCandidates(data);
      } catch (error) {
        console.error('Failed to fetch archived candidates:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchArchived();
  }, []);

  const archived = candidates.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Recruitment Archive</h1>
          <p className="text-sm text-gray-500">Historical records of rejected or inactive candidates (over 6 months).</p>
        </div>
        <button className="bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-gray-50 transition-all">
          <Download className="w-4 h-4" /> Export Archive
        </button>
      </div>

      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-6">
        <div className="relative w-full max-w-lg">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search archive..." 
            className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium text-black"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-400 text-[10px] uppercase tracking-widest font-black border-b border-gray-100">
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Candidate</th>
              <th className="px-6 py-4">Skillset</th>
              <th className="px-6 py-4">Final Stage</th>
              <th className="px-6 py-4">Reason/Comment</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {archived.map(c => (
              <tr key={c.id} className="hover:bg-gray-50/50 transition-all">
                <td className="px-6 py-4 text-[10px] font-mono text-gray-400">{c.id}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-900">{c.name}</span>
                    <span className="text-[10px] text-gray-400">{c.appliedDate}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-xs font-bold text-black">{c.skillset}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black ${c.stage === Stage.Rejected ? 'bg-rose-50 text-rose-600' : 'bg-gray-50 text-gray-400'}`}>
                    {c.stage.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4 text-xs text-gray-500 italic truncate max-w-xs">"{c.comments || 'No comment provided'}"</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button title="Restore" className="p-2 text-indigo-400 hover:bg-indigo-50 rounded-lg"><RotateCcw className="w-4 h-4" /></button>
                    <button title="Delete Permanently" className="p-2 text-rose-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {archived.length === 0 && (
          <div className="p-20 text-center text-gray-300 font-bold uppercase tracking-widest text-xs">The archive is empty.</div>
        )}
      </div>
    </div>
  );
};

export default Archive;
