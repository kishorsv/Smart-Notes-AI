import React, { useState } from 'react';
import { 
  Settings, 
  User, 
  Cpu, 
  Download, 
  Keyboard, 
  Database, 
  X, 
  Check, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { UserProfile, Note } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  notes: Note[];
  onUpdateUser: (user: Partial<UserProfile>) => void;
  onOpenProfile?: () => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  user,
  notes,
  onUpdateUser,
  onOpenProfile,
  theme = 'dark',
  onToggleTheme,
}) => {
  const [tab, setTab] = useState<'general' | 'ai' | 'backup' | 'shortcuts'>('general');
  const [name, setName] = useState(user.name);
  const [aiModel, setAiModel] = useState('gemini-3.7-flash');

  if (!isOpen) return null;

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(notes, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `smart_notes_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportMarkdown = () => {
    let combinedMd = `# Smart Notes Export - ${new Date().toLocaleDateString()}\n\n`;
    notes.forEach((n) => {
      combinedMd += `---\n## ${n.title}\nCategory: ${n.category} | Tags: ${n.tags.join(', ')}\n\n${n.content}\n\n`;
    });
    const dataStr = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(combinedMd);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `smart_notes_all_${new Date().toISOString().slice(0,10)}.md`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#0F172A] border border-white/15 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white font-display">Settings & Knowledge Backup</h2>
          </div>
          <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center px-6 border-b border-white/10 gap-4 text-xs font-mono">
          {[
            { id: 'general', label: 'General & Profile', icon: User },
            { id: 'ai', label: 'Gemini Models', icon: Cpu },
            { id: 'backup', label: 'Export & Backup', icon: Download },
            { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as any)}
                className={`py-3 flex items-center gap-1.5 border-b-2 transition-colors ${
                  tab === t.id
                    ? 'border-indigo-500 text-indigo-300 font-semibold'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === 'general' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-zinc-400">Display Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    onUpdateUser({ name: e.target.value });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Theme Settings */}
              {onToggleTheme && (
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-zinc-400">Interface Theme</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => { if (theme !== 'dark') onToggleTheme(); }}
                      className={`py-2 px-3 rounded-xl border text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors ${
                        theme === 'dark'
                          ? 'bg-[#131C31] border-[#F59E0B] text-[#F59E0B]'
                          : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <span>Dark Theme (Default)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { if (theme !== 'light') onToggleTheme(); }}
                      className={`py-2 px-3 rounded-xl border text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors ${
                        theme === 'light'
                          ? 'bg-zinc-100 border-black text-black'
                          : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <span>Light Theme</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-mono">Storage Tier</span>
                  <span className="text-emerald-400 font-mono font-bold">Pro Brain Tier</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-mono">Stored Notes</span>
                  <span className="text-white font-mono">{notes.length} Notes</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-mono">Knowledge Streak</span>
                  <span className="text-amber-400 font-mono font-bold">{user.streakDays} Days</span>
                </div>
              </div>

              {onOpenProfile && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProfile();
                  }}
                  className="w-full p-3.5 rounded-2xl bg-[#F59E0B]/10 hover:bg-[#F59E0B]/20 border border-[#F59E0B]/30 text-[#F59E0B] text-xs font-bold font-mono flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-[#F59E0B]" />
                    <span>Manage Full Profile, Bio & Photo</span>
                  </div>
                  <span className="group-hover:translate-x-0.5 transition-transform">Open Hub →</span>
                </button>
              )}
            </div>
          )}

          {tab === 'ai' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-zinc-400">Default Reasoning Model</label>
                <select
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="gemini-3.7-flash">Gemini 3.7 Flash (Fast Multimodal & Thinking)</option>
                  <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Deep Complex Reasoning)</option>
                  <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash-Lite (Low Latency Instant Responses)</option>
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 text-xs text-indigo-200 space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  <span>Server-Side Secure Gemini Proxy</span>
                </div>
                <p className="leading-relaxed text-zinc-300">
                  All AI calls are securely proxied through the Express backend using the official <code>@google/genai</code> SDK. Your API secrets are never exposed to the client browser.
                </p>
              </div>
            </div>
          )}

          {tab === 'backup' && (
            <div className="space-y-4">
              <p className="text-xs text-zinc-400 leading-relaxed">
                You own your knowledge base. Export all your markdown notes, metadata, and extracted intelligence at any time.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleExportMarkdown}
                  className="p-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-left space-y-1.5 transition-colors group"
                >
                  <Download className="w-4 h-4 text-indigo-400 group-hover:translate-y-0.5 transition-transform" />
                  <h4 className="text-xs font-bold text-white">Export as Markdown (.md)</h4>
                  <p className="text-[11px] text-zinc-400">Clean Markdown with headers & tags</p>
                </button>

                <button
                  onClick={handleExportJSON}
                  className="p-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-left space-y-1.5 transition-colors group"
                >
                  <Database className="w-4 h-4 text-emerald-400 group-hover:translate-y-0.5 transition-transform" />
                  <h4 className="text-xs font-bold text-white">Export as JSON Backup</h4>
                  <p className="text-[11px] text-zinc-400">Full schema with AI analysis & tasks</p>
                </button>
              </div>
            </div>
          )}

          {tab === 'shortcuts' && (
            <div className="space-y-2.5 text-xs font-mono">
              {[
                { key: '⌘ + K / Ctrl + K', desc: 'Open Universal Command Palette' },
                { key: '⌘ + N', desc: 'Create a new smart note' },
                { key: '/ (in editor)', desc: 'Trigger 1-click AI transformers' },
                { key: 'Esc', desc: 'Close dialogs and palettes' },
                { key: 'Space (in Study)', desc: 'Flip active flashcard' },
              ].map((sc, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900/60 border border-white/5">
                  <span className="text-zinc-400">{sc.desc}</span>
                  <kbd className="px-2 py-1 rounded bg-zinc-800 text-indigo-300 text-[11px] border border-white/10">
                    {sc.key}
                  </kbd>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-zinc-950 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
