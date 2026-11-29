import React, { useState } from 'react';
import { Logo } from './Logo';
import { 
  Bot, 
  Network, 
  GraduationCap, 
  Mic, 
  ArrowRight, 
  X,
  ShieldCheck,
  Zap
} from 'lucide-react';

const HERO_IMAGE = '/src/assets/images/hero_front_page_1795934189325.jpg';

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
  const [imgFailed, setImgFailed] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#080D1A]/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0F172A] border border-[#253352] rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl relative my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-[#0B1120]/80 hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC] z-20 border border-[#253352] transition-colors"
          aria-label="Close overview"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Visual Banner */}
        <div className="relative aspect-[21/9] bg-[#0B1120] overflow-hidden border-b border-[#253352]">
          {!imgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Smart Notes AI studio desk in deep midnight slate with warm amber lighting"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0B1120] via-[#131C31] to-[#1E293B]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/40 to-transparent" />
          <div className="absolute bottom-5 left-6 sm:left-10">
            <Logo showText size="lg" />
          </div>
        </div>

        {/* Hero Copy */}
        <div className="p-6 sm:p-10 space-y-4">
          <div className="text-xs font-medium text-[#F59E0B]">
            Personal Knowledge Studio · Midnight Slate Edition
          </div>

          <h1 className="text-2xl sm:text-4xl font-display font-bold text-[#F8FAFC] tracking-tight leading-tight">
            Think clearly. Connect every idea.
          </h1>

          <p className="text-sm sm:text-base text-[#94A3B8] max-w-2xl leading-relaxed">
            Smart Notes AI turns raw notes, voice memos, and meeting transcripts into structured knowledge, interactive constellations, and active recall study decks.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                onClose();
                onEnterApp();
              }}
              className="px-6 py-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1120] text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Core Capabilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-6 sm:p-8 bg-[#0B1120]/70 border-t border-[#253352]">
          <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
            <Bot className="w-4 h-4 text-[#F59E0B]" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">Ask Your Notes</h3>
            <p className="text-xs text-[#94A3B8]">
              Query across all your notes with grounded reasoning traces and verifiable citations.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
            <Network className="w-4 h-4 text-[#F59E0B]" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">Knowledge Constellation</h3>
            <p className="text-xs text-[#94A3B8]">
              Interactive force-directed graph mapping conceptual associations between notes.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
            <GraduationCap className="w-4 h-4 text-[#F59E0B]" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">Active Recall & Quiz</h3>
            <p className="text-xs text-[#94A3B8]">
              Auto-generates interactive flashcards and scored practice quizzes from your content.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
            <Mic className="w-4 h-4 text-[#F59E0B]" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">Voice & Meeting Intel</h3>
            <p className="text-xs text-[#94A3B8]">
              Real-time voice dictation with automatic extraction of decisions, tasks, and summaries.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
            <Zap className="w-4 h-4 text-[#F59E0B]" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">Idea Fusion & Gaps</h3>
            <p className="text-xs text-[#94A3B8]">
              Surface cross-pollination opportunities and missing conceptual blindspots across notes.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
            <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">Private & Secure</h3>
            <p className="text-xs text-[#94A3B8]">
              All AI requests proxied server-side with user isolation and complete data ownership.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
