import React, { useState, useRef, useEffect } from 'react';
import { Logo } from './Logo';
import { 
  Sparkles, 
  Search, 
  Plus, 
  Mic, 
  Maximize2, 
  Zap,
  Globe,
  Sliders,
  BrainCircuit,
  Command,
  Activity,
  LayoutTemplate,
  ChevronDown,
  FileText,
  Sun,
  Moon
} from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile;
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenCommand: () => void;
  onNewNote: () => void;
  onOpenTemplates: () => void;
  onOpenVoiceStudio: () => void;
  onOpenFocusMode: () => void;
  onOpenSettings: () => void;
  onToggleLanding: () => void;
  realtimeStatus?: 'connected' | 'reconnecting' | 'offline';
  onOpenStatus?: () => void;
  onOpenAuth?: () => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  currentView,
  onNavigate,
  onOpenCommand,
  onNewNote,
  onOpenTemplates,
  onOpenVoiceStudio,
  onOpenFocusMode,
  onOpenSettings,
  onToggleLanding,
  realtimeStatus = 'connected',
  onOpenStatus,
  onOpenAuth,
  theme = 'dark',
  onToggleTheme,
}) => {
  const [isNewMenuOpen, setIsNewMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsNewMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  return (
    <header className="h-16 border-b border-[#253352] bg-[#0B1120]/90 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between">
      {/* Left Brand & View Title */}
      <div className="flex items-center gap-4">
        <Logo 
          showText 
          size="md" 
          onClick={() => onNavigate('home')} 
        />

        <div className="h-4 w-[1px] bg-[#253352] hidden md:block" />

        {/* Live Operational Status Indicator */}
        <button
          onClick={onOpenStatus}
          className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/50 text-[#94A3B8] text-xs transition-colors cursor-pointer shrink-0"
          title="Click to view live system diagnostics"
        >
          <span className={`w-2 h-2 rounded-full shrink-0 ${
            realtimeStatus === 'connected' ? 'bg-[#F59E0B] animate-pulse' : realtimeStatus === 'reconnecting' ? 'bg-amber-400 animate-ping' : 'bg-zinc-500'
          }`} />
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#F8FAFC] whitespace-nowrap">
            Status: <span className={realtimeStatus === 'connected' ? 'text-[#F59E0B] font-bold' : 'text-amber-400 font-bold'}>
              {realtimeStatus === 'connected' ? 'Live' : realtimeStatus === 'reconnecting' ? 'Reconnecting' : 'Offline'}
            </span>
          </span>
        </button>
      </div>

      {/* Center Search / Universal Command Trigger */}
      <div className="flex-1 max-w-md mx-2 sm:mx-4 lg:mx-6 hidden md:block min-w-0">
        <button
          type="button"
          onClick={onOpenCommand}
          className="w-full h-10 px-3.5 sm:px-4 rounded-2xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/50 text-[#94A3B8] hover:text-[#F8FAFC] flex items-center justify-between text-xs transition-all shadow-inner group overflow-hidden cursor-pointer"
          title="Search notes, query brain, or type / (⌘K)"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-hidden">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#F59E0B] transition-colors shrink-0" />
            <span className="text-xs truncate whitespace-nowrap text-left text-zinc-400 group-hover:text-zinc-200">
              <span className="hidden xl:inline">Search notes, query brain, or type <code className="text-[#F59E0B] font-mono">/</code>...</span>
              <span className="xl:hidden">Search notes or type <code className="text-[#F59E0B] font-mono">/</code>...</span>
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0 ml-2">
            <kbd className="px-2 py-0.5 rounded-lg bg-[#253352] text-[10px] font-mono text-[#F59E0B] border border-white/5 flex items-center font-bold shadow-sm select-none">
              <Command className="w-2.5 h-2.5 mr-0.5" /> K
            </kbd>
          </div>
        </button>
      </div>

      {/* Right Action Buttons */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Mobile Search Button */}
        <button
          onClick={onOpenCommand}
          className="md:hidden p-2 rounded-2xl bg-[#131C31] border border-[#253352] text-[#94A3B8] hover:text-white"
          title="Search"
        >
          <Search className="w-4 h-4 text-[#F59E0B]" />
        </button>

        {/* Dark / Light Mode Toggle */}
        {onToggleTheme && (
          <button
            onClick={onToggleTheme}
            className="p-2.5 rounded-2xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/40 text-[#94A3B8] hover:text-[#F8FAFC] text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#F59E0B]" />
            ) : (
              <Moon className="w-4 h-4 text-[#F8FAFC]" />
            )}
            <span className="hidden xl:inline text-[10px] font-bold uppercase tracking-widest text-[#F8FAFC]">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>
        )}

        {/* Return to Front Page */}
        <button
          onClick={onToggleLanding}
          className="p-2.5 rounded-2xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/40 text-[#94A3B8] hover:text-[#F8FAFC] text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          title="View Front Page"
        >
          <Globe className="w-4 h-4 text-[#F59E0B]" />
          <span className="hidden xl:inline text-[11px] font-semibold text-[#F8FAFC] whitespace-nowrap">Front Page</span>
        </button>

        {/* Voice Studio Trigger */}
        <button
          onClick={onOpenVoiceStudio}
          className="p-2.5 rounded-2xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/40 text-[#F8FAFC] transition-colors"
          title="Voice Capture Studio"
        >
          <Mic className="w-4 h-4 text-[#F8FAFC] hover:text-[#F59E0B]" />
        </button>

        {/* Focus Mode */}
        <button
          onClick={onOpenFocusMode}
          className="p-2.5 rounded-2xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/40 text-[#F8FAFC] transition-colors hidden sm:block"
          title="Focus Mode (Distraction-free)"
        >
          <Maximize2 className="w-4 h-4 text-[#F8FAFC] hover:text-[#F59E0B]" />
        </button>

        {/* Templates Catalog Button */}
        <button
          onClick={onOpenTemplates}
          className="p-2 sm:px-3 sm:py-2 rounded-2xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/50 text-[#F8FAFC] text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all group"
          title="Browse Note Templates (Daily Meeting, Project Plan, Book Review, etc.)"
        >
          <LayoutTemplate className="w-4 h-4 text-[#F59E0B] group-hover:rotate-6 transition-transform" />
          <span className="hidden sm:inline">Templates</span>
        </button>

        {/* Quick New Note (Bento Accent CTA Button with Dropdown) */}
        <div className="relative" ref={dropdownRef}>
          <div className="flex items-center rounded-2xl bg-[#F59E0B] shadow-lg shadow-[#F59E0B]/15 overflow-hidden">
            <button
              onClick={onNewNote}
              className="px-3.5 sm:px-4 py-2 hover:bg-[#D97706] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors"
              title="Create Blank Note"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>New Note</span>
            </button>
            <button
              onClick={() => setIsNewMenuOpen((prev) => !prev)}
              className="px-1.5 py-2 hover:bg-[#D97706] text-black border-l border-black/10 transition-colors"
              title="More options (Templates, etc.)"
            >
              <ChevronDown className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>

          {isNewMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[#131C31] border border-[#253352] rounded-2xl shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <button
                onClick={() => {
                  onNewNote();
                  setIsNewMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#F8FAFC] hover:bg-[#253352] flex items-center gap-2.5 transition-colors"
              >
                <FileText className="w-4 h-4 text-[#94A3B8]" />
                <div>
                  <div className="font-bold">Blank Note</div>
                  <div className="text-[10px] text-[#94A3B8]">Start from an empty canvas</div>
                </div>
              </button>
              <button
                onClick={() => {
                  onOpenTemplates();
                  setIsNewMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#F8FAFC] hover:bg-[#253352] flex items-center gap-2.5 transition-colors"
              >
                <LayoutTemplate className="w-4 h-4 text-[#F59E0B]" />
                <div>
                  <div className="font-bold text-[#F59E0B]">From Template...</div>
                  <div className="text-[10px] text-[#94A3B8]">Meeting, Plan, Review & more</div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* User Avatar & Dropdown */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setIsUserMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 p-1 pl-2 pr-2.5 rounded-2xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] text-xs transition-colors"
          >
            <img
              src={user.avatar_url || user.avatar}
              alt={user.full_name || user.name}
              className="w-6 h-6 rounded-xl object-cover ring-1 ring-[#F59E0B]/30"
              referrerPolicy="no-referrer"
            />
            <span className="font-semibold text-xs text-[#F8FAFC] hidden sm:inline">{user.full_name || user.name}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#94A3B8]" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-[#131C31] border border-[#253352] rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-2 border-b border-[#253352] mb-1">
                <div className="font-bold text-xs text-[#F8FAFC] truncate">{user.full_name || user.name}</div>
                <div className="text-[10px] text-[#F59E0B] font-mono">@{user.username || 'kishor'}</div>
                <div className="text-[10px] text-[#94A3B8] font-mono truncate">{user.email}</div>
              </div>

              <button
                onClick={() => {
                  onNavigate('profile');
                  setIsUserMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#F8FAFC] hover:bg-[#253352] flex items-center gap-2.5 transition-colors"
              >
                <div className="w-6 h-6 rounded-lg bg-[#F59E0B]/10 flex items-center justify-center text-[#F59E0B]">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold text-[#F59E0B]">My Profile & Photo</div>
                  <div className="text-[10px] text-[#94A3B8]">Edit credentials, bio, links</div>
                </div>
              </button>

              {onOpenAuth && (
                <button
                  onClick={() => {
                    onOpenAuth();
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#F8FAFC] hover:bg-[#253352] flex items-center gap-2.5 transition-colors"
                >
                  <div className="w-6 h-6 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                    <Sliders className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold">Security & Accounts</div>
                    <div className="text-[10px] text-[#94A3B8]">Switch user or sign out</div>
                  </div>
                </button>
              )}

              <button
                onClick={() => {
                  onOpenSettings();
                  setIsUserMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#F8FAFC] hover:bg-[#253352] flex items-center gap-2.5 transition-colors"
              >
                <div className="w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400">
                  <Sliders className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold">Settings & Backups</div>
                  <div className="text-[10px] text-[#94A3B8]">Export, AI reasoning, shortcuts</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
