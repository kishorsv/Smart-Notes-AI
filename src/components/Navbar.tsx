import React from 'react';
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
  Activity
} from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile;
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenCommand: () => void;
  onNewNote: () => void;
  onOpenVoiceStudio: () => void;
  onOpenFocusMode: () => void;
  onOpenSettings: () => void;
  onToggleLanding: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  currentView,
  onNavigate,
  onOpenCommand,
  onNewNote,
  onOpenVoiceStudio,
  onOpenFocusMode,
  onOpenSettings,
  onToggleLanding,
}) => {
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
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-[#161618] border border-[#2A2A2C] text-[#888888] text-xs">
          <span className="w-2 h-2 rounded-full bg-[#D1FF00] animate-pulse" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#EDEDED]">
            System Status: <span className="text-[#D1FF00] font-bold">Operational</span>
          </span>
        </div>
      </div>

      {/* Center Search / Universal Command Trigger */}
      <div className="flex-1 max-w-md mx-6 hidden md:block">
        <button
          onClick={onOpenCommand}
          className="w-full h-10 px-4 rounded-2xl bg-[#161618] hover:bg-[#1A1A1D] border border-[#2A2A2C] hover:border-[#D1FF00]/50 text-[#888888] hover:text-[#EDEDED] flex items-center justify-between text-xs transition-all shadow-inner group"
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-3.5 h-3.5 text-[#888888] group-hover:text-[#D1FF00] transition-colors" />
            <span className="text-xs">Search notes, query brain, or type <code className="text-[#D1FF00]">/</code>...</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-0.5 rounded-lg bg-[#2A2A2C] text-[10px] font-mono text-[#D1FF00] border border-white/5 flex items-center">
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

        {/* Quick New Note (Bento Accent CTA Button) */}
        <button
          onClick={onNewNote}
          className="px-4 py-2 rounded-2xl bg-[#D1FF00] hover:bg-[#bce600] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-[#D1FF00]/15 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-3.5 h-3.5 stroke-[3]" />
          <span>New Note</span>
        </button>

        {/* User Avatar & Settings */}
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-2.5 p-1 pl-2 pr-2.5 rounded-2xl bg-[#161618] hover:bg-[#1F1F22] border border-[#2A2A2C] text-xs transition-colors"
        >
          <img
            src={user.avatar}
            alt={user.name}
            className="w-6 h-6 rounded-xl object-cover ring-1 ring-[#D1FF00]/30"
            referrerPolicy="no-referrer"
          />
          <span className="font-semibold text-xs text-[#EDEDED] hidden sm:inline">{user.name}</span>
          <Sliders className="w-3.5 h-3.5 text-[#888888]" />
        </button>
      </div>
    </header>
  );
};
