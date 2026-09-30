import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Bot, 
  Mic, 
  GraduationCap, 
  Network, 
  FileText, 
  Sparkles, 
  Sun, 
  CheckSquare,
  ArrowRight,
  Maximize2,
  X,
  Command,
  LayoutTemplate,
  Calendar,
  Briefcase,
  BookOpen
} from 'lucide-react';
import { Note, NoteTemplate } from '../types';
import { PREDEFINED_TEMPLATES } from '../data/templatesData';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  notes: Note[];
  onSelectNote: (noteId: string) => void;
  onNewNote: () => void;
  onOpenTemplates?: () => void;
  onSelectTemplate?: (template: NoteTemplate, mode: 'create-new' | 'apply-current') => void;
  onNavigate: (view: string) => void;
  onAskAIQuery: (query: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  notes,
  onSelectNote,
  onNewNote,
  onOpenTemplates,
  onSelectTemplate,
  onNavigate,
  onAskAIQuery,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(); // parent handles toggle
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredNotes = notes.filter((n) =>
    n.title.toLowerCase().includes(query.toLowerCase()) ||
    n.content.toLowerCase().includes(query.toLowerCase()) ||
    n.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))
  );

  const actions = [
    {
      id: 'new-note',
      label: 'Create blank note',
      icon: Plus,
      category: 'Actions',
      run: () => {
        onNewNote();
        onClose();
      }
    },
    {
      id: 'browse-templates',
      label: 'Browse note templates catalog...',
      icon: LayoutTemplate,
      category: 'Templates',
      run: () => {
        if (onOpenTemplates) onOpenTemplates();
        onClose();
      }
    },
    {
      id: 'template-daily-meeting',
      label: 'New Note: Daily Meeting & Standup',
      icon: Calendar,
      category: 'Templates',
      run: () => {
        const tpl = PREDEFINED_TEMPLATES.find((t) => t.id === 'daily-meeting');
        if (tpl && onSelectTemplate) onSelectTemplate(tpl, 'create-new');
        onClose();
      }
    },
    {
      id: 'template-project-plan',
      label: 'New Note: Project Plan & Roadmap',
      icon: Briefcase,
      category: 'Templates',
      run: () => {
        const tpl = PREDEFINED_TEMPLATES.find((t) => t.id === 'project-plan');
        if (tpl && onSelectTemplate) onSelectTemplate(tpl, 'create-new');
        onClose();
      }
    },
    {
      id: 'template-book-review',
      label: 'New Note: Book Review & Synthesis',
      icon: BookOpen,
      category: 'Templates',
      run: () => {
        const tpl = PREDEFINED_TEMPLATES.find((t) => t.id === 'book-review');
        if (tpl && onSelectTemplate) onSelectTemplate(tpl, 'create-new');
        onClose();
      }
    },
    {
      id: 'ask-ai',
      label: `Ask AI: "${query || 'your question...'}"`,
      icon: Bot,
      category: 'AI Intelligence',
      run: () => {
        onAskAIQuery(query || 'Summarize key concepts from my notes');
        onNavigate('ask-ai');
        onClose();
      }
    },
    {
      id: 'voice-note',
      label: 'Start voice capture / meeting intelligence',
      icon: Mic,
      category: 'Actions',
      run: () => {
        onNavigate('voice-studio');
        onClose();
      }
    },
    {
      id: 'open-graph',
      label: 'Open Knowledge Graph & Constellation',
      icon: Network,
      category: 'Views',
      run: () => {
        onNavigate('graph');
        onClose();
      }
    },
    {
      id: 'open-study',
      label: 'Generate Flashcards & Study Quiz',
      icon: GraduationCap,
      category: 'Views',
      run: () => {
        onNavigate('study');
        onClose();
      }
    },
    {
      id: 'open-tasks',
      label: 'View all extracted Smart Tasks',
      icon: CheckSquare,
      category: 'Views',
      run: () => {
        onNavigate('tasks');
        onClose();
      }
    },
    {
      id: 'open-daily-brief',
      label: 'Read Daily Knowledge Brief',
      icon: Sun,
      category: 'Views',
      run: () => {
        onNavigate('daily-brief');
        onClose();
      }
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-20 px-4 animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-[#0d0f14] border border-white/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 border-b border-white/10 bg-zinc-900/60">
          <Search className="w-5 h-5 text-zinc-400 mr-3" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, ask questions, or run /commands..."
            className="w-full py-3.5 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none font-sans"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                onAskAIQuery(query);
                onNavigate('ask-ai');
                onClose();
              }
            }}
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-zinc-500 hover:text-zinc-300">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {/* Quick AI Trigger if query exists */}
          {query.trim() && (
            <div className="p-2 rounded-xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-zinc-900 border border-indigo-500/20">
              <button
                onClick={() => {
                  onAskAIQuery(query);
                  onNavigate('ask-ai');
                  onClose();
                }}
                className="w-full flex items-center justify-between text-left group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-300">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-indigo-200 group-hover:text-white flex items-center gap-1.5">
                      <span>Ask AI Second Brain:</span>
                      <span className="font-mono text-zinc-300">"{query}"</span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      Deep search across your notes with grounded citations
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-indigo-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          )}

          {/* Quick Actions / Slash Commands */}
          <div>
            <div className="px-2 pb-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500">
              Commands & Quick Access
            </div>
            <div className="space-y-1">
              {actions.map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.id}
                    onClick={act.run}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-zinc-300 hover:text-white hover:bg-zinc-800/80 transition-colors text-left group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-zinc-400 group-hover:text-indigo-400 transition-colors" />
                      <span>{act.label}</span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-600 group-hover:text-zinc-400">
                      {act.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Matching Notes */}
          {filteredNotes.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 flex items-center justify-between">
                <span>Matching Notes</span>
                <span>{filteredNotes.length}</span>
              </div>
              <div className="space-y-1">
                {filteredNotes.slice(0, 6).map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      onSelectNote(n.id);
                      onNavigate('notes');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-zinc-300 hover:text-white hover:bg-zinc-800/80 transition-colors text-left group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                      <div className="truncate">
                        <p className="font-medium truncate text-zinc-200 group-hover:text-white">
                          {n.title}
                        </p>
                        <p className="text-[11px] text-zinc-500 truncate">
                          {n.analysis?.executiveSummary || n.content.substring(0, 70)}
                        </p>
                      </div>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-zinc-400 shrink-0 ml-2">
                      {n.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-zinc-950 border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
          <div className="flex items-center gap-3">
            <span><kbd className="text-zinc-400">↵</kbd> to select</span>
            <span><kbd className="text-zinc-400">esc</kbd> to close</span>
          </div>
          <span className="text-indigo-400/80">Smart Notes Second Brain</span>
        </div>
      </div>
    </div>
  );
};
