import React, { useState } from 'react';
import { 
  Lightbulb, 
  AlertCircle, 
  Sparkles, 
  ArrowRight, 
  Layers, 
  RefreshCw, 
  BookOpen, 
  CheckCircle,
  Cpu,
  Plus
} from 'lucide-react';
import { IdeaFusionItem, KnowledgeGapItem, Note } from '../types';

interface IdeaFusionAndGapsViewProps {
  ideaFusions: IdeaFusionItem[];
  knowledgeGaps: KnowledgeGapItem[];
  notes: Note[];
  onSelectNote: (noteId: string) => void;
  onNavigate: (view: string) => void;
}

export const IdeaFusionAndGapsView: React.FC<IdeaFusionAndGapsViewProps> = ({
  ideaFusions,
  knowledgeGaps,
  notes,
  onSelectNote,
  onNavigate,
}) => {
  const [tab, setTab] = useState<'fusion' | 'gaps'>('fusion');
  const [fusionsList, setFusionsList] = useState<IdeaFusionItem[]>(ideaFusions);
  const [gapsList, setGapsList] = useState<KnowledgeGapItem[]>(knowledgeGaps);
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      const [resFusion, resGaps] = await Promise.all([
        fetch('/api/ai/idea-fusion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notes }),
        }),
        fetch('/api/ai/knowledge-gaps', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notes }),
        })
      ]);

      if (resFusion.ok) {
        const data = await resFusion.json();
        if (data.fusions) setFusionsList(data.fusions);
      }
      if (resGaps.ok) {
        const data = await resGaps.json();
        if (data.gaps) setGapsList(data.gaps);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Hero */}
      <div className="rounded-3xl bg-[#161618] border border-[#2A2A2C] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1FF00]/10 border border-[#D1FF00]/40 text-[#D1FF00] text-[10px] uppercase font-bold font-mono tracking-widest">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Creative Synthesis & Epistemic Diagnostics</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#EDEDED]">
            Idea Fusion & Knowledge Gaps
          </h1>
          <p className="text-xs sm:text-sm text-[#888888] max-w-xl leading-relaxed">
            Uncover unexpected cross-pollinations between distinct notes and identify missing concepts in your mental models.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="px-4 py-2.5 rounded-xl bg-[#D1FF00] hover:bg-[#bce600] text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#D1FF00]/10 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? 'Synthesizing...' : 'Run Epistemic Synthesis'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#2A2A2C] pb-3">
        <button
          onClick={() => setTab('fusion')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
            tab === 'fusion' ? 'bg-[#D1FF00] text-black shadow-sm' : 'text-[#888888] hover:text-[#EDEDED] bg-[#161618]'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Idea Fusion Lab ({fusionsList.length})</span>
        </button>
        <button
          onClick={() => setTab('gaps')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
            tab === 'gaps' ? 'bg-[#D1FF00] text-black shadow-sm' : 'text-[#888888] hover:text-[#EDEDED] bg-[#161618]'
          }`}
        >
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Knowledge Gaps ({gapsList.length})</span>
        </button>
      </div>

      {/* 1. Idea Fusion Cards */}
      {tab === 'fusion' && (
        <div className="space-y-4">
          {fusionsList.map((fusion) => (
            <div
              key={fusion.id}
              className="p-6 sm:p-7 rounded-3xl bg-[#161618] border border-[#2A2A2C] space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-[9px] px-2.5 py-1 rounded-full font-mono uppercase bg-[#2A2A2C] text-[#D1FF00] font-bold">
                  Breakthrough Hybrid
                </span>
                <span className="text-xs font-mono text-[#888888]">Cross-Domain Synthesis</span>
              </div>

              <h3 className="text-base sm:text-lg font-bold uppercase tracking-tight text-[#EDEDED]">{fusion.title}</h3>
              <p className="text-xs sm:text-sm text-[#888888] leading-relaxed">
                {fusion.synopsis}
              </p>

              {/* Source note cards */}
              <div className="pt-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#888888] font-bold block mb-2">
                  Fused From Notes
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(fusion.sourceNotes || [
                    fusion.sourceNoteA ? { id: fusion.sourceNoteA.id, title: fusion.sourceNoteA.title, connection: 'Primary thesis' } : null,
                    fusion.sourceNoteB ? { id: fusion.sourceNoteB.id, title: fusion.sourceNoteB.title, connection: 'Secondary domain' } : null,
                  ].filter(Boolean)).map((sn: any, idx: number) => (
                    <div
                      key={idx}
                      onClick={() => {
                        onSelectNote(sn.id);
                        onNavigate('notes');
                      }}
                      className="p-3.5 rounded-2xl bg-[#0A0A0B] hover:bg-[#121214] border border-[#2A2A2C] hover:border-[#D1FF00]/40 cursor-pointer group transition-all"
                    >
                      <h4 className="text-xs font-bold text-[#EDEDED] group-hover:text-[#D1FF00] transition-colors line-clamp-1">
                        {sn.title}
                      </h4>
                      <p className="text-[11px] text-[#888888] line-clamp-1 mt-0.5">
                        {sn.connection || 'Related note'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Knowledge Gaps */}
      {tab === 'gaps' && (
        <div className="space-y-4">
          {gapsList.map((gap) => (
            <div
              key={gap.id}
              className="p-6 sm:p-7 rounded-3xl bg-[#161618] border border-[#2A2A2C] space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-[9px] px-2.5 py-1 rounded-full font-mono uppercase bg-[#2A2A2C] text-[#D1FF00] font-bold">
                  Concept Gap Detected
                </span>
                <span className="text-xs font-mono text-[#888888]">Epistemic Scan</span>
              </div>

              <h3 className="text-base sm:text-lg font-bold uppercase tracking-tight text-[#EDEDED]">
                Missing: {gap.missingConcept}
              </h3>
              <p className="text-xs sm:text-sm text-[#888888] leading-relaxed">
                {gap.reason || `You have notes covering ${gap.knownConcepts?.join(', ')}, but your second brain lacks depth on ${gap.missingConcept}.`}
              </p>

              {/* 3-Step Learning Plan */}
              <div className="p-4 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#D1FF00] font-bold tracking-wider block">
                  Recommended Action Plan
                </span>
                <ul className="text-xs text-[#EDEDED] space-y-1.5">
                  {(gap.learningSteps || gap.learningPlan || []).map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-[#D1FF00] shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
