import React from 'react';
import { Logo } from './Logo';
import { 
  Sparkles, 
  BrainCircuit, 
  Bot, 
  Network, 
  GraduationCap, 
  Mic, 
  CheckSquare, 
  ArrowRight, 
  X,
  Layers,
  ShieldCheck,
  Zap
} from 'lucide-react';

interface LandingPageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnterApp: () => void;
}

export const LandingPageModal: React.FC<LandingPageModalProps> = ({
  isOpen,
  onClose,
  onEnterApp,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0c0f17] border border-white/15 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl relative my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-zinc-400 hover:text-white z-20 border border-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Section */}
        <div className="p-8 sm:p-12 text-center relative overflow-hidden space-y-4">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.25)_0%,transparent_60%)] pointer-events-none" />

          <div className="flex justify-center mb-2">
            <Logo size="xl" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI-Powered Personal Second Brain</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight leading-tight">
            Your notes just got a brain.
          </h1>

          <p className="text-sm sm:text-base text-zinc-300 max-w-2xl mx-auto leading-relaxed">
            Smart Notes AI is your second brain that turns raw thoughts, voice memos, and meeting transcripts into structured intelligence, interactive star constellations, and active recall study decks.
          </p>

          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                onClose();
                onEnterApp();
              }}
              className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-xl shadow-indigo-600/30 transition-all hover:scale-105"
            >
              <span>Launch Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 6 Core Intelligence Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-6 sm:p-8 bg-zinc-950/60 border-t border-white/10">
          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
            <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-300 w-fit">
              <Bot className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white">Ask Your Notes (RAG)</h3>
            <p className="text-xs text-zinc-400">
              Query across all your notes with high-thinking reasoning traces and verifiable citations.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
            <div className="p-2 rounded-xl bg-purple-500/15 text-purple-300 w-fit">
              <Network className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white">Knowledge Constellation</h3>
            <p className="text-xs text-zinc-400">
              Interactive force-directed graph mapping conceptual associations between notes.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-300 w-fit">
              <GraduationCap className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white">Active Recall & Quiz</h3>
            <p className="text-xs text-zinc-400">
              Auto-generates interactive 3D flashcards and scored practice quizzes from your content.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
            <div className="p-2 rounded-xl bg-rose-500/15 text-rose-300 w-fit">
              <Mic className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white">Voice & Meeting Intel</h3>
            <p className="text-xs text-zinc-400">
              Real-time voice dictation with automatic extraction of decisions, tasks, and summaries.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-300 w-fit">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white">Idea Fusion & Gaps</h3>
            <p className="text-xs text-zinc-400">
              AI incubator finding cross-pollination opportunities and missing conceptual blindspots.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
            <div className="p-2 rounded-xl bg-teal-500/15 text-teal-300 w-fit">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white">Private & Secure</h3>
            <p className="text-xs text-zinc-400">
              All Gemini API calls proxied server-side with zero secret leakage and full data ownership.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
