import React, { useState } from 'react';
import { 
  Home, 
  FileText, 
  Search, 
  Bot, 
  CheckSquare, 
  Network, 
  GraduationCap, 
  Sun, 
  Cpu, 
  Sparkles, 
  Mic, 
  Star, 
  Hash, 
  Settings, 
  Flame,
  Zap,
  Layers,
  FolderOpen,
  LayoutTemplate,
  User,
  Radio
} from 'lucide-react';
import { NoteCategory } from '../types';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  noteCount: number;
  taskCount: number;
  streakDays: number;
  activityScore: number;
  categories: { name: NoteCategory; count: number }[];
  selectedCategory: NoteCategory | 'All';
  onSelectCategory: (category: NoteCategory | 'All') => void;
  tags: { name: string; count: number }[];
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
  isOpen: boolean;
  onCloseMobile?: () => void;
  onOpenTemplates?: () => void;
  realtimeStatus?: 'connected' | 'reconnecting' | 'offline';
  draggingNoteId?: string | null;
  onDropNoteToCategory?: (noteId: string, category: NoteCategory) => void;
  onDropNoteToTag?: (noteId: string, tag: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  noteCount,
  taskCount,
  streakDays,
  activityScore,
  categories,
  selectedCategory,
  onSelectCategory,
  tags,
  selectedTag,
  onSelectTag,
  isOpen,
  onCloseMobile,
  onOpenTemplates,
  realtimeStatus = 'connected',
  draggingNoteId = null,
  onDropNoteToCategory,
  onDropNoteToTag,
}) => {
  const [dragOverCategory, setDragOverCategory] = useState<NoteCategory | null>(null);
  const [dragOverTag, setDragOverTag] = useState<string | null>(null);

  const extractDraggedNoteId = (e: React.DragEvent): string | null => {
    const customId = e.dataTransfer.getData('application/x-smart-note-id');
    if (customId) return customId;
    const text = e.dataTransfer.getData('text/plain');
    if (text?.startsWith('smart-note:')) return text.slice('smart-note:'.length);
    return draggingNoteId || null;
  };
  const navItems = [
    { id: 'home', label: 'Dashboard', icon: Home },
    { id: 'notes', label: 'My Notes', icon: FileText, badge: noteCount },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'ask-ai', label: 'Ask Second Brain', icon: Bot, highlight: true },
    { id: 'tasks', label: 'Smart Tasks', icon: CheckSquare, badge: taskCount },
    { id: 'graph', label: 'Knowledge Graph', icon: Network },
    { id: 'study', label: 'Study & Recall', icon: GraduationCap },
    { id: 'daily-brief', label: 'Daily Brief', icon: Sun },
    { id: 'memory', label: 'Memory Matrix', icon: Cpu },
    { id: 'fusion-gaps', label: 'Idea Fusion & Gaps', icon: Sparkles },
    { id: 'voice-studio', label: 'Voice & Meetings', icon: Mic },
  ];

  const handleItemClick = (id: string) => {
    onNavigate(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside className={`
      w-64 bg-[#0B1120] border-r border-[#253352] flex flex-col h-[calc(100vh-4rem)] sticky top-16 select-none shrink-0
      transition-all duration-300 z-20
      ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 hidden md:flex'}
    `}>
      {/* Primary Navigation list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <div className="px-3 pb-2.5 text-[10px] font-bold tracking-widest text-[#94A3B8] uppercase font-mono">
            Navigation
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold tracking-wide transition-all group
                    ${isActive 
                      ? 'bg-[#131C31] text-[#F8FAFC] border border-[#F59E0B]/40 shadow-sm' 
                      : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#131C31] border border-transparent'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 transition-colors ${
                      isActive 
                        ? 'text-[#F59E0B]' 
                        : item.highlight ? 'text-[#F59E0B]' : 'text-[#94A3B8] group-hover:text-[#F8FAFC]'
                    }`} />
                    <span className={isActive ? 'text-[#F8FAFC]' : ''}>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span className={`px-2 py-0.5 text-[10px] rounded-lg font-mono font-bold ${
                      isActive ? 'bg-[#F59E0B] text-black' : 'bg-[#253352] text-[#94A3B8]'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                  {item.highlight && item.badge === undefined && (
                    <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Note Templates Button */}
          {onOpenTemplates && (
            <div className="pt-2">
              <button
                onClick={() => {
                  onOpenTemplates();
                  if (onCloseMobile) onCloseMobile();
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/50 text-xs font-semibold text-[#F8FAFC] transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <LayoutTemplate className="w-4 h-4 text-[#F59E0B] group-hover:scale-110 transition-transform" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">Note Templates</span>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#253352] text-[#F59E0B] font-bold">
                  CATALOG
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Categories / Partitions */}
        <div>
          <div className="flex items-center justify-between px-3 pb-2.5">
            <span className="text-[10px] font-bold tracking-widest text-[#94A3B8] uppercase font-mono flex items-center gap-1.5">
              <span>Partitions</span>
              {draggingNoteId && (
                <span className="text-[9px] text-[#F59E0B] animate-pulse">• Drop here</span>
              )}
            </span>
            {selectedCategory !== 'All' && (
              <button 
                onClick={() => onSelectCategory('All')} 
                className="text-[10px] uppercase font-bold text-[#F59E0B] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
          <div className="space-y-1">
            <button
              onClick={() => {
                onSelectCategory('All');
                onNavigate('notes');
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs transition-colors ${
                selectedCategory === 'All' && currentView === 'notes'
                  ? 'bg-[#131C31] text-[#F59E0B] border border-[#F59E0B]/30 font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#131C31]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FolderOpen className="w-3.5 h-3.5 text-[#94A3B8]" />
                <span>All Notes</span>
              </div>
              <span className="text-[10px] font-mono text-[#94A3B8]">{noteCount}</span>
            </button>
            {categories.map((cat) => {
              const isDropTarget = dragOverCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  onClick={() => {
                    onSelectCategory(cat.name);
                    onNavigate('notes');
                  }}
                  onDragOver={(e) => {
                    if (!onDropNoteToCategory) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverCategory !== cat.name) setDragOverCategory(cat.name);
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setDragOverCategory((prev) => (prev === cat.name ? null : prev));
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverCategory(null);
                    const noteId = extractDraggedNoteId(e);
                    if (noteId && onDropNoteToCategory) {
                      onDropNoteToCategory(noteId, cat.name);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs transition-all border ${
                    isDropTarget
                      ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B] font-bold scale-[1.02] shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                      : draggingNoteId
                        ? 'border-dashed border-[#F59E0B]/30 bg-[#131C31]/50 text-[#F8FAFC] hover:border-[#F59E0B]'
                        : selectedCategory === cat.name && currentView === 'notes'
                          ? 'bg-[#131C31] text-[#F59E0B] border-[#F59E0B]/30 font-semibold'
                          : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#131C31]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      isDropTarget || selectedCategory === cat.name ? 'bg-[#F59E0B]' : 'bg-[#253352]'
                    }`} />
                    <span>{cat.name}</span>
                  </div>
                  <span className={`text-[10px] font-mono ${isDropTarget ? 'text-[#F59E0B] font-bold' : 'text-[#94A3B8]'}`}>
                    {isDropTarget ? 'Drop' : cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Smart Tags Cloud */}
        {tags.length > 0 && (
          <div>
            <div className="flex items-center justify-between px-3 pb-2.5">
              <span className="text-[10px] font-bold tracking-widest text-[#94A3B8] uppercase font-mono flex items-center gap-1.5">
                <span>Index Tags</span>
                {draggingNoteId && (
                  <span className="text-[9px] text-[#F59E0B] animate-pulse">• Drop to tag</span>
                )}
              </span>
              {selectedTag && (
                <button 
                  onClick={() => onSelectTag(null)} 
                  className="text-[10px] uppercase font-bold text-[#F59E0B] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 px-2">
              {tags.slice(0, 8).map((t) => {
                const isDropTarget = dragOverTag === t.name;
                return (
                  <button
                    key={t.name}
                    onClick={() => {
                      onSelectTag(selectedTag === t.name ? null : t.name);
                      onNavigate('notes');
                    }}
                    onDragOver={(e) => {
                      if (!onDropNoteToTag) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'copy';
                      if (dragOverTag !== t.name) setDragOverTag(t.name);
                    }}
                    onDragLeave={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        setDragOverTag((prev) => (prev === t.name ? null : prev));
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverTag(null);
                      const noteId = extractDraggedNoteId(e);
                      if (noteId && onDropNoteToTag) {
                        onDropNoteToTag(noteId, t.name);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all border ${
                      isDropTarget
                        ? 'bg-[#F59E0B] text-black border-[#F59E0B] font-bold scale-105 shadow-[0_0_12px_rgba(245,158,11,0.35)]'
                        : draggingNoteId
                          ? 'bg-[#131C31] text-[#F8FAFC] border-dashed border-[#F59E0B]/40 hover:border-[#F59E0B]'
                          : selectedTag === t.name
                            ? 'bg-[#F59E0B] text-black border-[#F59E0B] font-bold shadow-sm'
                            : 'bg-[#131C31] hover:bg-[#253352] text-[#94A3B8] hover:text-[#F8FAFC] border-[#253352]'
                    }`}
                  >
                    {isDropTarget ? `+ #${t.name.replace(/^#/, '')}` : `#${t.name.replace(/^#/, '')}`}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer / Bento Stats Widget */}
      <div className="p-3 border-t border-[#253352] bg-[#0B1120]">
        <div className="p-3.5 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-[#F8FAFC] font-bold">
              <Flame className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
              <span>{streakDays}d Streak</span>
            </div>
            <span className="text-[10px] font-mono text-[#F59E0B] font-bold">{activityScore}% SYNC</span>
          </div>

          <div className="w-full bg-[#253352] h-1.5 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#F59E0B] rounded-full transition-all duration-700"
              style={{ width: `${activityScore}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[9px] text-[#94A3B8] uppercase tracking-widest font-mono">
            <span className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${
                realtimeStatus === 'connected' ? 'bg-[#F59E0B] animate-pulse' : realtimeStatus === 'reconnecting' ? 'bg-amber-400 animate-ping' : 'bg-zinc-600'
              }`} />
              <span className={realtimeStatus === 'connected' ? 'text-[#F59E0B]' : 'text-zinc-400'}>
                {realtimeStatus === 'connected' ? 'Live Synced' : realtimeStatus === 'reconnecting' ? 'Reconnecting' : 'Offline'}
              </span>
            </span>
            <span>Latency: 12ms</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
