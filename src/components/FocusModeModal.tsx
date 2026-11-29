import React, { useState, useEffect, useRef } from 'react';
import { Minimize2, Clock } from 'lucide-react';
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
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrollable, setIsScrollable] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const measureScroll = () => {
    const el = textareaRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 24) {
      setIsScrollable(false);
      setScrollProgress(0);
      return;
    }
    setIsScrollable(true);
    setScrollProgress(Math.min(100, Math.max(0, Math.round((el.scrollTop / maxScroll) * 100))));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(measureScroll);
    const el = textareaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      return () => cancelAnimationFrame(raf);
    }
    const observer = new ResizeObserver(measureScroll);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [content]);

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

  const handleJumpScroll = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.scrollTo({ top: scrollProgress > 10 ? 0 : el.scrollHeight, behavior: 'smooth' });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#080D1A] flex flex-col p-6 sm:p-12 animate-in fade-in duration-200">
      {/* Subtle zen glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Floating Controls */}
      <div className="relative flex items-center justify-between text-xs font-mono text-zinc-500 max-w-4xl mx-auto w-full pb-4 border-b border-[#253352]/70">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-zinc-400">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Focus: {formatTimer(seconds)}</span>
          </span>
          <span>{wordCount} words</span>

          {isScrollable && (
            <button
              type="button"
              onClick={handleJumpScroll}
              className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[#131C31] border border-[#253352] hover:border-[#F59E0B]/50 text-[10px] transition-colors"
              title={`Scroll progress: ${scrollProgress}% — Click to ${scrollProgress > 10 ? 'scroll to top' : 'jump to bottom'}`}
            >
              <div className="w-14 h-1.5 rounded-full bg-[#253352] overflow-hidden">
                <div
                  className="h-full bg-[#F59E0B] rounded-full transition-[width] duration-150 ease-out"
                  style={{ width: `${scrollProgress}%` }}
                />
              </div>
              <span className={`font-bold tabular-nums ${scrollProgress >= 100 ? 'text-[#F59E0B]' : 'text-[#F8FAFC]'}`}>
                {scrollProgress}%
              </span>
            </button>
          )}
        </div>

        <button
          onClick={handleExit}
          className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 flex items-center gap-1.5 transition-colors"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>Exit Focus Mode</span>
        </button>

        {isScrollable && (
          <div
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#253352]/60 overflow-hidden pointer-events-none"
            role="progressbar"
            aria-valuenow={scrollProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Focus mode scroll progress"
          >
            <div
              className="h-full bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.55)] transition-[width] duration-150 ease-out"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
        )}
      </div>

      {/* Zen Textarea Workspace */}
      <div className="flex-1 max-w-4xl mx-auto w-full flex flex-col space-y-4 pt-6 min-h-0">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title..."
          className="text-2xl sm:text-4xl font-display font-bold text-white bg-transparent focus:outline-none placeholder-zinc-700"
        />

        <textarea
          ref={textareaRef}
          autoFocus
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onScroll={measureScroll}
          placeholder="Let your thoughts flow uninterrupted..."
          className="flex-1 w-full bg-transparent text-base sm:text-lg text-zinc-200 font-sans leading-relaxed resize-none focus:outline-none placeholder-zinc-700 font-normal"
        />
      </div>
    </div>
  );
};
