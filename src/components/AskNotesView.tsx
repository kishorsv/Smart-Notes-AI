import React, { useState } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  BookOpen, 
  BrainCircuit, 
  Volume2, 
  VolumeX, 
  ArrowRight, 
  Zap, 
  FileText, 
  Check, 
  Copy,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Flame,
  Activity
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Note, AskAnswer } from '../types';
import { api } from '../services/api';

interface AskNotesViewProps {
  notes: Note[];
  onSelectNote: (noteId: string) => void;
  onNavigate: (view: string) => void;
  initialQuery?: string;
}

export const AskNotesView: React.FC<AskNotesViewProps> = ({
  notes,
  onSelectNote,
  onNavigate,
  initialQuery = '',
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [enableThinking, setEnableThinking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [answers, setAnswers] = useState<AskAnswer[]>([
    {
      id: 'ans-init',
      question: 'What did I learn about React 19 server components and render optimization?',
      answer: `### React 19 Architecture Summary\n\nBased on your notes in **React 19 Server Components & Render Pipeline Optimization**, here are the core architectural pillars:\n\n1. **Zero Client Bundle for Server Modules**: React Server Components execute exclusively on the server, streaming lightweight Flight payloads to the client without sending heavy npm packages.\n2. **Suspense & Fluid Streaming**: Granular \`<Suspense>\` slots avoid blocking the browser main thread paint for large data lists (>500 items).\n3. **Optimistic State with Instant Feedback**: \`useOptimistic\` and \`useActionState\` provide instantaneous visual confirmation prior to backend acknowledgement.\n\n*Deadline noted:* Alex Rivera review on **Aug 28th**, with release target **Sept 5, 2026**.`,
      sources: [
        {
          noteId: 'note-1',
          title: 'React 19 Server Components & Render Pipeline Optimization',
          category: 'Study',
          snippet: 'Zero bundle impact for data fetching. Benchmark Flight payload latency for lists > 500 items.'
        }
      ],
      thinkingProcess: 'Synthesized Flight payload execution, Suspense streaming boundaries, and August 28th review deadlines from Note 1.',
      timestamp: 'Just now'
    }
  ]);

  const [expandedThinking, setExpandedThinking] = useState<Record<string, boolean>>({});
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const sampleQuestions = [
    "What are my ideas for the career intelligence platform?",
    "What were the launch decisions from the product sync meeting?",
    "How do autonomous AI agent memory tiers work?",
    "What Redis optimization techniques did I save?",
    "What tasks have upcoming deadlines?"
  ];

  const handleAsk = async (queryText: string) => {
    if (!queryText.trim() || isLoading) return;
    setIsLoading(true);

    try {
      const data = await api.askNotes(queryText, notes, enableThinking);
      const newAns: AskAnswer = {
        id: 'ans-' + Date.now(),
        question: queryText,
        answer: data.answer || "I could not find a relevant answer in your notes.",
        sources: data.sources || [],
        thinkingProcess: data.thinkingProcess,
        timestamp: 'Just now',
      };
      setAnswers((prev) => [newAns, ...prev]);
      setQuery('');
    } catch (e: any) {
      console.warn('AI query error:', e);
      const fallbackAns: AskAnswer = {
        id: 'ans-' + Date.now(),
        question: queryText,
        answer: e?.message || "AI service is temporarily unavailable. Please check your network and try again.",
        sources: [],
        timestamp: 'Just now',
      };
      setAnswers((prev) => [fallbackAns, ...prev]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeechTTS = (ans: AskAnswer) => {
    if (playingAudioId === ans.id) {
      window.speechSynthesis.cancel();
      setPlayingAudioId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = ans.answer.replace(/[#*`_]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.onend = () => setPlayingAudioId(null);
    utterance.onerror = () => setPlayingAudioId(null);
    window.speechSynthesis.speak(utterance);
    setPlayingAudioId(ans.id);
  };

  const toggleThinking = (id: string) => {
    setExpandedThinking((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header Bento Tile */}
      <div className="rounded-3xl bg-[#161618] border border-[#2A2A2C] p-6 sm:p-8 relative overflow-hidden transition-all duration-300">
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1FF00]/10 border border-[#D1FF00]/40 text-[#D1FF00] text-[10px] uppercase font-bold font-mono tracking-widest">
            <Bot className="w-3.5 h-3.5" />
            <span>Retrieval-Augmented Generation (RAG)</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#EDEDED]">
            Ask Your Second Brain
          </h1>
          <p className="text-xs sm:text-sm text-[#888888] max-w-2xl leading-relaxed">
            Query across your entire knowledge base. The AI synthesizes deep conceptual answers grounded strictly in your personal notes, with verifiable source citations.
          </p>

          {/* Thinking Mode Option Toggle */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setEnableThinking(!enableThinking)}
              className={`px-3 py-1.5 rounded-xl border text-[11px] font-mono uppercase font-bold flex items-center gap-2 transition-all ${
                enableThinking
                  ? 'bg-[#D1FF00] text-black border-[#D1FF00] shadow-md'
                  : 'bg-[#0A0A0B] text-[#888888] border-[#2A2A2C] hover:text-[#EDEDED]'
              }`}
            >
              <BrainCircuit className={`w-3.5 h-3.5 ${enableThinking ? 'text-black' : 'text-[#888888]'}`} />
              <span>High Thinking Reasoning Mode {enableThinking ? '[ENABLED]' : '[OFF]'}</span>
            </button>
            <span className="text-[10px] text-[#888888] font-mono uppercase tracking-widest hidden sm:inline">
              Indexed Across {notes.length} verified notes
            </span>
          </div>
        </div>
      </div>

      {/* Query Input Box in Bento Style */}
      <div className="space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(query);
          }}
          className="relative"
        >
          <div className="flex items-center p-2 rounded-2xl bg-[#161618] border border-[#2A2A2C] focus-within:border-[#D1FF00]/60 shadow-xl transition-all">
            <Bot className="w-5 h-5 text-[#D1FF00] ml-3 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything about your notes (e.g. 'What did I learn about React performance?')..."
              className="flex-1 px-4 py-2.5 bg-transparent text-xs sm:text-sm text-[#EDEDED] placeholder-[#888888] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="px-5 py-2.5 rounded-xl bg-[#D1FF00] hover:bg-[#bce600] text-black text-xs font-bold uppercase tracking-wider flex items-center gap-2 disabled:opacity-40 shadow-lg shadow-[#D1FF00]/10 transition-all"
            >
              <span>{isLoading ? 'Thinking...' : 'Ask Brain'}</span>
              <Send className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        </form>

        {/* Suggested Queries */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[#888888] font-mono text-[10px] uppercase tracking-widest shrink-0">Try:</span>
          {sampleQuestions.map((sq, i) => (
            <button
              key={i}
              onClick={() => {
                setQuery(sq);
                handleAsk(sq);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#161618] hover:bg-[#2A2A2C] border border-[#2A2A2C] hover:border-[#D1FF00]/40 text-[#888888] hover:text-[#EDEDED] text-[11px] shrink-0 transition-colors"
            >
              {sq}
            </button>
          ))}
        </div>
      </div>

      {/* Answers Stream */}
      <div className="space-y-5">
        {answers.map((ans) => (
          <div
            key={ans.id}
            className="rounded-3xl bg-[#161618] border border-[#2A2A2C] p-6 sm:p-8 space-y-5 transition-all"
          >
            {/* Question Bar */}
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#2A2A2C]">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#2A2A2C] text-[#D1FF00]">
                  <Bot className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-[#EDEDED] uppercase tracking-tight leading-snug">
                  {ans.question}
                </h3>
              </div>

              {/* Action tools: TTS & Copy */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleSpeechTTS(ans)}
                  className="p-2 rounded-xl bg-[#0A0A0B] hover:bg-[#2A2A2C] text-[#888888] hover:text-[#D1FF00] border border-[#2A2A2C] transition-colors"
                  title="Listen with Speech Synthesis"
                >
                  {playingAudioId === ans.id ? (
                    <VolumeX className="w-4 h-4 text-rose-400 animate-pulse" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Thinking Process Accordion */}
            {ans.thinkingProcess && (
              <div className="rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] overflow-hidden text-xs">
                <button
                  onClick={() => toggleThinking(ans.id)}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-[#D1FF00] font-mono text-[11px] font-bold uppercase tracking-wider"
                >
                  <div className="flex items-center gap-2">
                    <BrainCircuit className="w-3.5 h-3.5" />
                    <span>AI Reasoning Trace & Synthesis</span>
                  </div>
                  {expandedThinking[ans.id] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {expandedThinking[ans.id] && (
                  <div className="px-4 py-3 text-[#888888] font-mono text-[11px] border-t border-[#2A2A2C] leading-relaxed">
                    {ans.thinkingProcess}
                  </div>
                )}
              </div>
            )}

            {/* Answer Content */}
            <div className="prose prose-invert max-w-none text-xs sm:text-sm text-[#EDEDED] leading-relaxed">
              <ReactMarkdown>{ans.answer}</ReactMarkdown>
            </div>

            {/* Grounded Sources */}
            {ans.sources && ans.sources.length > 0 && (
              <div className="pt-4 border-t border-[#2A2A2C] space-y-3">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#888888] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#D1FF00]" />
                  Grounded Sources ({ans.sources.length})
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ans.sources.map((src, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        onSelectNote(src.noteId);
                        onNavigate('notes');
                      }}
                      className="p-4 rounded-2xl bg-[#0A0A0B] hover:bg-[#121214] border border-[#2A2A2C] hover:border-[#D1FF00]/40 cursor-pointer group transition-all"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[9px] px-2 py-0.5 rounded-full font-mono uppercase tracking-wider bg-[#2A2A2C] text-[#EDEDED] font-bold">
                          {src.category}
                        </span>
                        <ArrowRight className="w-3 h-3 text-[#888888] group-hover:text-[#D1FF00] transition-transform group-hover:translate-x-0.5" />
                      </div>
                      <h4 className="text-xs font-bold text-[#EDEDED] group-hover:text-[#D1FF00] transition-colors line-clamp-1">
                        {src.title}
                      </h4>
                      <p className="text-[11px] text-[#888888] line-clamp-2 mt-1">
                        {src.snippet}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
