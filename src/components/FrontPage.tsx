import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Sun,
  Moon,
  Network,
  FileText,
} from 'lucide-react';
import { Logo } from './Logo';

const HERO_IMAGE = '/src/assets/images/hero_front_page_1795934189325.jpg';
const WRITING_IMAGE = '/src/assets/images/editorial_writing_desk_1795934190548.jpg';
const GRAPH_IMAGE = '/src/assets/images/editorial_knowledge_graph_1795934188329.jpg';

interface FrontPageProps {
  noteCount: number;
  wordsCaptured: number;
  userName: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onEnterWorkspace: (targetView?: string) => void;
  onCreateNewNote: () => void;
  onOpenAuth: () => void;
}

export const FrontPage: React.FC<FrontPageProps> = ({
  noteCount,
  wordsCaptured,
  userName,
  theme,
  onToggleTheme,
  onEnterWorkspace,
  onCreateNewNote,
  onOpenAuth,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [writingImgFailed, setWritingImgFailed] = useState(false);
  const [graphImgFailed, setGraphImgFailed] = useState(false);

  const workflowItems = [
    {
      index: '01',
      title: 'Ask Your Notes',
      summary: 'Query your entire archive with grounded answers and direct citations back to your source passages.',
      action: 'Open Ask AI',
      view: 'ask-ai',
    },
    {
      index: '02',
      title: 'Active Recall & Study',
      summary: 'Convert dense technical notes into interactive flashcards and spaced-repetition quizzes in one click.',
      action: 'Open Study Hub',
      view: 'study',
    },
    {
      index: '03',
      title: 'Voice & Meeting Capture',
      summary: 'Dictate live thoughts or process meeting transcripts into structured summaries and follow-up tasks.',
      action: 'Open Voice Studio',
      view: 'voice-studio',
    },
    {
      index: '04',
      title: 'Daily Knowledge Brief',
      summary: 'Review yesterday’s insights, queued long-form reading, and extracted action items each morning.',
      action: 'Open Daily Brief',
      view: 'daily-brief',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#080D1A] text-slate-900 dark:text-[#F8FAFC] flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-[#253352] bg-[#F8FAFC]/90 dark:bg-[#080D1A]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Logo showText size="md" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-[#94A3B8]">
            <a
              href="#capabilities"
              className="hover:text-slate-950 dark:hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="hover:text-slate-950 dark:hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <button
              type="button"
              onClick={() => onEnterWorkspace('graph')}
              className="hover:text-slate-950 dark:hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Knowledge Graph
            </button>
            <button
              type="button"
              onClick={onOpenAuth}
              className="hover:text-slate-950 dark:hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onEnterWorkspace('home')}
              className="px-4 py-2 rounded-lg bg-[#D97706] dark:bg-[#F59E0B] hover:bg-[#B45309] dark:hover:bg-[#D97706] text-white dark:text-[#0B1120] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Editorial Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 sm:px-8 pt-14 sm:pt-20 pb-16 sm:pb-24 space-y-12">
          <div className="max-w-3xl space-y-6">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              <span className="text-[#D97706] dark:text-[#F59E0B] font-semibold">Personal Knowledge Studio</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{noteCount} active notes</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{wordsCaptured.toLocaleString()} words indexed</span>
            </div>

            <h1
              className="font-display font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC] leading-[1.06]"
              style={{
                fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)',
                textWrap: 'balance',
              }}
            >
              Think clearly. Connect every idea you write.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-[#94A3B8] max-w-2xl leading-relaxed">
              A calm, fast workspace for long-form notes, voice transcripts, and active recall. Organize thoughts with drag-and-drop folders, uncover hidden links across your archive, and keep every insight searchable.
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <button
                type="button"
                onClick={() => onEnterWorkspace('home')}
                className="px-6 py-3 rounded-xl bg-[#D97706] dark:bg-[#F59E0B] hover:bg-[#B45309] dark:hover:bg-[#D97706] text-white dark:text-[#0B1120] text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Enter Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onCreateNewNote}
                className="text-sm font-semibold text-slate-700 dark:text-[#F8FAFC] hover:text-[#D97706] dark:hover:text-[#FBBF24] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>Start a blank note</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Dominant 16:9 Front Page Hero Image */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-[#253352] bg-[#0B1120] aspect-[16/9]">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE}
                alt="Minimalist architectural study desk in deep midnight slate with warm brass desk lamp illuminating an open notebook and glowing knowledge constellation display"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#0B1120] via-[#131C31] to-[#1E293B] flex flex-col items-center justify-center p-12 text-center gap-3">
                <BookOpen className="w-10 h-10 text-[#F59E0B]" />
                <p className="font-display text-xl font-semibold text-[#F8FAFC]">Smart Notes AI Studio</p>
              </div>
            )}

            {/* Measured Bottom Contrast Scrim */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080D1A]/90 via-[#080D1A]/45 to-transparent p-6 sm:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <p className="text-xs font-medium text-[#FBBF24]">
                  Signed in as {userName}
                </p>
                <p className="font-display text-lg sm:text-2xl font-semibold text-[#F8FAFC] leading-snug">
                  Your library, knowledge graph, and study deck in one unified studio.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterWorkspace('notes')}
                className="text-sm font-semibold text-[#F8FAFC] hover:text-[#FBBF24] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Go to My Notes</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Full-Width Key Proof Strip Below Hero */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-4 border-t border-slate-200 dark:border-[#253352]">
            <div className="space-y-1">
              <div className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-slate-950 dark:text-[#F8FAFC]">
                {noteCount}
              </div>
              <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
                Persistent notes synced locally and to server
              </p>
            </div>
            <div className="space-y-1">
              <div className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-slate-950 dark:text-[#F8FAFC]">
                {wordsCaptured.toLocaleString()}
              </div>
              <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
                Words indexed for grounded search
              </p>
            </div>
            <div className="space-y-1">
              <div className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#D97706] dark:text-[#F59E0B]">
                7
              </div>
              <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
                Drag-and-drop folders plus unlimited tags
              </p>
            </div>
            <div className="space-y-1">
              <div className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-slate-950 dark:text-[#F8FAFC]">
                100%
              </div>
              <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
                Markdown exportable with full ownership
              </p>
            </div>
          </div>
        </section>

        {/* Capabilities Showcase — Asymmetric Editorial Split */}
        <section
          id="capabilities"
          className="border-t border-slate-200 dark:border-[#253352] bg-white dark:bg-[#0B1120] py-20 sm:py-28"
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 space-y-20">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
                Core Studio Architecture
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]"
                style={{ textWrap: 'balance' }}
              >
                Built for focused writing and clear synthesis.
              </h2>
            </div>

            {/* Split 1: Long-Form Writing & Organization */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6 py-2">
                <div className="space-y-4">
                  <p className="font-mono text-xs text-slate-500 dark:text-[#94A3B8]">
                    01. Long-Form Editor
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">
                    Write in Markdown with instant structure.
                  </h3>
                  <p className="text-base text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                    Draft in Write, Split, or Preview mode with live scroll-progress tracking in the editor header, voice dictation, image OCR, and drag-and-drop categorization right inside the sidebar.
                  </p>
                  <ul className="space-y-2.5 pt-2 text-sm text-slate-700 dark:text-[#CBD5E1]">
                    <li className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-[#D97706] dark:text-[#F59E0B]">—</span>
                      <span>Drag notes onto folders or tags with one-click undo</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-[#D97706] dark:text-[#F59E0B]">—</span>
                      <span>Live reading progress bar and remaining read time</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-[#D97706] dark:text-[#F59E0B]">—</span>
                      <span>Clean Markdown (.md) export with YAML frontmatter</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('notes')}
                    className="text-sm font-semibold text-[#D97706] dark:text-[#F59E0B] hover:text-[#B45309] dark:hover:text-[#FBBF24] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Open Notes Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-slate-200 dark:border-[#253352] bg-[#131C31] min-h-[280px]">
                {!writingImgFailed ? (
                  <img
                    src={WRITING_IMAGE}
                    alt="Quiet slate study desk with open linen notebook, brass fountain pen, and warm golden side sunlight"
                    referrerPolicy="no-referrer"
                    onError={() => setWritingImgFailed(true)}
                    className="w-full h-full object-cover aspect-[4/3] lg:aspect-auto"
                  />
                ) : (
                  <div className="w-full h-full min-h-[300px] bg-gradient-to-br from-[#131C31] to-[#1E293B] flex flex-col items-center justify-center gap-3 p-8">
                    <FileText className="w-8 h-8 text-[#F59E0B]" />
                    <span className="text-sm text-[#94A3B8]">Long-Form Markdown Studio</span>
                  </div>
                )}
              </div>
            </div>

            {/* Split 2: Knowledge Constellation (Reversed Order on Desktop) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pt-8 border-t border-slate-200 dark:border-[#253352]">
              <div className="lg:col-span-7 order-2 lg:order-1 rounded-2xl overflow-hidden border border-slate-200 dark:border-[#253352] bg-[#131C31] min-h-[280px]">
                {!graphImgFailed ? (
                  <img
                    src={GRAPH_IMAGE}
                    alt="Minimalist golden knowledge graph constellation floating over deep midnight slate backdrop"
                    referrerPolicy="no-referrer"
                    onError={() => setGraphImgFailed(true)}
                    className="w-full h-full object-cover aspect-[4/3] lg:aspect-auto"
                  />
                ) : (
                  <div className="w-full h-full min-h-[300px] bg-gradient-to-br from-[#0B1120] to-[#131C31] flex flex-col items-center justify-center gap-3 p-8">
                    <Network className="w-8 h-8 text-[#F59E0B]" />
                    <span className="text-sm text-[#94A3B8]">Interactive Knowledge Constellation</span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col justify-between space-y-6 py-2">
                <div className="space-y-4">
                  <p className="font-mono text-xs text-slate-500 dark:text-[#94A3B8]">
                    02. Knowledge Constellation
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">
                    See how every concept links together.
                  </h3>
                  <p className="text-base text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                    Every note automatically surfaces shared topics, entities, and cross-project relationships. Navigate your archive visually and discover missing conceptual gaps before they slow you down.
                  </p>
                  <ul className="space-y-2.5 pt-2 text-sm text-slate-700 dark:text-[#CBD5E1]">
                    <li className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-[#D97706] dark:text-[#F59E0B]">—</span>
                      <span>Interactive force-directed graph over your live notes</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-[#D97706] dark:text-[#F59E0B]">—</span>
                      <span>Idea Fusion engine suggesting unexpected combinations</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-[#D97706] dark:text-[#F59E0B]">—</span>
                      <span>Duplicate detection and automatic memory consolidation</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('graph')}
                    className="text-sm font-semibold text-[#D97706] dark:text-[#F59E0B] hover:text-[#B45309] dark:hover:text-[#FBBF24] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Explore Knowledge Graph</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow Section — Clean Hairline Grid */}
        <section
          id="workflow"
          className="border-t border-slate-200 dark:border-[#253352] bg-[#F8FAFC] dark:bg-[#080D1A] py-20 sm:py-24"
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="max-w-xl space-y-2">
                <p className="text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
                  End-to-End Workflow
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">
                  From raw capture to active recall.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onEnterWorkspace('home')}
                className="text-sm font-semibold text-slate-700 dark:text-[#F8FAFC] hover:text-[#D97706] dark:hover:text-[#FBBF24] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>View Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-[#253352] border border-slate-200 dark:border-[#253352] rounded-2xl overflow-hidden">
              {workflowItems.map((item) => (
                <div
                  key={item.index}
                  className="bg-white dark:bg-[#131C31] p-6 sm:p-7 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3">
                    <span className="font-mono text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
                      {item.index}.
                    </span>
                    <h3 className="font-display text-lg font-bold text-slate-950 dark:text-[#F8FAFC]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEnterWorkspace(item.view)}
                    className="text-xs font-semibold text-slate-800 dark:text-[#F8FAFC] hover:text-[#D97706] dark:hover:text-[#FBBF24] transition-colors inline-flex items-center gap-1.5 w-fit cursor-pointer"
                  >
                    <span>{item.action}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Conversion Band */}
        <section className="border-t border-slate-200 dark:border-[#253352] bg-white dark:bg-[#0B1120] py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">
                Ready to step into your workspace?
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-[#94A3B8]">
                Your notes, tasks, and knowledge graph are synced and ready to continue where you left off.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onEnterWorkspace('home')}
                className="px-6 py-3 rounded-xl bg-[#D97706] dark:bg-[#F59E0B] hover:bg-[#B45309] dark:hover:bg-[#D97706] text-white dark:text-[#0B1120] text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Open Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-5 py-3 rounded-xl border border-slate-300 dark:border-[#253352] hover:border-[#D97706] dark:hover:border-[#F59E0B] text-slate-800 dark:text-[#F8FAFC] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                Account & Sign In
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-[#253352] bg-[#F8FAFC] dark:bg-[#080D1A]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-[#94A3B8]">
          <div className="flex items-center gap-4">
            <Logo showText size="sm" />
            <span aria-hidden="true">·</span>
            <span>Private Knowledge Studio</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onEnterWorkspace('notes')}
              className="hover:text-slate-900 dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              Notes
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('graph')}
              className="hover:text-slate-900 dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              Graph
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('study')}
              className="hover:text-slate-900 dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              Study
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-[#F8FAFC] hover:text-[#D97706] dark:hover:text-[#FBBF24] transition-colors cursor-pointer"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[#F59E0B]" /> : <Moon className="w-3.5 h-3.5 text-[#D97706]" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default FrontPage;
