import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Flame, 
  BookOpen, 
  CheckSquare, 
  ArrowRight, 
  Network, 
  Bot, 
  Sun, 
  BrainCircuit, 
  Layers, 
  Cpu, 
  Plus, 
  Volume2, 
  VolumeX,
  Compass,
  Lightbulb,
  AlertCircle,
  Clock,
  ChevronRight,
  Activity,
  ArrowUpRight,
  LayoutTemplate,
  Calendar,
  Briefcase,
  Check,
  CheckCircle2,
  Bookmark,
  RotateCcw
} from 'lucide-react';
import { Note, SmartTask, DailyBrief, UserProfile, IdeaFusionItem, KnowledgeGapItem, NoteTemplate } from '../types';
import { PREDEFINED_TEMPLATES } from '../data/templatesData';

interface HomeDashboardProps {
  user: UserProfile;
  notes: Note[];
  tasks: SmartTask[];
  dailyBrief: DailyBrief;
  ideaFusions: IdeaFusionItem[];
  knowledgeGaps: KnowledgeGapItem[];
  onNavigate: (view: string) => void;
  onSelectNote: (noteId: string) => void;
  onQuickCapture: (content: string) => void;
  onToggleTask: (taskId: string) => void;
  onPlayBriefAudio: () => void;
  isPlayingAudio: boolean;
  onOpenTemplates?: () => void;
  onSelectTemplate?: (template: NoteTemplate, mode: 'create-new' | 'apply-current') => void;
  onSaveNote?: (note: Partial<Note>) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  user,
  notes,
  tasks,
  dailyBrief,
  ideaFusions,
  knowledgeGaps,
  onNavigate,
  onSelectNote,
  onQuickCapture,
  onToggleTask,
  onPlayBriefAudio,
  isPlayingAudio,
  onOpenTemplates,
  onSelectTemplate,
  onSaveNote,
}) => {
  const [quickInput, setQuickInput] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [localTime, setLocalTime] = useState('');
  const [readingListTab, setReadingListTab] = useState<'queue' | 'read'>('queue');

  // Reading List calculations
  const getNoteReadingTime = (note: Note) => {
    return note.analysis?.readingTimeMinutes || Math.max(1, Math.ceil(note.content.split(/\s+/).filter(Boolean).length / 200));
  };

  // Notes marked with 'read-later' tag
  const readLaterNotes = notes.filter((n) =>
    n.tags?.some((t) => t.toLowerCase() === 'read-later' || t.toLowerCase() === 'readlater')
  );

  // Notes marked as completed / read
  const completedReadNotes = notes.filter((n) =>
    n.tags?.some((t) => t.toLowerCase() === 'read') &&
    !n.tags?.some((t) => t.toLowerCase() === 'read-later' || t.toLowerCase() === 'readlater')
  );

  const totalReadingMinutes = readLaterNotes.reduce((acc, n) => acc + getNoteReadingTime(n), 0);

  // Mark as Read / Toggle Read status
  const handleToggleMarkAsRead = (note: Note, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const currentTags = note.tags || [];
    const isCurrentlyReadLater = currentTags.some((t) => t.toLowerCase() === 'read-later' || t.toLowerCase() === 'readlater');

    let updatedTags: string[];
    if (isCurrentlyReadLater) {
      // Remove 'read-later' and add 'read'
      updatedTags = currentTags.filter((t) => t.toLowerCase() !== 'read-later' && t.toLowerCase() !== 'readlater');
      if (!updatedTags.some((t) => t.toLowerCase() === 'read')) {
        updatedTags.push('read');
      }
    } else {
      // Re-queue to read-later
      updatedTags = currentTags.filter((t) => t.toLowerCase() !== 'read');
      if (!updatedTags.some((t) => t.toLowerCase() === 'read-later')) {
        updatedTags.push('read-later');
      }
    }

    if (onSaveNote) {
      onSaveNote({
        id: note.id,
        tags: updatedTags,
      });
    }
  };

  // Quick queue any note to reading list
  const handleQueueNote = (noteId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const target = notes.find((n) => n.id === noteId);
    if (!target) return;
    const currentTags = target.tags || [];
    if (!currentTags.some((t) => t.toLowerCase() === 'read-later' || t.toLowerCase() === 'readlater')) {
      const updatedTags = [...currentTags.filter((t) => t.toLowerCase() !== 'read'), 'read-later'];
      if (onSaveNote) {
        onSaveNote({
          id: target.id,
          tags: updatedTags,
        });
      }
    }
  };

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setLocalTime(d.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    setIsCapturing(true);
    onQuickCapture(quickInput.trim());
    setQuickInput('');
    setTimeout(() => setIsCapturing(false), 600);
  };

  const pendingTasks = tasks.filter((t) => !t.completed).slice(0, 4);
  const recentNotes = [...notes].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 4);

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Bento Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#2A2A2C]">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-[#D1FF00] animate-pulse" />
          <span className="text-xs uppercase tracking-[0.25em] text-[#888888] font-mono font-semibold">
            WORKSPACE // DASHBOARD MATRIX
          </span>
        </div>
        <div className="flex items-center gap-6 text-xs text-[#888888] font-mono">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest text-[#888888]">UTC CLOCK</span>
            <span className="text-sm font-bold text-[#EDEDED] font-mono">{localTime || '14:42:09'}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest text-[#888888]">LATENCY</span>
            <span className="text-xs font-bold text-[#D1FF00] font-mono">14ms</span>
          </div>
        </div>
      </div>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Bento Tile 1 (Span 8): Primary Hero Showcase Tile */}
        <div className="md:col-span-8 bg-[#161618] border border-[#2A2A2C] hover:border-[#D1FF00]/40 rounded-3xl p-6 sm:p-9 flex flex-col justify-between relative overflow-hidden transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <div className="inline-flex items-center gap-2 text-[#D1FF00] border border-[#D1FF00]/50 bg-[#D1FF00]/5 px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest">
              <Sparkles className="w-3 h-3" />
              <span>Personal Second Brain</span>
            </div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-[#888888]">
              ID: {user.name.toUpperCase().replace(/\s+/g, '_')}_01
            </span>
          </div>

          <div className="space-y-3 mb-6">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tighter uppercase text-[#EDEDED] leading-none">
              SYNTHESIZE.<br />CONNECT. RECALL.
            </h1>
            <p className="text-[#888888] max-w-lg text-sm sm:text-base leading-relaxed">
              Your neural knowledge base contains <span className="text-[#EDEDED] font-semibold">{notes.length} active notes</span> and <span className="text-[#D1FF00] font-semibold">{user.wordsCaptured.toLocaleString()} words</span> structured with autonomous cognitive linking.
            </p>
          </div>

          {/* Quick Capture Form in Bento Card */}
          <form onSubmit={handleQuickSubmit} className="pt-2">
            <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] focus-within:border-[#D1FF00]/60 transition-all">
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Instant memory capture or task ingestion..."
                className="flex-1 px-4 py-2.5 bg-transparent text-xs sm:text-sm text-[#EDEDED] placeholder-[#888888] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isCapturing || !quickInput.trim()}
                className="px-4 py-2 rounded-xl bg-[#D1FF00] hover:bg-[#bce600] disabled:opacity-40 text-black text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md shadow-[#D1FF00]/10"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>{isCapturing ? 'Saving...' : 'Capture'}</span>
              </button>
            </div>
          </form>

          {/* Quick Template Launcher Bar */}
          <div className="pt-4 border-t border-[#2A2A2C]/60 flex flex-wrap items-center gap-2 mt-4">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#888888] flex items-center gap-1.5 mr-1">
              <LayoutTemplate className="w-3.5 h-3.5 text-[#D1FF00]" />
              <span>Templates:</span>
            </span>

            <button
              onClick={() => {
                const tpl = PREDEFINED_TEMPLATES.find((t) => t.id === 'daily-meeting');
                if (tpl && onSelectTemplate) onSelectTemplate(tpl, 'create-new');
              }}
              className="px-2.5 py-1 rounded-xl bg-[#0A0A0B] hover:bg-[#1A1A1D] border border-[#2A2A2C] hover:border-[#D1FF00]/40 text-[#EDEDED] hover:text-[#D1FF00] text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all"
            >
              <Calendar className="w-3 h-3 text-[#D1FF00]" />
              <span>Daily Meeting</span>
            </button>

            <button
              onClick={() => {
                const tpl = PREDEFINED_TEMPLATES.find((t) => t.id === 'project-plan');
                if (tpl && onSelectTemplate) onSelectTemplate(tpl, 'create-new');
              }}
              className="px-2.5 py-1 rounded-xl bg-[#0A0A0B] hover:bg-[#1A1A1D] border border-[#2A2A2C] hover:border-[#D1FF00]/40 text-[#EDEDED] hover:text-[#D1FF00] text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all"
            >
              <Briefcase className="w-3 h-3 text-[#D1FF00]" />
              <span>Project Plan</span>
            </button>

            <button
              onClick={() => {
                const tpl = PREDEFINED_TEMPLATES.find((t) => t.id === 'book-review');
                if (tpl && onSelectTemplate) onSelectTemplate(tpl, 'create-new');
              }}
              className="px-2.5 py-1 rounded-xl bg-[#0A0A0B] hover:bg-[#1A1A1D] border border-[#2A2A2C] hover:border-[#D1FF00]/40 text-[#EDEDED] hover:text-[#D1FF00] text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all"
            >
              <BookOpen className="w-3 h-3 text-[#D1FF00]" />
              <span>Book Review</span>
            </button>

            {onOpenTemplates && (
              <button
                onClick={onOpenTemplates}
                className="px-2.5 py-1 rounded-xl bg-[#D1FF00]/10 hover:bg-[#D1FF00]/20 border border-[#D1FF00]/30 text-[#D1FF00] text-[10px] font-mono uppercase tracking-wider font-bold transition-all sm:ml-auto"
              >
                + Browse All ({PREDEFINED_TEMPLATES.length})
              </button>
            )}
          </div>
        </div>

        {/* Bento Tile 2 (Span 4): Active Sprints & Recall Health */}
        <div className="md:col-span-4 bg-[#161618] border border-[#2A2A2C] hover:border-[#D1FF00]/40 rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="w-12 h-12 bg-[#2A2A2C] rounded-2xl flex items-center justify-center text-[#D1FF00] font-bold text-xl">
              ✦
            </div>
            <div className="text-right">
              <div className="text-4xl sm:text-5xl font-bold font-mono text-[#D1FF00]">
                {user.streakDays}
              </div>
              <div className="text-[10px] text-[#888888] uppercase tracking-widest mt-1 font-mono">
                Day Recall Streak
              </div>
            </div>
          </div>

          <div className="h-px bg-[#2A2A2C] w-full my-4" />

          <div className="flex flex-col gap-2.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-[#888888] uppercase tracking-wider text-[10px]">Knowledge Synchronization</span>
              <span className="text-[#D1FF00] font-bold">{user.knowledgeActivityScore}%</span>
            </div>
            <div className="w-full bg-[#2A2A2C] h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#D1FF00] h-full rounded-full transition-all duration-1000"
                style={{ width: `${user.knowledgeActivityScore}%` }}
              />
            </div>
            <div className="flex justify-between items-center pt-2 text-[10px] font-mono text-[#888888] uppercase tracking-wider">
              <span>Indexed: {user.wordsCaptured.toLocaleString()}w</span>
              <span className="text-[#EDEDED] font-semibold">{user.topicsExplored} Topics</span>
            </div>
          </div>
        </div>

        {/* Bento Tile 3 (Span 4): Accent High-Voltage Action Tile (Ask Second Brain) */}
        <div 
          onClick={() => onNavigate('ask-ai')}
          className="md:col-span-4 bg-[#D1FF00] hover:bg-[#c4f000] text-black rounded-3xl p-6 sm:p-8 flex flex-col justify-between cursor-pointer group shadow-xl shadow-[#D1FF00]/10 transition-all duration-300"
        >
          <div className="space-y-1">
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-black/60">
              Autonomous Intelligence
            </div>
            <div className="font-bold text-xl sm:text-2xl leading-tight uppercase tracking-tight text-black">
              Query Second Brain<br />With High-Thinking RAG
            </div>
          </div>

          <div className="flex justify-between items-end pt-6">
            <p className="text-xs font-medium text-black/75 max-w-[200px]">
              Multi-turn synthesis grounded in your verified personal notes.
            </p>
            <div className="w-12 h-12 bg-black text-[#D1FF00] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
              <ArrowUpRight className="w-6 h-6 stroke-[2.5]" />
            </div>
          </div>
        </div>

        {/* Bento Tile 4 (Span 4): System Health & Brain Status */}
        <div className="md:col-span-4 bg-[#161618] border border-[#2A2A2C] rounded-3xl p-6 flex flex-col items-center justify-center text-center gap-2.5">
          <div className="text-[10px] text-[#888888] uppercase tracking-[0.2em] font-mono">
            Cognitive Index Health
          </div>
          <div className="text-4xl sm:text-5xl font-mono font-bold text-[#D1FF00]">
            99.8
          </div>
          <div className="inline-flex items-center gap-1.5 text-[10px] text-[#888888] font-mono uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D1FF00]" />
            <span>Zero Hallucinations Grounded</span>
          </div>
        </div>

        {/* Bento Tile 5 (Span 4): Daily Brief Audio & Flash Brief */}
        <div className="md:col-span-4 bg-[#161618] border border-[#2A2A2C] rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase tracking-widest text-[#888888] font-mono font-bold">
              Daily Digest // {dailyBrief.date}
            </span>
            <button
              onClick={onPlayBriefAudio}
              className="px-3 py-1 rounded-full bg-[#2A2A2C] hover:bg-[#3A3A3D] text-[#D1FF00] text-[10px] font-mono uppercase tracking-wider font-bold flex items-center gap-1.5 transition-colors"
            >
              {isPlayingAudio ? (
                <>
                  <VolumeX className="w-3 h-3 text-rose-400" />
                  <span>Mute</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3 h-3 text-[#D1FF00]" />
                  <span>Play Audio</span>
                </>
              )}
            </button>
          </div>

          <div className="py-3 space-y-1.5">
            <div className="text-xs font-bold text-[#EDEDED] uppercase tracking-wide">
              Key Focus Today
            </div>
            <p className="text-xs text-[#888888] line-clamp-2">
              {dailyBrief.learnedYesterday[0] || 'Master spaced repetition and conceptual node linking.'}
            </p>
          </div>

          <button
            onClick={() => onNavigate('daily-brief')}
            className="text-[11px] uppercase font-mono font-bold text-[#D1FF00] hover:underline flex items-center gap-1 mt-auto"
          >
            <span>Open Brief Protocol</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bento Tile: Reading List Shelf (Span 12) */}
        <div className="md:col-span-12 bg-[#161618] border border-[#2A2A2C] hover:border-[#D1FF00]/40 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-5 transition-all duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#D1FF00]/10 border border-[#D1FF00]/30 flex items-center justify-center text-[#D1FF00]">
                <Bookmark className="w-5 h-5 fill-[#D1FF00]/20" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-widest text-[#888888] font-mono font-bold">
                    Curated Knowledge Queue
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#2A2A2C] text-[#EDEDED] font-bold">
                    tag: #read-later
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#EDEDED] uppercase tracking-tight flex items-center gap-2 mt-0.5">
                  <span>Reading List</span>
                  {readLaterNotes.length > 0 && (
                    <span className="text-xs font-mono font-normal text-[#D1FF00] px-2.5 py-0.5 rounded-full bg-[#D1FF00]/10 border border-[#D1FF00]/30">
                      ~{totalReadingMinutes}m total
                    </span>
                  )}
                </h3>
              </div>
            </div>

            {/* Reading List Tabs & Actions */}
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-[#0A0A0B] border border-[#2A2A2C] rounded-2xl p-1 font-mono text-xs">
                <button
                  onClick={() => setReadingListTab('queue')}
                  className={`px-3 py-1.5 rounded-xl transition-all font-bold uppercase text-[10px] flex items-center gap-1.5 ${
                    readingListTab === 'queue'
                      ? 'bg-[#2A2A2C] text-[#D1FF00] shadow-sm'
                      : 'text-[#888888] hover:text-[#EDEDED]'
                  }`}
                >
                  <BookOpen className="w-3 h-3" />
                  <span>Queue ({readLaterNotes.length})</span>
                </button>
                <button
                  onClick={() => setReadingListTab('read')}
                  className={`px-3 py-1.5 rounded-xl transition-all font-bold uppercase text-[10px] flex items-center gap-1.5 ${
                    readingListTab === 'read'
                      ? 'bg-[#2A2A2C] text-[#D1FF00] shadow-sm'
                      : 'text-[#888888] hover:text-[#EDEDED]'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Completed ({completedReadNotes.length})</span>
                </button>
              </div>

              <button
                onClick={() => onNavigate('notes')}
                className="hidden sm:flex text-xs text-[#888888] hover:text-[#D1FF00] font-mono uppercase tracking-wider items-center gap-1 ml-2 transition-colors"
                title="Browse notes in workspace"
              >
                <span>All Notes</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Cards Area */}
          {readingListTab === 'queue' ? (
            readLaterNotes.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#161618] border border-[#2A2A2C] flex items-center justify-center text-[#888888]">
                  <CheckCircle2 className="w-6 h-6 text-[#D1FF00]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase text-[#EDEDED]">All Caught Up!</h4>
                  <p className="text-xs text-[#888888] max-w-sm mx-auto mt-1">
                    No notes currently marked with the <span className="font-mono text-[#D1FF00]">#read-later</span> tag. Queue any suggested note below to resume reading later.
                  </p>
                </div>
                {/* Quick suggestions to queue */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                  {notes.slice(0, 3).map((n) => (
                    <button
                      key={n.id}
                      onClick={(e) => handleQueueNote(n.id, e)}
                      className="px-3 py-1.5 rounded-xl bg-[#161618] hover:bg-[#202024] border border-[#2A2A2C] hover:border-[#D1FF00]/40 text-xs text-[#EDEDED] flex items-center gap-1.5 transition-all"
                    >
                      <Plus className="w-3 h-3 text-[#D1FF00]" />
                      <span className="truncate max-w-[160px]">{n.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {readLaterNotes.map((note) => {
                  const readTime = getNoteReadingTime(note);
                  return (
                    <div
                      key={note.id}
                      onClick={() => {
                        onSelectNote(note.id);
                        onNavigate('notes');
                      }}
                      className="p-4 sm:p-5 rounded-2xl bg-[#0A0A0B] hover:bg-[#121214] border border-[#2A2A2C] hover:border-[#D1FF00]/40 transition-all cursor-pointer group flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] px-2 py-0.5 rounded-full font-mono uppercase tracking-wider bg-[#2A2A2C] text-[#EDEDED] font-bold">
                            {note.category}
                          </span>
                          <span className="text-[10px] text-[#D1FF00] font-mono flex items-center gap-1 font-semibold">
                            <Clock className="w-3 h-3" />
                            <span>~{readTime}m read</span>
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-[#EDEDED] group-hover:text-[#D1FF00] transition-colors line-clamp-1">
                          {note.title}
                        </h4>

                        <p className="text-xs text-[#888888] line-clamp-2 leading-relaxed">
                          {note.analysis?.executiveSummary || note.content.replace(/^#.*\n/, '').slice(0, 110) || 'Note content queued for reading...'}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#2A2A2C]/60 flex items-center justify-between gap-2">
                        {/* Mark as Read Toggle */}
                        <button
                          onClick={(e) => handleToggleMarkAsRead(note, e)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#161618] hover:bg-[#2A2A2C] border border-[#2A2A2C] hover:border-[#D1FF00]/50 text-[#EDEDED] hover:text-[#D1FF00] text-[10px] font-mono uppercase font-bold flex items-center gap-1.5 transition-all"
                          title="Mark this note as read and archive from queue"
                        >
                          <Check className="w-3 h-3 text-[#D1FF00]" />
                          <span>Mark as Read</span>
                        </button>

                        <span className="text-xs font-mono text-[#D1FF00] group-hover:underline flex items-center gap-1">
                          <span>Read</span>
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            completedReadNotes.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] text-center space-y-2">
                <p className="text-xs text-[#888888]">
                  No completed notes yet. Toggle 'Mark as Read' on any queued note to track finished items.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {completedReadNotes.map((note) => {
                  const readTime = getNoteReadingTime(note);
                  return (
                    <div
                      key={note.id}
                      onClick={() => {
                        onSelectNote(note.id);
                        onNavigate('notes');
                      }}
                      className="p-4 sm:p-5 rounded-2xl bg-[#0A0A0B]/80 hover:bg-[#121214] border border-[#2A2A2C] hover:border-[#D1FF00]/40 transition-all cursor-pointer group flex flex-col justify-between space-y-3 opacity-80 hover:opacity-100"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] px-2 py-0.5 rounded-full font-mono uppercase tracking-wider bg-[#2A2A2C] text-[#888888] font-bold">
                            {note.category}
                          </span>
                          <span className="text-[10px] text-[#888888] font-mono flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-[#D1FF00]" />
                            <span>Finished (~{readTime}m)</span>
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-[#EDEDED] line-clamp-1">
                          {note.title}
                        </h4>

                        <p className="text-xs text-[#888888] line-clamp-2 leading-relaxed">
                          {note.analysis?.executiveSummary || note.content.replace(/^#.*\n/, '').slice(0, 110)}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#2A2A2C]/60 flex items-center justify-between gap-2">
                        {/* Re-queue button */}
                        <button
                          onClick={(e) => handleToggleMarkAsRead(note, e)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#161618] hover:bg-[#2A2A2C] border border-[#2A2A2C] hover:border-[#D1FF00]/50 text-[#888888] hover:text-[#D1FF00] text-[10px] font-mono uppercase font-bold flex items-center gap-1.5 transition-all"
                          title="Re-add to reading queue"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Queue Again</span>
                        </button>

                        <span className="text-xs font-mono text-[#888888] group-hover:text-[#D1FF00] group-hover:underline flex items-center gap-1">
                          <span>Re-read</span>
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>

        {/* Bento Tile 6 (Span 8): Recent Knowledge Notes Partition */}
        <div className="md:col-span-8 bg-[#161618] border border-[#2A2A2C] rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#888888] font-mono font-bold block mb-1">
                Recent Synthesized Notes
              </span>
              <h3 className="text-lg font-bold text-[#EDEDED] uppercase tracking-tight">
                Knowledge Partitions
              </h3>
            </div>
            <button
              onClick={() => onNavigate('notes')}
              className="text-xs text-[#D1FF00] hover:underline font-mono uppercase tracking-wider flex items-center gap-1"
            >
              <span>Explore All ({notes.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recentNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => {
                  onSelectNote(note.id);
                  onNavigate('notes');
                }}
                className="p-4 rounded-2xl bg-[#0A0A0B] hover:bg-[#121214] border border-[#2A2A2C] hover:border-[#D1FF00]/40 transition-all cursor-pointer group flex flex-col justify-between space-y-2.5"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[9px] px-2 py-0.5 rounded-full font-mono uppercase tracking-wider bg-[#2A2A2C] text-[#EDEDED] font-bold">
                      {note.category}
                    </span>
                    <span className="text-[10px] text-[#888888] font-mono">
                      {note.analysis?.readingTimeMinutes || 2}m read
                    </span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#EDEDED] group-hover:text-[#D1FF00] transition-colors line-clamp-1">
                    {note.title}
                  </h4>
                  <p className="text-xs text-[#888888] line-clamp-2 mt-1">
                    {note.analysis?.executiveSummary || note.content.replace(/^#.*\n/, '').slice(0, 90)}
                  </p>
                </div>

                {note.analysis?.smartTags && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {note.analysis.smartTags.slice(0, 3).map((tag, idx) => (
                      <span key={idx} className="text-[9px] font-mono text-[#888888] uppercase">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bento Tile 7 (Span 4): Extracted Action Items / Smart Tasks */}
        <div className="md:col-span-4 bg-[#161618] border border-[#2A2A2C] rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-[#888888] font-mono font-bold">
              Action Items
            </span>
            <span className="text-[10px] font-mono text-[#D1FF00] px-2 py-0.5 bg-[#2A2A2C] rounded-lg font-bold">
              {pendingTasks.length} PENDING
            </span>
          </div>

          <div className="space-y-2 flex-1">
            {pendingTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] text-left group"
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => onToggleTask(task.id)}
                  className="mt-0.5 h-3.5 w-3.5 rounded border-[#2A2A2C] text-[#D1FF00] focus:ring-0 cursor-pointer accent-[#D1FF00]"
                />
                <div className="flex-1 min-w-0">
                  <p className={`text-xs ${task.completed ? 'line-through text-[#888888]' : 'text-[#EDEDED]'}`}>
                    {task.title}
                  </p>
                  {task.deadline && (
                    <span className="text-[10px] text-[#D1FF00] font-mono uppercase tracking-wider block mt-0.5">
                      Due: {task.deadline}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => onNavigate('tasks')}
            className="w-full py-2.5 rounded-xl bg-[#2A2A2C] hover:bg-[#333336] text-[#EDEDED] hover:text-[#D1FF00] text-xs font-mono font-bold uppercase tracking-wider text-center transition-colors"
          >
            Open Task Matrix →
          </button>
        </div>

        {/* Bento Tile 8 (Span 6): Idea Fusion Lab Preview */}
        {ideaFusions[0] && (
          <div className="md:col-span-6 bg-[#161618] border border-[#2A2A2C] hover:border-[#D1FF00]/40 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-3 transition-all duration-300">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#D1FF00] flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" />
                Idea Fusion Detected
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#2A2A2C] text-[#888888] font-mono uppercase font-bold">
                AI Cross-Link
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-[#EDEDED] uppercase tracking-tight">
                {ideaFusions[0].title}
              </h3>
              <p className="text-xs text-[#888888] line-clamp-2 mt-1 leading-relaxed">
                {ideaFusions[0].synopsis}
              </p>
            </div>

            <button
              onClick={() => onNavigate('fusion-gaps')}
              className="text-xs font-mono font-bold uppercase tracking-wider text-[#D1FF00] hover:underline flex items-center gap-1 pt-1"
            >
              <span>Explore Fusion Incubator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Bento Tile 9 (Span 6): Knowledge Graph Constellation Preview */}
        <div 
          onClick={() => onNavigate('graph')}
          className="md:col-span-6 bg-[#161618] border border-[#2A2A2C] hover:border-[#D1FF00]/40 rounded-3xl p-6 sm:p-8 flex flex-col justify-between cursor-pointer group transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-[#D1FF00]" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#EDEDED]">
                Neural Knowledge Graph
              </span>
            </div>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#D1FF00]/10 border border-[#D1FF00]/30 text-[#D1FF00] font-mono uppercase font-bold">
              3D Physics
            </span>
          </div>

          <div className="my-2 h-16 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] flex items-center justify-center gap-4 relative overflow-hidden">
            <div className="w-4 h-4 rounded-full bg-[#D1FF00] flex items-center justify-center text-black text-[8px] font-bold">✦</div>
            <div className="w-8 h-[1px] bg-[#D1FF00]/40" />
            <div className="w-6 h-6 rounded-full bg-[#2A2A2C] border border-[#D1FF00] flex items-center justify-center text-[#D1FF00] text-[9px] font-bold font-mono">AI</div>
            <div className="w-8 h-[1px] bg-[#2A2A2C]" />
            <div className="w-4 h-4 rounded-full bg-[#2A2A2C] flex items-center justify-center text-[#888888] text-[8px]">RAG</div>
          </div>

          <div className="flex justify-between items-center text-xs font-mono text-[#888888]">
            <span>Visual Star Constellation</span>
            <span className="text-[#D1FF00] font-bold uppercase group-hover:underline">Launch View →</span>
          </div>
        </div>

      </div>
    </div>
  );
};
