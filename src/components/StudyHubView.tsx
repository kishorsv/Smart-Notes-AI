import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  GraduationCap, 
  Sparkles, 
  RotateCw, 
  CheckCircle2, 
  XCircle, 
  BookOpen, 
  BrainCircuit, 
  ArrowRight, 
  Layers, 
  RefreshCw,
  Trophy,
  HelpCircle,
  Flame,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Note, Flashcard, QuizQuestion } from '../types';

interface StudyHubViewProps {
  notes: Note[];
  onSelectNote: (noteId: string) => void;
  onNavigate: (view: string) => void;
}

export const StudyHubView: React.FC<StudyHubViewProps> = ({
  notes,
  onSelectNote,
  onNavigate,
}) => {
  const [tab, setTab] = useState<'flashcards' | 'quiz' | 'revision'>('flashcards');
  const [selectedNoteId, setSelectedNoteId] = useState<string>('all');
  const [isGenerating, setIsGenerating] = useState(false);

  // Flashcards state
  const [flashcards, setFlashcards] = useState<Flashcard[]>([
    {
      id: 'fc-1',
      question: 'What is the primary architectural advantage of React 19 Server Components?',
      answer: 'Zero client bundle size for data fetching and formatting libraries. The server streams lightweight Flight payloads directly down to the browser.',
      difficulty: 'medium',
      topic: 'React 19',
      mastered: false,
    },
    {
      id: 'fc-2',
      question: 'What are the 3 tiers of cognitive memory in autonomous AI agents?',
      answer: '1. Episodic Memory (raw chronological logs & vectors)\n2. Semantic Memory (distilled knowledge & facts)\n3. Working Memory (active task scratchpad & tool state).',
      difficulty: 'hard',
      topic: 'AI Agents',
      mastered: false,
    },
    {
      id: 'fc-3',
      question: 'What is the mathematical rule for nested corner radii in UI design?',
      answer: 'Inner Radius = Outer Radius - Container Padding. This ensures optical harmony without competing curves.',
      difficulty: 'easy',
      topic: 'Design Systems',
      mastered: false,
    },
    {
      id: 'fc-4',
      question: 'How does the XFetch algorithm prevent cache stampedes in Redis caching?',
      answer: 'It uses probabilistic early recomputation to warm expired keys before multiple concurrent requests hammer the primary database.',
      difficulty: 'hard',
      topic: 'Distributed Systems',
      mastered: false,
    }
  ]);

  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDeckCompleted, setIsDeckCompleted] = useState(false);

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([
    {
      id: 'qz-1',
      question: 'Which React 19 hook allows you to show optimistic UI state before server actions acknowledge?',
      options: ['useOptimistic', 'useDeferredValue', 'useTransition', 'useSyncExternalStore'],
      correctIndex: 0,
      explanation: 'useOptimistic lets you display speculative state updates immediately while asynchronous server actions are in flight.',
      topic: 'React 19'
    },
    {
      id: 'qz-2',
      question: 'Why does Graph RAG provide higher accuracy than simple top-k cosine similarity search?',
      options: [
        'It converts text into MP3 audio',
        'It captures multi-hop associative relationships across connected entities',
        'It eliminates the need for token limits',
        'It replaces SQL databases completely'
      ],
      correctIndex: 1,
      explanation: 'Graph RAG traverses structural knowledge nodes, retrieving interconnected context that naive flat vector queries miss.',
      topic: 'AI Knowledge'
    },
    {
      id: 'qz-3',
      question: 'What binary serialization protocol can reduce Redis payload size by 40-60% compared to JSON?',
      options: ['MessagePack', 'Plain XML', 'Base64 strings', 'CSV text'],
      correctIndex: 0,
      explanation: 'MessagePack provides high-performance binary packing, significantly reducing Redis memory overhead and network bandwidth.',
      topic: 'Distributed Systems'
    }
  ]);

  const [genError, setGenError] = useState<string | null>(null);

  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Generate study materials from AI
  const handleGenerateStudyMaterials = async () => {
    setIsGenerating(true);
    setGenError(null);
    try {
      const res = await fetch('/api/ai/study-materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes,
          selectedNoteId: selectedNoteId === 'all' ? undefined : selectedNoteId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.flashcards && data.flashcards.length > 0) {
          setFlashcards(data.flashcards);
          setCurrentCardIndex(0);
          setIsFlipped(false);
          setIsDeckCompleted(false);
        }
        if (data.quiz && data.quiz.length > 0) {
          setQuizQuestions(data.quiz);
          setQuizIndex(0);
          setSelectedOption(null);
          setQuizScore(0);
          setQuizFinished(false);
        }
      } else {
        setGenError('AI service is temporarily busy. Practicing with stored decks.');
      }
    } catch (e) {
      console.warn('Study materials generation error:', e);
      setGenError('Network connection interrupted. Default flashcards and quizzes are active.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Flashcard Actions
  const handleNextCard = (markMastered: boolean) => {
    const updated = [...flashcards];
    updated[currentCardIndex].mastered = markMastered;
    setFlashcards(updated);
    setIsFlipped(false);

    if (currentCardIndex + 1 < flashcards.length) {
      setCurrentCardIndex(currentCardIndex + 1);
    } else {
      setIsDeckCompleted(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  // Quiz Option Pick
  const handleOptionSelect = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    if (optionIdx === quizQuestions[quizIndex].correctIndex) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    if (quizIndex + 1 < quizQuestions.length) {
      setQuizIndex(quizIndex + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.5 }
      });
    }
  };

  const activeCard = flashcards[currentCardIndex];
  const activeQuiz = quizQuestions[quizIndex];

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="rounded-3xl bg-[#161618] border border-[#2A2A2C] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1FF00]/10 border border-[#D1FF00]/40 text-[#D1FF00] text-[10px] uppercase font-bold font-mono tracking-widest">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Active Recall & Spaced Repetition</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#EDEDED]">
            Study Hub & Flashcards
          </h1>
          <p className="text-xs sm:text-sm text-[#888888] max-w-xl leading-relaxed">
            Transform your second brain into high-yield flashcards, practice quizzes, and revision guides powered by AI.
          </p>
        </div>

        {/* Note selector & Generate Button */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5">
          <select
            value={selectedNoteId}
            onChange={(e) => setSelectedNoteId(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 rounded-xl bg-[#0A0A0B] border border-[#2A2A2C] text-xs font-mono text-[#EDEDED] focus:outline-none focus:border-[#D1FF00]"
          >
            <option value="all">All Stored Notes ({notes.length})</option>
            {notes.map((n) => (
              <option key={n.id} value={n.id}>{n.title.slice(0, 30)}...</option>
            ))}
          </select>

          <button
            onClick={handleGenerateStudyMaterials}
            disabled={isGenerating}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#D1FF00] hover:bg-[#bce600] text-black text-xs font-bold font-mono uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-[#D1FF00]/10 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Generating...' : 'Regenerate Deck'}</span>
          </button>
        </div>
      </div>

      {genError && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono flex items-center justify-between animate-in fade-in duration-150">
          <span>{genError}</span>
          <button onClick={() => setGenError(null)} className="text-amber-300 hover:text-white px-2">
            ✕
          </button>
        </div>
      )}

      {/* Mode Tabs */}
      <div className="flex items-center gap-2 border-b border-[#2A2A2C] pb-3">
        <button
          onClick={() => setTab('flashcards')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
            tab === 'flashcards'
              ? 'bg-[#D1FF00] text-black shadow-sm'
              : 'text-[#888888] hover:text-[#EDEDED] bg-[#161618]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Interactive Flashcards ({flashcards.length})</span>
        </button>

        <button
          onClick={() => setTab('quiz')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
            tab === 'quiz'
              ? 'bg-[#D1FF00] text-black shadow-sm'
              : 'text-[#888888] hover:text-[#EDEDED] bg-[#161618]'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Practice Quiz ({quizQuestions.length})</span>
        </button>

        <button
          onClick={() => setTab('revision')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
            tab === 'revision'
              ? 'bg-[#D1FF00] text-black shadow-sm'
              : 'text-[#888888] hover:text-[#EDEDED] bg-[#161618]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Quick Revision Sheets</span>
        </button>
      </div>

      {/* ---------------------------------------------------- */}
      {/* 1. FLASHCARD MODE */}
      {/* ---------------------------------------------------- */}
      {tab === 'flashcards' && (
        <div className="space-y-6">
          {!isDeckCompleted && activeCard ? (
            <div className="space-y-4">
              {/* Progress */}
              <div className="flex items-center justify-between text-xs font-mono text-[#888888]">
                <span>Card {currentCardIndex + 1} of {flashcards.length}</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#161618] border border-[#2A2A2C] uppercase font-bold text-[#D1FF00]">
                  {activeCard.topic} • {activeCard.difficulty}
                </span>
              </div>

              {/* 3D-feeling Flip Card */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="w-full min-h-[300px] p-8 rounded-3xl bg-[#161618] border border-[#2A2A2C] hover:border-[#D1FF00]/50 shadow-2xl cursor-pointer flex flex-col justify-between transition-all select-none group relative overflow-hidden"
              >
                <div className="flex items-center justify-between text-xs font-mono text-[#888888]">
                  <span className="uppercase font-bold tracking-widest">{isFlipped ? 'Answer Key' : 'Question Prompt'}</span>
                  <span className="text-[#D1FF00] flex items-center gap-1 group-hover:underline text-[11px]">
                    <RotateCw className="w-3 h-3" /> Click to flip
                  </span>
                </div>

                <div className="py-6 text-center space-y-3">
                  <h3 className="text-lg sm:text-2xl font-bold uppercase tracking-tight text-[#EDEDED] leading-relaxed max-w-2xl mx-auto">
                    {isFlipped ? activeCard.answer : activeCard.question}
                  </h3>
                  {isFlipped && (
                    <p className="text-xs text-[#888888] font-mono">
                      Domain: {activeCard.topic}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-center text-[11px] font-mono text-[#888888] uppercase tracking-wider">
                  <span>Click card to reveal answer</span>
                </div>
              </div>

              {/* Decision Buttons */}
              <div className="flex items-center justify-center gap-4 pt-2">
                <button
                  onClick={() => handleNextCard(false)}
                  className="px-6 py-3 rounded-2xl bg-[#161618] hover:bg-[#2A2A2C] text-[#EDEDED] border border-[#2A2A2C] hover:border-rose-500/50 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all"
                >
                  <XCircle className="w-4 h-4 text-rose-400" />
                  <span>Needs Review</span>
                </button>

                <button
                  onClick={() => handleNextCard(true)}
                  className="px-6 py-3 rounded-2xl bg-[#D1FF00] hover:bg-[#bce600] text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#D1FF00]/10 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4 text-black stroke-[3]" />
                  <span>Mastered Concept</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-[#161618] border border-[#2A2A2C] text-center space-y-4 shadow-xl">
              <Trophy className="w-16 h-16 mx-auto text-[#D1FF00]" />
              <h2 className="text-2xl font-bold uppercase tracking-tight text-[#EDEDED]">Deck Completed</h2>
              <p className="text-xs sm:text-sm text-[#888888] max-w-md mx-auto">
                You reviewed all {flashcards.length} flashcards in this session. Memory retention updated in your second brain.
              </p>
              <button
                onClick={() => {
                  setCurrentCardIndex(0);
                  setIsDeckCompleted(false);
                  setIsFlipped(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-[#D1FF00] text-black text-xs font-mono font-bold uppercase tracking-wider"
              >
                Restart Session
              </button>
            </div>
          )}
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 2. QUIZ MODE */}
      {/* ---------------------------------------------------- */}
      {tab === 'quiz' && (
        <div className="space-y-6">
          {!quizFinished && activeQuiz ? (
            <div className="p-6 sm:p-8 rounded-3xl bg-[#161618] border border-[#2A2A2C] space-y-6 shadow-xl">
              <div className="flex items-center justify-between text-xs font-mono text-[#888888]">
                <span>Question {quizIndex + 1} of {quizQuestions.length}</span>
                <span className="text-[#D1FF00] font-bold">Score: {quizScore} / {quizIndex + (selectedOption !== null ? 1 : 0)}</span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-[#EDEDED] leading-snug">
                {activeQuiz.question}
              </h3>

              {/* Options List */}
              <div className="space-y-3">
                {activeQuiz.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === activeQuiz.correctIndex;
                  const showCorrectness = selectedOption !== null;

                  return (
                    <button
                      key={idx}
                      onClick={() => handleOptionSelect(idx)}
                      disabled={selectedOption !== null}
                      className={`
                        w-full p-4 rounded-2xl text-left text-xs sm:text-sm font-semibold border transition-all flex items-center justify-between
                        ${showCorrectness
                          ? isCorrect 
                            ? 'bg-emerald-950/40 border-emerald-500 text-emerald-200' 
                            : isSelected ? 'bg-rose-950/40 border-rose-500 text-rose-200' : 'bg-[#0A0A0B] border-[#2A2A2C] text-[#888888] opacity-50'
                          : 'bg-[#0A0A0B] hover:bg-[#121214] border-[#2A2A2C] text-[#EDEDED] hover:border-[#D1FF00]/40'}
                      `}
                    >
                      <span>{opt}</span>
                      {showCorrectness && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {showCorrectness && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Explanation breakdown */}
              {selectedOption !== null && (
                <div className="p-4 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] text-xs text-[#EDEDED] space-y-2 animate-in fade-in">
                  <div className="font-bold flex items-center gap-1.5 text-[#D1FF00] font-mono uppercase">
                    <BrainCircuit className="w-4 h-4" />
                    <span>Conceptual Explanation</span>
                  </div>
                  <p className="leading-relaxed text-[#888888]">{activeQuiz.explanation}</p>
                </div>
              )}

              {/* Next Question button */}
              {selectedOption !== null && (
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleNextQuizQuestion}
                    className="px-6 py-2.5 rounded-xl bg-[#D1FF00] hover:bg-[#bce600] text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2"
                  >
                    <span>{quizIndex + 1 < quizQuestions.length ? 'Next Question' : 'Finish Quiz'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-[#161618] border border-[#2A2A2C] text-center space-y-4 shadow-xl">
              <Trophy className="w-16 h-16 mx-auto text-[#D1FF00]" />
              <h2 className="text-2xl font-bold uppercase tracking-tight text-[#EDEDED]">Quiz Completed</h2>
              <p className="text-sm text-[#888888]">
                You scored <span className="text-[#D1FF00] font-bold">{quizScore} / {quizQuestions.length}</span> (
                {Math.round((quizScore / quizQuestions.length) * 100)}%).
              </p>
              <button
                onClick={() => {
                  setQuizIndex(0);
                  setSelectedOption(null);
                  setQuizScore(0);
                  setQuizFinished(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-[#D1FF00] text-black text-xs font-mono font-bold uppercase tracking-wider"
              >
                Retry Quiz
              </button>
            </div>
          )}
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 3. REVISION SHEETS */}
      {/* ---------------------------------------------------- */}
      {tab === 'revision' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notes.map((n) => (
            <div key={n.id} className="p-6 rounded-3xl bg-[#161618] border border-[#2A2A2C] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] px-2 py-0.5 rounded-full font-mono uppercase bg-[#2A2A2C] text-[#EDEDED] font-bold">
                  {n.category}
                </span>
                <button
                  onClick={() => {
                    onSelectNote(n.id);
                    onNavigate('notes');
                  }}
                  className="text-xs text-[#D1FF00] hover:underline flex items-center gap-1 font-mono uppercase"
                >
                  <span>Open Full Note</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <h3 className="text-sm font-bold uppercase tracking-tight text-[#EDEDED]">{n.title}</h3>
              <p className="text-xs text-[#888888] leading-relaxed">
                {n.analysis?.executiveSummary || n.content.slice(0, 150)}
              </p>

              {n.analysis?.keyInsights && (
                <div className="pt-2 space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#888888] font-bold">
                    Core Insights
                  </span>
                  <ul className="text-xs text-[#888888] space-y-1">
                    {n.analysis.keyInsights.slice(0, 3).map((ins, i) => (
                      <li key={i}>• {ins}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
