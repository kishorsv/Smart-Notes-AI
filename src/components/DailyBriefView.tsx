import React from 'react';
import { 
  Sun, 
  Volume2, 
  VolumeX, 
  BookOpen, 
  Clock, 
  CheckCircle, 
  Lightbulb, 
  Target, 
  ArrowRight, 
  Sparkles,
  Calendar
} from 'lucide-react';
import { DailyBrief, Note } from '../types';

interface DailyBriefViewProps {
  dailyBrief: DailyBrief;
  notes: Note[];
  onSelectNote: (noteId: string) => void;
  onNavigate: (view: string) => void;
  onPlayAudio: () => void;
  isPlayingAudio: boolean;
}

export const DailyBriefView: React.FC<DailyBriefViewProps> = ({
  dailyBrief,
  notes,
  onSelectNote,
  onNavigate,
  onPlayAudio,
  isPlayingAudio,
}) => {
  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Hero Bento Tile */}
      <div className="rounded-3xl bg-[#131C31] border border-[#253352] p-6 sm:p-8 relative overflow-hidden transition-all">
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/40 text-[#F59E0B] text-[10px] font-mono uppercase font-bold tracking-widest">
              <Sun className="w-3.5 h-3.5" />
              <span>Morning Knowledge Digest</span>
            </div>
            <span className="text-[11px] font-mono text-[#94A3B8]">{dailyBrief.date}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#F8FAFC]">
            Daily Knowledge Brief
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
            Your personalized synthesis of recently acquired knowledge, active recall reminders, unfinished brainstorms, and focus goals for today.
          </p>

          <div className="pt-2 flex items-center gap-3">
            <button
              onClick={onPlayAudio}
              className="px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#F59E0B]/10 transition-all"
            >
              {isPlayingAudio ? (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>Pause Audio Brief</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>Listen to Audio Brief</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Brief Bento Grid Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Section 1: Learned Recently */}
        <div className="p-6 rounded-3xl bg-[#131C31] border border-[#253352] space-y-4">
          <div className="flex items-center gap-2 text-[#F59E0B]">
            <BookOpen className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#F8FAFC] font-mono">
              Mastered & Synthesized
            </h2>
          </div>
          <ul className="space-y-2.5 text-xs text-[#F8FAFC] leading-relaxed">
            {dailyBrief.learnedYesterday.map((item, idx) => (
              <li key={idx} className="p-3.5 rounded-2xl bg-[#0B1120] border border-[#253352] flex items-start gap-2.5">
                <span className="text-[#F59E0B] font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Section 2: Revisit Suggestions (Spaced Repetition) */}
        <div className="p-6 rounded-3xl bg-[#131C31] border border-[#253352] space-y-4">
          <div className="flex items-center gap-2 text-[#F59E0B]">
            <Clock className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#F8FAFC] font-mono">
              Spaced Repetition Recall
            </h2>
          </div>
          <div className="space-y-2.5">
            {dailyBrief.revisitSuggestions.map((rev, idx) => (
              <div
                key={idx}
                onClick={() => {
                  onSelectNote(rev.noteId);
                  onNavigate('notes');
                }}
                className="p-3.5 rounded-2xl bg-[#0B1120] hover:bg-[#162038] border border-[#253352] hover:border-[#F59E0B]/40 cursor-pointer group transition-all"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#F8FAFC] group-hover:text-[#F59E0B] transition-colors">
                    {rev.title}
                  </h3>
                  <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#F59E0B] transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="text-[11px] text-[#94A3B8] mt-1">{rev.reason}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Unfinished Ideas & Drafts */}
        <div className="p-6 rounded-3xl bg-[#131C31] border border-[#253352] space-y-4">
          <div className="flex items-center gap-2 text-[#F59E0B]">
            <Lightbulb className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#F8FAFC] font-mono">
              Unfinished Brainstorms
            </h2>
          </div>
          <ul className="space-y-2 text-xs text-[#F8FAFC] leading-relaxed">
            {dailyBrief.unfinishedIdeas.map((idea, idx) => (
              <li key={idx} className="p-3.5 rounded-2xl bg-[#0B1120] border border-[#253352] flex flex-col gap-1">
                <span className="font-bold text-[#F8FAFC]">{idea.title}</span>
                <span className="text-[#94A3B8] text-[11px]">{idea.action}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Section 4: Focus Goals For Today */}
        <div className="p-6 rounded-3xl bg-[#131C31] border border-[#253352] space-y-4">
          <div className="flex items-center gap-2 text-[#F59E0B]">
            <Target className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#F8FAFC] font-mono">
              Today's Key Focus Goals
            </h2>
          </div>
          <ul className="space-y-2 text-xs text-[#F8FAFC] leading-relaxed">
            {(dailyBrief.todayGoals || dailyBrief.focusAreas || []).map((goal, idx) => (
              <li key={idx} className="p-3.5 rounded-2xl bg-[#0B1120] border border-[#253352] text-[#F8FAFC] flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span>{goal}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
