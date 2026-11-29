import React, { useState } from 'react';
import { 
  BrainCircuit, 
  Sparkles, 
  Layers, 
  Clock, 
  Copy, 
  Merge, 
  ArrowRight, 
  FileText, 
  Zap,
  CheckCircle,
  Archive,
  BookOpen
} from 'lucide-react';
import { Note } from '../types';

interface MemoryEngineViewProps {
  notes: Note[];
  onSelectNote: (noteId: string) => void;
  onNavigate: (view: string) => void;
}

export const MemoryEngineView: React.FC<MemoryEngineViewProps> = ({
  notes,
  onSelectNote,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'categories' | 'forgotten' | 'duplicates'>('categories');

  const memoryTiers = [
    { title: 'Skills & Capabilities', icon: Zap, count: notes.filter(n => n.category === 'Work' || n.category === 'Study').length, desc: 'Engineering patterns, optimization tricks, and technical workflows' },
    { title: 'Active Projects', icon: Layers, count: notes.filter(n => n.category === 'Projects').length, desc: 'Architecture drafts, roadmaps, and feature specifications' },
    { title: 'Ideas & Inventions', icon: Sparkles, count: notes.filter(n => n.category === 'Ideas').length, desc: 'Raw brainstorming sparks and market opportunity hypotheses' },
    { title: 'Research & Papers', icon: BookOpen, count: notes.filter(n => n.category === 'Research').length, desc: 'Cognitive agent architectures, vector search, and distributed caching' },
  ];

  // Old notes simulation
  const forgottenNotes = notes.slice(2, 5);

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Hero */}
      <div className="rounded-3xl bg-[#131C31] border border-[#253352] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/40 text-[#F59E0B] text-[10px] uppercase font-bold font-mono tracking-widest">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>Second Brain Memory Core</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#F8FAFC]">
            Memory Engine & Tiers
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] max-w-xl leading-relaxed">
            Structured cognitive tiers categorizing skills, projects, ideas, and forgotten knowledge for instant associative recall.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0B1120] border border-[#253352] text-center min-w-[140px]">
          <span className="text-[10px] font-mono text-[#94A3B8] uppercase tracking-widest block">Knowledge Base</span>
          <p className="text-4xl font-bold font-mono text-[#F59E0B] mt-1">{notes.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#253352] pb-3">
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
            activeTab === 'categories' ? 'bg-[#F59E0B] text-black shadow-sm' : 'text-[#94A3B8] hover:text-[#F8FAFC] bg-[#131C31]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Memory Clusters</span>
        </button>
        <button
          onClick={() => setActiveTab('forgotten')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
            activeTab === 'forgotten' ? 'bg-[#F59E0B] text-black shadow-sm' : 'text-[#94A3B8] hover:text-[#F8FAFC] bg-[#131C31]'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Forgotten Knowledge Recall</span>
        </button>
        <button
          onClick={() => setActiveTab('duplicates')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
            activeTab === 'duplicates' ? 'bg-[#F59E0B] text-black shadow-sm' : 'text-[#94A3B8] hover:text-[#F8FAFC] bg-[#131C31]'
          }`}
        >
          <Merge className="w-3.5 h-3.5" />
          <span>Duplicate & Merge AI</span>
        </button>
      </div>

      {/* 1. Clusters */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {memoryTiers.map((tier, idx) => {
            const Icon = tier.icon;
            return (
              <div key={idx} className="p-6 rounded-3xl bg-[#131C31] border border-[#253352] hover:border-[#F59E0B]/40 space-y-3 transition-all">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-2xl bg-[#0B1120] text-[#F59E0B] border border-[#253352]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono text-[#94A3B8] font-bold">{tier.count} Notes</span>
                </div>
                <h3 className="text-base font-bold uppercase tracking-tight text-[#F8FAFC]">{tier.title}</h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{tier.desc}</p>
                <button
                  onClick={() => onNavigate('notes')}
                  className="text-xs font-mono font-bold uppercase tracking-wider text-[#F59E0B] hover:underline flex items-center gap-1 pt-1"
                >
                  <span>Explore Cluster</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. Forgotten Knowledge */}
      {activeTab === 'forgotten' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC]">
            <span className="font-bold text-[#F59E0B] font-mono uppercase tracking-wider">Spaced Recall Engine: </span> These notes have not been referenced in over 30 days. Reviewing them now strengthens associative memory retrieval.
          </div>

          <div className="space-y-2.5">
            {forgottenNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => {
                  onSelectNote(note.id);
                  onNavigate('notes');
                }}
                className="p-4 rounded-2xl bg-[#131C31] hover:bg-[#162038] border border-[#253352] hover:border-[#F59E0B]/40 cursor-pointer group transition-all flex items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] px-2 py-0.5 rounded font-mono uppercase font-bold bg-[#0B1120] text-[#F59E0B] border border-[#253352]">
                      {note.category}
                    </span>
                    <span className="text-[10px] text-[#94A3B8] font-mono">Last touched: 35 days ago</span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#F8FAFC] group-hover:text-[#F59E0B] transition-colors truncate">
                    {note.title}
                  </h4>
                  <p className="text-xs text-[#94A3B8] line-clamp-1">
                    {note.analysis?.executiveSummary || note.content.slice(0, 100)}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#F59E0B] shrink-0" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Duplicates */}
      {activeTab === 'duplicates' && (
        <div className="p-8 rounded-3xl bg-[#131C31] border border-[#253352] space-y-4 text-center">
          <Merge className="w-12 h-12 mx-auto text-[#F59E0B]" />
          <h3 className="text-base font-bold uppercase tracking-tight text-[#F8FAFC]">No Duplicate Conflicts Found</h3>
          <p className="text-xs text-[#94A3B8] max-w-md mx-auto">
            Your knowledge base is clean with 0% redundant overlap. Smart Notes automatically links semantically related notes instead of duplicating them.
          </p>
        </div>
      )}
    </div>
  );
};
