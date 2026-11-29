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
      w-64 bg-[#0A0A0B] border-r border-[#2A2A2C] flex flex-col h-[calc(100vh-4rem)] sticky top-16 select-none shrink-0
      transition-all duration-300 z-20
      ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 hidden md:flex'}
    `}>
      {/* Primary Navigation list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <div className="px-3 pb-2.5 text-[10px] font-bold tracking-widest text-[#888888] uppercase font-mono">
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
                      ? 'bg-[#161618] text-[#EDEDED] border border-[#D1FF00]/40 shadow-sm' 
                      : 'text-[#888888] hover:text-[#EDEDED] hover:bg-[#161618] border border-transparent'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 transition-colors ${
                      isActive 
                        ? 'text-[#D1FF00]' 
                        : item.highlight ? 'text-[#D1FF00]' : 'text-[#888888] group-hover:text-[#EDEDED]'
                    }`} />
                    <span className={isActive ? 'text-[#EDEDED]' : ''}>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span className={`px-2 py-0.5 text-[10px] rounded-lg font-mono font-bold ${
                      isActive ? 'bg-[#D1FF00] text-black' : 'bg-[#2A2A2C] text-[#888888]'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                  {item.highlight && item.badge === undefined && (
                    <span className="w-2 h-2 rounded-full bg-[#D1FF00] animate-pulse" />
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
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#161618] hover:bg-[#1E1E22] border border-[#2A2A2C] hover:border-[#D1FF00]/50 text-xs font-semibold text-[#EDEDED] transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <LayoutTemplate className="w-4 h-4 text-[#D1FF00] group-hover:scale-110 transition-transform" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#EDEDED]">Note Templates</span>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#2A2A2C] text-[#D1FF00] font-bold">
                  CATALOG
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Categories / Partitions */}
        <div>
          <div className="flex items-center justify-between px-3 pb-2.5">
            <span className="text-[10px] font-bold tracking-widest text-[#888888] uppercase font-mono flex items-center gap-1.5">
              <span>Partitions</span>
              {draggingNoteId && (
                <span className="text-[9px] text-[#D1FF00] animate-pulse">• Drop here</span>
              )}
            </span>
            {selectedCategory !== 'All' && (
              <button 
                onClick={() => onSelectCategory('All')} 
                className="text-[10px] uppercase font-bold text-[#D1FF00] hover:underline"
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
                  ? 'bg-[#161618] text-[#D1FF00] border border-[#D1FF00]/30 font-semibold'
                  : 'text-[#888888] hover:text-[#EDEDED] hover:bg-[#161618]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FolderOpen className="w-3.5 h-3.5 text-[#888888]" />
                <span>All Notes</span>
              </div>
              <span className="text-[10px] font-mono text-[#888888]">{noteCount}</span>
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
                      ? 'bg-[#D1FF00]/15 text-[#D1FF00] border-[#D1FF00] font-bold scale-[1.02] shadow-[0_0_12px_rgba(209,255,0,0.2)]'
                      : draggingNoteId
                        ? 'border-dashed border-[#D1FF00]/30 bg-[#161618]/50 text-[#EDEDED] hover:border-[#D1FF00]'
                        : selectedCategory === cat.name && currentView === 'notes'
                          ? 'bg-[#161618] text-[#D1FF00] border-[#D1FF00]/30 font-semibold'
                          : 'border-transparent text-[#888888] hover:text-[#EDEDED] hover:bg-[#161618]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      isDropTarget || selectedCategory === cat.name ? 'bg-[#D1FF00]' : 'bg-[#2A2A2C]'
                    }`} />
                    <span>{cat.name}</span>
                  </div>
                  <span className={`text-[10px] font-mono ${isDropTarget ? 'text-[#D1FF00] font-bold' : 'text-[#888888]'}`}>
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
              <span className="text-[10px] font-bold tracking-widest text-[#888888] uppercase font-mono flex items-center gap-1.5">
                <span>Index Tags</span>
                {draggingNoteId && (
                  <span className="text-[9px] text-[#D1FF00] animate-pulse">• Drop to tag</span>
                )}
              </span>
              {selectedTag && (
                <button 
                  onClick={() => onSelectTag(null)} 
                  className="text-[10px] uppercase font-bold text-[#D1FF00] hover:underline"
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
                        ? 'bg-[#D1FF00] text-black border-[#D1FF00] font-bold scale-105 shadow-[0_0_12px_rgba(209,255,0,0.35)]'
                        : draggingNoteId
                          ? 'bg-[#161618] text-[#EDEDED] border-dashed border-[#D1FF00]/40 hover:border-[#D1FF00]'
                          : selectedTag === t.name
                            ? 'bg-[#D1FF00] text-black border-[#D1FF00] font-bold shadow-sm'
                            : 'bg-[#161618] hover:bg-[#2A2A2C] text-[#888888] hover:text-[#EDEDED] border-[#2A2A2C]'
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
      <div className="p-3 border-t border-[#2A2A2C] bg-[#0A0A0B]">
        <div className="p-3.5 rounded-2xl bg-[#161618] border border-[#2A2A2C] space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-[#EDEDED] font-bold">
              <Flame className="w-3.5 h-3.5 text-[#D1FF00] fill-[#D1FF00]" />
              <span>{streakDays}d Streak</span>
            </div>
            <span className="text-[10px] font-mono text-[#D1FF00] font-bold">{activityScore}% SYNC</span>
          </div>

          <div className="w-full bg-[#2A2A2C] h-1.5 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#D1FF00] rounded-full transition-all duration-700"
              style={{ width: `${activityScore}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[9px] text-[#888888] uppercase tracking-widest font-mono">
            <span className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${
                realtimeStatus === 'connected' ? 'bg-[#D1FF00] animate-pulse' : realtimeStatus === 'reconnecting' ? 'bg-amber-400 animate-ping' : 'bg-zinc-600'
              }`} />
              <span className={realtimeStatus === 'connected' ? 'text-[#D1FF00]' : 'text-zinc-400'}>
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
