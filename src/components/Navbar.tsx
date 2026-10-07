import React, { useState, useRef, useEffect } from 'react';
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
    <header className="h-16 border-b border-[#2A2A2C] bg-[#0A0A0B]/90 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between">
      {/* Left Brand & View Title */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 text-left group transition-all"
        >
          <div className="w-9 h-9 bg-[#D1FF00] rounded-2xl flex items-center justify-center text-black font-bold shadow-lg shadow-[#D1FF00]/15 group-hover:scale-105 transition-transform">
            <div className="w-3.5 h-3.5 bg-black rotate-45" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm sm:text-base tracking-tighter uppercase text-[#EDEDED] group-hover:text-[#D1FF00] transition-colors">
                Smart Notes AI
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full text-[#D1FF00] bg-[#D1FF00]/10 border border-[#D1FF00]/40">
                PRO
              </span>
            </div>
            <p className="text-[10px] text-[#888888] uppercase tracking-widest font-mono hidden sm:block">
              Bento Knowledge Engine
            </p>
          </div>
        </button>

        <div className="h-4 w-[1px] bg-[#2A2A2C] hidden md:block" />

        {/* Live Operational Status Indicator */}
        <button
          onClick={onOpenStatus}
          className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-[#161618] hover:bg-[#202024] border border-[#2A2A2C] hover:border-[#D1FF00]/50 text-[#888888] text-xs transition-colors cursor-pointer shrink-0"
          title="Click to view live system diagnostics"
        >
          <span className={`w-2 h-2 rounded-full shrink-0 ${
            realtimeStatus === 'connected' ? 'bg-[#D1FF00] animate-pulse' : realtimeStatus === 'reconnecting' ? 'bg-amber-400 animate-ping' : 'bg-zinc-500'
          }`} />
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#EDEDED] whitespace-nowrap">
            Status: <span className={realtimeStatus === 'connected' ? 'text-[#D1FF00] font-bold' : 'text-amber-400 font-bold'}>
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
          className="w-full h-10 px-3.5 sm:px-4 rounded-2xl bg-[#161618] hover:bg-[#1A1A1D] border border-[#2A2A2C] hover:border-[#D1FF00]/50 text-[#888888] hover:text-[#EDEDED] flex items-center justify-between text-xs transition-all shadow-inner group overflow-hidden cursor-pointer"
          title="Search notes, query brain, or type / (⌘K)"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-hidden">
            <Search className="w-3.5 h-3.5 text-[#888888] group-hover:text-[#D1FF00] transition-colors shrink-0" />
            <span className="text-xs truncate whitespace-nowrap text-left text-zinc-400 group-hover:text-zinc-200">
              <span className="hidden xl:inline">Search notes, query brain, or type <code className="text-[#D1FF00] font-mono">/</code>...</span>
              <span className="xl:hidden">Search notes or type <code className="text-[#D1FF00] font-mono">/</code>...</span>
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0 ml-2">
            <kbd className="px-2 py-0.5 rounded-lg bg-[#2A2A2C] text-[10px] font-mono text-[#D1FF00] border border-white/5 flex items-center font-bold shadow-sm select-none">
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
          className="md:hidden p-2 rounded-2xl bg-[#161618] border border-[#2A2A2C] text-[#888888] hover:text-white"
          title="Search"
        >
          <Search className="w-4 h-4 text-[#D1FF00]" />
        </button>

        {/* Dark / Light Mode Toggle */}
        {onToggleTheme && (
          <button
            onClick={onToggleTheme}
            className="p-2.5 rounded-2xl bg-[#161618] hover:bg-[#1F1F22] border border-[#2A2A2C] hover:border-[#D1FF00]/40 text-[#888888] hover:text-[#EDEDED] text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#D1FF00]" />
            ) : (
              <Moon className="w-4 h-4 text-[#EDEDED]" />
            )}
            <span className="hidden xl:inline text-[10px] font-bold uppercase tracking-widest text-[#EDEDED]">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>
        )}

        {/* Landing Showcase Tour */}
        <button
          onClick={onToggleLanding}
          className="p-2.5 rounded-2xl bg-[#161618] hover:bg-[#1F1F22] border border-[#2A2A2C] hover:border-[#D1FF00]/40 text-[#888888] hover:text-[#EDEDED] text-xs flex items-center gap-1.5 transition-colors"
          title="Product Tour & Showcase"
        >
          <Globe className="w-4 h-4 text-[#D1FF00]" />
          <span className="hidden xl:inline text-[10px] font-bold uppercase tracking-widest text-[#EDEDED]">Tour</span>
        </button>

        {/* Voice Studio Trigger */}
        <button
          onClick={onOpenVoiceStudio}
          className="p-2.5 rounded-2xl bg-[#161618] hover:bg-[#1F1F22] border border-[#2A2A2C] hover:border-[#D1FF00]/40 text-[#EDEDED] transition-colors"
          title="Voice Capture Studio"
        >
          <Mic className="w-4 h-4 text-[#EDEDED] hover:text-[#D1FF00]" />
        </button>

        {/* Focus Mode */}
        <button
          onClick={onOpenFocusMode}
          className="p-2.5 rounded-2xl bg-[#161618] hover:bg-[#1F1F22] border border-[#2A2A2C] hover:border-[#D1FF00]/40 text-[#EDEDED] transition-colors hidden sm:block"
          title="Focus Mode (Distraction-free)"
        >
          <Maximize2 className="w-4 h-4 text-[#EDEDED] hover:text-[#D1FF00]" />
        </button>

        {/* Templates Catalog Button */}
        <button
          onClick={onOpenTemplates}
          className="p-2 sm:px-3 sm:py-2 rounded-2xl bg-[#161618] hover:bg-[#1F1F22] border border-[#2A2A2C] hover:border-[#D1FF00]/50 text-[#EDEDED] text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all group"
          title="Browse Note Templates (Daily Meeting, Project Plan, Book Review, etc.)"
        >
          <LayoutTemplate className="w-4 h-4 text-[#D1FF00] group-hover:rotate-6 transition-transform" />
          <span className="hidden sm:inline">Templates</span>
        </button>

        {/* Quick New Note (Bento Accent CTA Button with Dropdown) */}
        <div className="relative" ref={dropdownRef}>
          <div className="flex items-center rounded-2xl bg-[#D1FF00] shadow-lg shadow-[#D1FF00]/15 overflow-hidden">
            <button
              onClick={onNewNote}
              className="px-3.5 sm:px-4 py-2 hover:bg-[#bce600] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors"
              title="Create Blank Note"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>New Note</span>
            </button>
            <button
              onClick={() => setIsNewMenuOpen((prev) => !prev)}
              className="px-1.5 py-2 hover:bg-[#bce600] text-black border-l border-black/10 transition-colors"
              title="More options (Templates, etc.)"
            >
              <ChevronDown className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>

          {isNewMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[#161618] border border-[#2A2A2C] rounded-2xl shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <button
                onClick={() => {
                  onNewNote();
                  setIsNewMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#EDEDED] hover:bg-[#2A2A2C] flex items-center gap-2.5 transition-colors"
              >
                <FileText className="w-4 h-4 text-[#888888]" />
                <div>
                  <div className="font-bold">Blank Note</div>
                  <div className="text-[10px] text-[#888888]">Start from an empty canvas</div>
                </div>
              </button>
              <button
                onClick={() => {
                  onOpenTemplates();
                  setIsNewMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#EDEDED] hover:bg-[#2A2A2C] flex items-center gap-2.5 transition-colors"
              >
                <LayoutTemplate className="w-4 h-4 text-[#D1FF00]" />
                <div>
                  <div className="font-bold text-[#D1FF00]">From Template...</div>
                  <div className="text-[10px] text-[#888888]">Meeting, Plan, Review & more</div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* User Avatar & Dropdown */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setIsUserMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 p-1 pl-2 pr-2.5 rounded-2xl bg-[#161618] hover:bg-[#1F1F22] border border-[#2A2A2C] text-xs transition-colors"
          >
            <img
              src={user.avatar_url || user.avatar}
              alt={user.full_name || user.name}
              className="w-6 h-6 rounded-xl object-cover ring-1 ring-[#D1FF00]/30"
              referrerPolicy="no-referrer"
            />
            <span className="font-semibold text-xs text-[#EDEDED] hidden sm:inline">{user.full_name || user.name}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#888888]" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-[#161618] border border-[#2A2A2C] rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-2 border-b border-[#2A2A2C] mb-1">
                <div className="font-bold text-xs text-[#EDEDED] truncate">{user.full_name || user.name}</div>
                <div className="text-[10px] text-[#D1FF00] font-mono">@{user.username || 'kishor'}</div>
                <div className="text-[10px] text-[#888888] font-mono truncate">{user.email}</div>
              </div>

              <button
                onClick={() => {
                  onNavigate('profile');
                  setIsUserMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#EDEDED] hover:bg-[#2A2A2C] flex items-center gap-2.5 transition-colors"
              >
                <div className="w-6 h-6 rounded-lg bg-[#D1FF00]/10 flex items-center justify-center text-[#D1FF00]">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold text-[#D1FF00]">My Profile & Photo</div>
                  <div className="text-[10px] text-[#888888]">Edit credentials, bio, links</div>
                </div>
              </button>

              {onOpenAuth && (
                <button
                  onClick={() => {
                    onOpenAuth();
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#EDEDED] hover:bg-[#2A2A2C] flex items-center gap-2.5 transition-colors"
                >
                  <div className="w-6 h-6 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                    <Sliders className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold">Security & Accounts</div>
                    <div className="text-[10px] text-[#888888]">Switch user or sign out</div>
                  </div>
                </button>
              )}

              <button
                onClick={() => {
                  onOpenSettings();
                  setIsUserMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#EDEDED] hover:bg-[#2A2A2C] flex items-center gap-2.5 transition-colors"
              >
                <div className="w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400">
                  <Sliders className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold">Settings & Backups</div>
                  <div className="text-[10px] text-[#888888]">Export, AI reasoning, shortcuts</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
