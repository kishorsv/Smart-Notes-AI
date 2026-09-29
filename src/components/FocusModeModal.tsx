import React, { useState, useEffect } from 'react';
import { Minimize2, Clock, Sparkles, Check } from 'lucide-react';
import { Note } from '../types';

interface FocusModeModalProps {
  note: Note;
  onClose: () => void;
  onSaveContent: (noteId: string, title: string, content: string) => void;
}

export const FocusModeModal: React.FC<FocusModeModalProps> = ({
  note,
  onClose,
  onSaveContent,
}) => {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const wordCount = content.split(/\s+/).filter(Boolean).length;

  const handleExit = () => {
    onSaveContent(note.id, title, content);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050608] flex flex-col p-6 sm:p-12 animate-in fade-in duration-200">
      {/* Subtle zen glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Floating Controls */}
      <div className="flex items-center justify-between text-xs font-mono text-zinc-500 max-w-4xl mx-auto w-full pb-4">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-zinc-400">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Focus: {formatTimer(seconds)}</span>
          </span>
          <span>{wordCount} words</span>
        </div>

        <button
          onClick={handleExit}
          className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 flex items-center gap-1.5 transition-colors"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>Exit Focus Mode</span>
        </button>
      </div>

      {/* Zen Textarea Workspace */}
      <div className="flex-1 max-w-4xl mx-auto w-full flex flex-col space-y-4 pt-6">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title..."
          className="text-2xl sm:text-4xl font-display font-bold text-white bg-transparent focus:outline-none placeholder-zinc-700"
        />

        <textarea
          autoFocus
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Let your thoughts flow uninterrupted..."
          className="flex-1 w-full bg-transparent text-base sm:text-lg text-zinc-200 font-sans leading-relaxed resize-none focus:outline-none placeholder-zinc-700 font-normal"
        />
      </div>
    </div>
  );
};
