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
      <div className="rounded-3xl bg-[#161618] border border-[#2A2A2C] p-6 sm:p-8 relative overflow-hidden transition-all">
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1FF00]/10 border border-[#D1FF00]/40 text-[#D1FF00] text-[10px] font-mono uppercase font-bold tracking-widest">
              <Sun className="w-3.5 h-3.5" />
              <span>Morning Knowledge Digest</span>
            </div>
            <span className="text-[11px] font-mono text-[#888888]">{dailyBrief.date}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#EDEDED]">
            Daily Knowledge Brief
          </h1>
          <p className="text-xs sm:text-sm text-[#888888] max-w-2xl leading-relaxed">
            Your personalized synthesis of recently acquired knowledge, active recall reminders, unfinished brainstorms, and focus goals for today.
          </p>

          <div className="pt-2 flex items-center gap-3">
            <button
              onClick={onPlayAudio}
              className="px-4 py-2 rounded-xl bg-[#D1FF00] hover:bg-[#bce600] text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#D1FF00]/10 transition-all"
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
        <div className="p-6 rounded-3xl bg-[#161618] border border-[#2A2A2C] space-y-4">
          <div className="flex items-center gap-2 text-[#D1FF00]">
            <BookOpen className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#EDEDED] font-mono">
              Mastered & Synthesized
            </h2>
          </div>
          <ul className="space-y-2.5 text-xs text-[#EDEDED] leading-relaxed">
            {dailyBrief.learnedYesterday.map((item, idx) => (
              <li key={idx} className="p-3.5 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] flex items-start gap-2.5">
                <span className="text-[#D1FF00] font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Section 2: Revisit Suggestions (Spaced Repetition) */}
        <div className="p-6 rounded-3xl bg-[#161618] border border-[#2A2A2C] space-y-4">
          <div className="flex items-center gap-2 text-[#D1FF00]">
            <Clock className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#EDEDED] font-mono">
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
                className="p-3.5 rounded-2xl bg-[#0A0A0B] hover:bg-[#121214] border border-[#2A2A2C] hover:border-[#D1FF00]/40 cursor-pointer group transition-all"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#EDEDED] group-hover:text-[#D1FF00] transition-colors">
                    {rev.title}
                  </h3>
                  <ArrowRight className="w-3.5 h-3.5 text-[#888888] group-hover:text-[#D1FF00] transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="text-[11px] text-[#888888] mt-1">{rev.reason}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Unfinished Ideas & Drafts */}
        <div className="p-6 rounded-3xl bg-[#161618] border border-[#2A2A2C] space-y-4">
          <div className="flex items-center gap-2 text-[#D1FF00]">
            <Lightbulb className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#EDEDED] font-mono">
              Unfinished Brainstorms
            </h2>
          </div>
          <ul className="space-y-2 text-xs text-[#EDEDED] leading-relaxed">
            {dailyBrief.unfinishedIdeas.map((idea, idx) => (
              <li key={idx} className="p-3.5 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] flex flex-col gap-1">
                <span className="font-bold text-[#EDEDED]">{idea.title}</span>
                <span className="text-[#888888] text-[11px]">{idea.action}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Section 4: Focus Goals For Today */}
        <div className="p-6 rounded-3xl bg-[#161618] border border-[#2A2A2C] space-y-4">
          <div className="flex items-center gap-2 text-[#D1FF00]">
            <Target className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#EDEDED] font-mono">
              Today's Key Focus Goals
            </h2>
          </div>
          <ul className="space-y-2 text-xs text-[#EDEDED] leading-relaxed">
            {(dailyBrief.todayGoals || dailyBrief.focusAreas || []).map((goal, idx) => (
              <li key={idx} className="p-3.5 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] text-[#EDEDED] flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-[#D1FF00] shrink-0" />
                <span>{goal}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
