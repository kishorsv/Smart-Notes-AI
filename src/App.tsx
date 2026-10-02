import React, { useState, useEffect } from 'react';
import { 
  INITIAL_NOTES, 
  INITIAL_TASKS, 
  INITIAL_DAILY_BRIEF, 
  INITIAL_USER, 
  INITIAL_IDEA_FUSIONS, 
  INITIAL_KNOWLEDGE_GAPS 
} from './data/mockData';
import { Note, SmartTask, DailyBrief, UserProfile, NoteCategory, NoteTemplate } from './types';
import { TemplatesModal } from './components/TemplatesModal';
import { processTemplatePlaceholders } from './data/templatesData';

// Components
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { HomeDashboard } from './components/HomeDashboard';
import { NotesWorkspace } from './components/NotesWorkspace';
import { AskNotesView } from './components/AskNotesView';
import { KnowledgeGraphView } from './components/KnowledgeGraphView';
import { StudyHubView } from './components/StudyHubView';
import { TasksView } from './components/TasksView';
import { DailyBriefView } from './components/DailyBriefView';
import { MemoryEngineView } from './components/MemoryEngineView';
import { IdeaFusionAndGapsView } from './components/IdeaFusionAndGapsView';
import { VoiceMeetingStudio } from './components/VoiceMeetingStudio';
import { CommandPalette } from './components/CommandPalette';
import { FocusModeModal } from './components/FocusModeModal';
import { SettingsModal } from './components/SettingsModal';
import { LandingPageModal } from './components/LandingPageModal';

export function App() {
  // 1. Core State
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('smart_notes_data');
    return saved ? JSON.parse(saved) : INITIAL_NOTES;
  });

  const [tasks, setTasks] = useState<SmartTask[]>(() => {
    const saved = localStorage.getItem('smart_tasks_data');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('smart_user_profile');
    return saved ? JSON.parse(saved) : INITIAL_USER;
  });

  const [dailyBrief] = useState<DailyBrief>(INITIAL_DAILY_BRIEF);
  const [ideaFusions] = useState(INITIAL_IDEA_FUSIONS);
  const [knowledgeGaps] = useState(INITIAL_KNOWLEDGE_GAPS);

  // 2. Navigation & Selection State
  const [currentView, setCurrentView] = useState<string>('home');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(INITIAL_NOTES[0]?.id || null);
  const [selectedCategory, setSelectedCategory] = useState<NoteCategory | 'All'>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [askAIQuery, setAskAIQuery] = useState<string>('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // 3. Modals & Audio State
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [focusModeNote, setFocusModeNote] = useState<Note | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLandingOpen, setIsLandingOpen] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('smart_notes_data', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('smart_tasks_data', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('smart_user_profile', JSON.stringify(user));
  }, [user]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleCreateNewNote();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [notes]);

  // Handlers
  const handleCreateNewNote = () => {
    const newNote: Note = {
      id: 'note-' + Date.now(),
      title: 'Untitled Thought',
      content: '# Untitled Thought\n\nStart typing or capture knowledge...',
      category: selectedCategory === 'All' ? 'General' : selectedCategory,
      tags: selectedTag ? [selectedTag] : ['draft'],
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      analysis: {
        executiveSummary: 'New empty note ready for knowledge synthesis.',
        keyInsights: [],
        readingTimeMinutes: 1,
        smartTags: ['draft'],
      }
    };
    setNotes((prev) => [newNote, ...prev]);
    setSelectedNoteId(newNote.id);
    setCurrentView('notes');
  };

  const handleSelectTemplate = (template: NoteTemplate, mode: 'create-new' | 'apply-current' = 'create-new') => {
    const processed = processTemplatePlaceholders(template.content, template.defaultTitle);

    if (mode === 'apply-current' && selectedNoteId) {
      const active = notes.find((n) => n.id === selectedNoteId);
      if (active) {
        handleSaveNote({
          id: active.id,
          title: active.title.startsWith('Untitled') || !active.title ? processed.title : active.title,
          content: processed.content,
          category: template.category,
          tags: Array.from(new Set([...(active.tags || []), ...template.tags])),
        });
        setCurrentView('notes');
        return;
      }
    }

    const newNote: Note = {
      id: 'note-' + Date.now(),
      title: processed.title,
      content: processed.content,
      category: template.category,
      tags: template.tags,
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      analysis: {
        executiveSummary: `Structured from ${template.name} blueprint ready for knowledge synthesis.`,
        keyInsights: [template.description],
        readingTimeMinutes: Math.max(1, Math.ceil(processed.content.split(/\s+/).filter(Boolean).length / 200)),
        smartTags: template.tags,
      }
    };

    setNotes((prev) => [newNote, ...prev]);
    setSelectedNoteId(newNote.id);
    setCurrentView('notes');
  };

  const handleSaveNote = (updatedFields: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === updatedFields.id
          ? { ...n, ...updatedFields, updatedAt: new Date().toISOString() }
          : n
      )
    );
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (selectedNoteId === id) {
      const remaining = notes.filter((n) => n.id !== id);
      setSelectedNoteId(remaining[0]?.id || null);
    }
  };

  const handleQuickCapture = async (content: string) => {
    const newNote: Note = {
      id: 'note-' + Date.now(),
      title: content.slice(0, 40) + '...',
      content: `# Quick Capture\n\n${content}`,
      category: 'General',
      tags: ['quick-capture'],
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      analysis: {
        executiveSummary: content.slice(0, 90),
        keyInsights: [content],
        readingTimeMinutes: 1,
        smartTags: ['quick-capture'],
      }
    };

    setNotes((prev) => [newNote, ...prev]);
    setSelectedNoteId(newNote.id);

    // Increment words captured
    const wordCount = content.split(/\s+/).filter(Boolean).length;
    setUser((prev) => ({
      ...prev,
      wordsCaptured: prev.wordsCaptured + wordCount,
      totalNotes: (prev.totalNotes || notes.length) + 1,
    }));

    // Trigger AI analysis asynchronously
    try {
      const res = await fetch('/api/ai/analyze-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newNote.title, content }),
      });
      if (res.ok) {
        const analysis = await res.json();
        handleSaveNote({ id: newNote.id, analysis });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleAddTask = (taskData: Omit<SmartTask, 'id' | 'createdAt'>) => {
    const newTask: SmartTask = {
      ...taskData,
      id: 'task-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handlePlayDailyBriefAudio = () => {
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    window.speechSynthesis.cancel();
    const goals = dailyBrief.todayGoals || dailyBrief.focusAreas || [];
    const briefText = `Good day ${user.name}. Here is your daily knowledge brief. You recently mastered: ${dailyBrief.learnedYesterday.join('. ')}. Recommended for spaced repetition today: ${dailyBrief.revisitSuggestions.map(s => s.title).join(', ')}. Key focus for today: ${goals.join('. ')}. Have a productive day!`;
    const utterance = new SpeechSynthesisUtterance(briefText);
    utterance.rate = 1.05;
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);
    window.speechSynthesis.speak(utterance);
    setIsPlayingAudio(true);
  };

  // Compute categories & tags for sidebar
  const categoriesList: NoteCategory[] = ['Work', 'Study', 'Ideas', 'Projects', 'Research', 'Personal', 'General'];
  const computedCategories = categoriesList.map((c) => ({
    name: c,
    count: notes.filter((n) => n.category === c).length,
  }));

  const allTagsMap = new Map<string, number>();
  notes.forEach((n) => {
    n.tags?.forEach((t) => {
      const clean = t.replace(/^#/, '');
      allTagsMap.set(clean, (allTagsMap.get(clean) || 0) + 1);
    });
  });
  const computedTags = Array.from(allTagsMap.entries()).map(([name, count]) => ({ name, count }));

  return (
    <div className="min-h-screen bg-[#050608] text-white flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* 1. Main Navbar */}
      <Navbar
        user={user}
        currentView={currentView}
        onNavigate={(v) => setCurrentView(v)}
        onOpenCommand={() => setIsCommandPaletteOpen(true)}
        onNewNote={handleCreateNewNote}
        onOpenTemplates={() => setIsTemplatesModalOpen(true)}
        onOpenVoiceStudio={() => setCurrentView('voice-studio')}
        onOpenFocusMode={() => {
          const target = notes.find((n) => n.id === selectedNoteId) || notes[0];
          if (target) setFocusModeNote(target);
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onToggleLanding={() => setIsLandingOpen(true)}
      />

      {/* 2. Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar
          currentView={currentView}
          onNavigate={(view) => setCurrentView(view)}
          noteCount={notes.length}
          taskCount={tasks.filter((t) => !t.completed).length}
          streakDays={user.streakDays}
          activityScore={user.knowledgeActivityScore}
          categories={computedCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            if (currentView !== 'notes') setCurrentView('notes');
          }}
          tags={computedTags}
          selectedTag={selectedTag}
          onSelectTag={(tag) => {
            setSelectedTag(tag);
            if (currentView !== 'notes') setCurrentView('notes');
          }}
          isOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onOpenTemplates={() => setIsTemplatesModalOpen(true)}
        />

        {/* Dynamic View Canvas */}
        <main className="flex-1 overflow-y-auto min-w-0 bg-[#050608]">
          {currentView === 'home' && (
            <HomeDashboard
              user={user}
              notes={notes}
              tasks={tasks}
              dailyBrief={dailyBrief}
              ideaFusions={ideaFusions}
              knowledgeGaps={knowledgeGaps}
              onNavigate={(v) => setCurrentView(v)}
              onSelectNote={(id) => {
                setSelectedNoteId(id);
                setCurrentView('notes');
              }}
              onQuickCapture={handleQuickCapture}
              onToggleTask={handleToggleTask}
              onPlayBriefAudio={handlePlayDailyBriefAudio}
              isPlayingAudio={isPlayingAudio}
              onOpenTemplates={() => setIsTemplatesModalOpen(true)}
              onSelectTemplate={handleSelectTemplate}
              onSaveNote={handleSaveNote}
            />
          )}

          {currentView === 'notes' && (
            <NotesWorkspace
              notes={notes}
              selectedNoteId={selectedNoteId}
              onSelectNote={(id) => setSelectedNoteId(id)}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onNewNote={handleCreateNewNote}
              onOpenTemplates={() => setIsTemplatesModalOpen(true)}
              onSelectTemplate={handleSelectTemplate}
              onAddTask={handleAddTask}
              onOpenFocusMode={(note) => setFocusModeNote(note)}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              selectedTag={selectedTag}
              onSelectTag={setSelectedTag}
            />
          )}

          {currentView === 'ask-ai' && (
            <AskNotesView
              notes={notes}
              onSelectNote={(id) => {
                setSelectedNoteId(id);
                setCurrentView('notes');
              }}
              onNavigate={(v) => setCurrentView(v)}
              initialQuery={askAIQuery}
            />
          )}

          {currentView === 'graph' && (
            <KnowledgeGraphView
              notes={notes}
              onSelectNote={(id) => {
                setSelectedNoteId(id);
                setCurrentView('notes');
              }}
              onNavigate={(v) => setCurrentView(v)}
            />
          )}

          {currentView === 'study' && (
            <StudyHubView
              notes={notes}
              onSelectNote={(id) => {
                setSelectedNoteId(id);
                setCurrentView('notes');
              }}
              onNavigate={(v) => setCurrentView(v)}
            />
          )}

          {currentView === 'tasks' && (
            <TasksView
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onAddTask={handleAddTask}
              onSelectNote={(id) => {
                setSelectedNoteId(id);
                setCurrentView('notes');
              }}
              onNavigate={(v) => setCurrentView(v)}
            />
          )}

          {currentView === 'daily-brief' && (
            <DailyBriefView
              dailyBrief={dailyBrief}
              notes={notes}
              onSelectNote={(id) => {
                setSelectedNoteId(id);
                setCurrentView('notes');
              }}
              onNavigate={(v) => setCurrentView(v)}
              onPlayAudio={handlePlayDailyBriefAudio}
              isPlayingAudio={isPlayingAudio}
            />
          )}

          {currentView === 'memory' && (
            <MemoryEngineView
              notes={notes}
              onSelectNote={(id) => {
                setSelectedNoteId(id);
                setCurrentView('notes');
              }}
              onNavigate={(v) => setCurrentView(v)}
            />
          )}

          {currentView === 'fusion-gaps' && (
            <IdeaFusionAndGapsView
              ideaFusions={ideaFusions}
              knowledgeGaps={knowledgeGaps}
              notes={notes}
              onSelectNote={(id) => {
                setSelectedNoteId(id);
                setCurrentView('notes');
              }}
              onNavigate={(v) => setCurrentView(v)}
            />
          )}

          {currentView === 'voice-studio' && (
            <VoiceMeetingStudio
              onSaveAsNote={(n) => {
                const newN: Note = {
                  id: 'note-' + Date.now(),
                  title: n.title || 'Voice Note',
                  content: n.content || '',
                  category: n.category || 'General',
                  tags: n.tags || ['voice'],
                  isFavorite: false,
                  isPinned: false,
                  isArchived: false,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                };
                setNotes((prev) => [newN, ...prev]);
                setSelectedNoteId(newN.id);
              }}
              onNavigate={(v) => setCurrentView(v)}
            />
          )}
        </main>
      </div>

      {/* 3. Global Modals */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        notes={notes}
        onSelectNote={(id) => {
          setSelectedNoteId(id);
          setCurrentView('notes');
        }}
        onNewNote={handleCreateNewNote}
        onOpenTemplates={() => setIsTemplatesModalOpen(true)}
        onSelectTemplate={handleSelectTemplate}
        onNavigate={(v) => setCurrentView(v)}
        onAskAIQuery={(q) => {
          setAskAIQuery(q);
          setCurrentView('ask-ai');
        }}
      />

      <TemplatesModal
        isOpen={isTemplatesModalOpen}
        onClose={() => setIsTemplatesModalOpen(false)}
        onSelectTemplate={handleSelectTemplate}
        hasActiveNote={Boolean(selectedNoteId)}
      />

      {focusModeNote && (
        <FocusModeModal
          note={focusModeNote}
          onClose={() => setFocusModeNote(null)}
          onSaveContent={(id, t, c) => handleSaveNote({ id, title: t, content: c })}
        />
      )}

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        user={user}
        notes={notes}
        onUpdateUser={(up) => setUser((prev) => ({ ...prev, ...up }))}
      />

      <LandingPageModal
        isOpen={isLandingOpen}
        onClose={() => setIsLandingOpen(false)}
        onEnterApp={() => setCurrentView('home')}
      />
    </div>
  );
}
export default App;
