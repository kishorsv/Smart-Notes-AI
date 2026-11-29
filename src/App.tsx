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
import { api } from './services/api';
import { realtime, RealtimeStatus } from './services/realtime';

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
import { ProfileView } from './components/ProfileView';
import { AuthModal } from './components/AuthModal';
import { SystemStatusModal } from './components/SystemStatusModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FrontPage } from './components/FrontPage';

export function App() {
  // Theme management (Dark / Light)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('smart_theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });

  useEffect(() => {
    localStorage.setItem('smart_theme', theme);
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
      root.setAttribute('data-theme', 'light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Online / Offline state
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);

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
  const [currentView, setCurrentView] = useState<string>('front');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(INITIAL_NOTES[0]?.id || null);
  const [selectedCategory, setSelectedCategory] = useState<NoteCategory | 'All'>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [askAIQuery, setAskAIQuery] = useState<string>('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Drag-and-drop categorization state
  const [draggingNoteId, setDraggingNoteId] = useState<string | null>(null);
  const [dropFeedback, setDropFeedback] = useState<{
    message: string;
    undoPayload?: { noteId: string; prevCategory?: NoteCategory; prevTags?: string[] };
  } | null>(null);

  // 3. Modals, Realtime & Audio State
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>('connected');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [focusModeNote, setFocusModeNote] = useState<Note | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLandingOpen, setIsLandingOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSystemStatusOpen, setIsSystemStatusOpen] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // 4. Connect to Real-Time SSE Stream & Fetch Real Database
  useEffect(() => {
    let isMounted = true;
    const currentUserId = user.user_id || 'user_kishor_01';
    realtime.init(currentUserId);

    const unsubscribeStatus = realtime.onStatusChange((status) => {
      if (isMounted) setRealtimeStatus(status);
    });

    const unsubscribeEvents = realtime.onEvent((event) => {
      if (!isMounted) return;

      if (event.type === 'note:created') {
        setNotes((prev) => {
          if (prev.some((n) => n.id === event.data.id)) return prev;
          return [event.data, ...prev];
        });
      } else if (event.type === 'note:updated') {
        setNotes((prev) =>
          prev.map((n) => (n.id === event.data.id ? { ...n, ...event.data } : n))
        );
      } else if (event.type === 'note:deleted') {
        setNotes((prev) => prev.filter((n) => n.id !== event.data.id));
      } else if (event.type === 'task:created') {
        setTasks((prev) => {
          if (prev.some((t) => t.id === event.data.id)) return prev;
          return [event.data, ...prev];
        });
      } else if (event.type === 'task:updated') {
        setTasks((prev) =>
          prev.map((t) => (t.id === event.data.id ? { ...t, ...event.data } : t))
        );
      } else if (event.type === 'task:deleted') {
        setTasks((prev) => prev.filter((t) => t.id !== event.data.id));
      } else if (event.type === 'profile:updated') {
        setUser((prev) => ({ ...prev, ...event.data }));
      }
    });

    // Initial database synchronization
    const syncDatabase = async () => {
      try {
        const [fetchedNotes, fetchedTasks, fetchedProfile] = await Promise.allSettled([
          api.getNotes(),
          api.getTasks(),
          api.getProfile(),
        ]);

        if (isMounted) {
          if (fetchedNotes.status === 'fulfilled' && Array.isArray(fetchedNotes.value) && fetchedNotes.value.length > 0) {
            setNotes(fetchedNotes.value);
            if (!selectedNoteId) {
              setSelectedNoteId(fetchedNotes.value[0].id);
            }
          }
          if (fetchedTasks.status === 'fulfilled' && Array.isArray(fetchedTasks.value) && fetchedTasks.value.length > 0) {
            setTasks(fetchedTasks.value);
          }
          if (fetchedProfile.status === 'fulfilled' && fetchedProfile.value) {
            setUser((prev) => ({ ...prev, ...fetchedProfile.value }));
          }
        }
      } catch (err) {
        console.warn('Initial database sync error, falling back to cache:', err);
      }
    };

    syncDatabase();

    const handleOnline = () => {
      setIsOnline(true);
      realtime.reconnect();
      api.getNotes().then((fetched) => {
        if (Array.isArray(fetched) && fetched.length > 0) setNotes(fetched);
      }).catch(() => {});
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const unsubscribeSession = api.onSessionExpired(() => {
      setIsAuthModalOpen(true);
    });

    return () => {
      isMounted = false;
      unsubscribeStatus();
      unsubscribeEvents();
      realtime.close();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribeSession();
    };
  }, []);

  // Save local cache for offline resilience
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

  // Handlers connected to real database
  const handleCreateNewNote = async () => {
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

    try {
      await api.createNote(newNote);
    } catch (e) {
      console.warn('Note created locally, database sync error:', e);
    }
  };

  const handleSelectTemplate = async (template: NoteTemplate, mode: 'create-new' | 'apply-current' = 'create-new') => {
    const processed = processTemplatePlaceholders(template.content, template.defaultTitle);

    if (mode === 'apply-current' && selectedNoteId) {
      const active = notes.find((n) => n.id === selectedNoteId);
      if (active) {
        const updates = {
          id: active.id,
          title: active.title.startsWith('Untitled') || !active.title ? processed.title : active.title,
          content: processed.content,
          category: template.category,
          tags: Array.from(new Set([...(active.tags || []), ...template.tags])),
        };
        handleSaveNote(updates);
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

    try {
      await api.createNote(newNote);
    } catch (e) {
      console.warn('Template note created locally, database sync error:', e);
    }
  };

  const handleSaveNote = async (updatedFields: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === updatedFields.id
          ? { ...n, ...updatedFields, updatedAt: new Date().toISOString() }
          : n
      )
    );

    if (updatedFields.id) {
      try {
        await api.updateNote(updatedFields.id, updatedFields);
      } catch (e) {
        console.warn('Note updated locally, database sync error:', e);
      }
    }
  };

  // Drag-and-drop categorization handlers
  const showDropFeedback = (
    message: string,
    undoPayload?: { noteId: string; prevCategory?: NoteCategory; prevTags?: string[] }
  ) => {
    setDropFeedback({ message, undoPayload });
  };

  useEffect(() => {
    if (!dropFeedback) return;
    const timer = setTimeout(() => setDropFeedback(null), 4500);
    return () => clearTimeout(timer);
  }, [dropFeedback]);

  const handleDropNoteToCategory = (noteId: string, targetCategory: NoteCategory) => {
    const targetNote = notes.find((n) => n.id === noteId);
    setDraggingNoteId(null);
    if (!targetNote) return;

    if (targetNote.category === targetCategory) {
      showDropFeedback(`"${targetNote.title || 'Untitled Note'}" is already in ${targetCategory}`);
      return;
    }

    const prevCategory = targetNote.category;
    handleSaveNote({ id: noteId, category: targetCategory });
    showDropFeedback(`Moved "${targetNote.title || 'Untitled Note'}" to ${targetCategory}`, {
      noteId,
      prevCategory,
    });
  };

  const handleDropNoteToTag = (noteId: string, rawTag: string) => {
    const cleanTag = rawTag.trim().replace(/^#/, '');
    setDraggingNoteId(null);
    if (!cleanTag) return;

    const targetNote = notes.find((n) => n.id === noteId);
    if (!targetNote) return;

    const existingTags = (targetNote.tags || []).map((t) => t.replace(/^#/, ''));
    if (existingTags.includes(cleanTag)) {
      showDropFeedback(`"${targetNote.title || 'Untitled Note'}" already has #${cleanTag}`);
      return;
    }

    const prevTags = targetNote.tags || [];
    const updatedTags = [...prevTags, cleanTag];
    handleSaveNote({ id: noteId, tags: updatedTags });
    showDropFeedback(`Tagged "${targetNote.title || 'Untitled Note'}" with #${cleanTag}`, {
      noteId,
      prevTags,
    });
  };

  const handleUndoDrop = () => {
    if (!dropFeedback?.undoPayload) return;
    const { noteId, prevCategory, prevTags } = dropFeedback.undoPayload;
    const updates: Partial<Note> = { id: noteId };
    if (prevCategory !== undefined) updates.category = prevCategory;
    if (prevTags !== undefined) updates.tags = prevTags;
    handleSaveNote(updates);
    setDropFeedback(null);
  };

  const handleDeleteNote = async (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (selectedNoteId === id) {
      const remaining = notes.filter((n) => n.id !== id);
      setSelectedNoteId(remaining[0]?.id || null);
    }

    try {
      await api.deleteNote(id);
    } catch (e) {
      console.warn('Note deleted locally, database sync error:', e);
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

    try {
      await api.createNote(newNote);

      // Trigger AI analysis asynchronously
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

  const handleToggleTask = async (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    const newCompleted = target ? !target.completed : true;

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: newCompleted } : t))
    );

    try {
      await api.updateTask(taskId, { completed: newCompleted });
    } catch (e) {
      console.warn('Task updated locally, database sync error:', e);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    try {
      await api.deleteTask(taskId);
    } catch (e) {
      console.warn('Task deleted locally, database sync error:', e);
    }
  };

  const handleAddTask = async (taskData: Omit<SmartTask, 'id' | 'createdAt'>) => {
    const newTask: SmartTask = {
      ...taskData,
      id: 'task-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);

    try {
      await api.createTask(newTask);
    } catch (e) {
      console.warn('Task created locally, database sync error:', e);
    }
  };

  const handleUpdateProfile = async (updatedFields: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updatedFields }));
    try {
      const res = await api.updateProfile(updatedFields);
      if (res) {
        setUser((prev) => ({ ...prev, ...res }));
      }
    } catch (e) {
      console.warn('Profile updated locally, database sync error:', e);
    }
  };

  const handleAuthSuccess = async (authUser: any, authProfile: UserProfile) => {
    setUser(authProfile);
    api.setUserId(authUser.id);
    realtime.setUserId(authUser.id);

    // Refresh user's data from server
    try {
      const [fetchedNotes, fetchedTasks] = await Promise.all([
        api.getNotes(),
        api.getTasks(),
      ]);
      setNotes(fetchedNotes);
      setTasks(fetchedTasks);
      if (fetchedNotes.length > 0) {
        setSelectedNoteId(fetchedNotes[0].id);
      }
    } catch (e) {
      console.error('Error fetching data for logged-in user:', e);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(INITIAL_USER);
    api.setUserId('user_kishor_01');
    realtime.setUserId('user_kishor_01');
    try {
      const [fetchedNotes, fetchedTasks] = await Promise.all([
        api.getNotes(),
        api.getTasks(),
      ]);
      setNotes(fetchedNotes);
      setTasks(fetchedTasks);
    } catch (e) {
      setNotes(INITIAL_NOTES);
      setTasks(INITIAL_TASKS);
    }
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
    <ErrorBoundary>
      {currentView === 'front' ? (
        <>
          <FrontPage
            noteCount={notes.length}
            wordsCaptured={user.wordsCaptured}
            userName={user.name}
            theme={theme}
            onToggleTheme={toggleTheme}
            onEnterWorkspace={(targetView = 'home') => setCurrentView(targetView)}
            onCreateNewNote={handleCreateNewNote}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            currentUser={user}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
          />
        </>
      ) : (
      <div className={`min-h-screen ${theme === 'light' ? 'bg-[#F8FAFC] text-[#0F172A]' : 'bg-[#080D1A] text-[#F8FAFC]'} flex flex-col font-sans selection:bg-[#F59E0B]/30 selection:text-[#FBBF24]`}>
        {/* Network Offline Alert Banner */}
        {!isOnline && (
          <div className="bg-amber-500/20 border-b border-amber-500/40 text-amber-300 px-4 py-2 text-xs font-mono text-center flex items-center justify-center gap-2 z-40">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span>Working Offline — Notes are saved locally and will synchronize automatically when internet reconnects.</span>
          </div>
        )}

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
          onToggleLanding={() => setCurrentView('front')}
          realtimeStatus={realtimeStatus}
          onOpenStatus={() => setIsSystemStatusOpen(true)}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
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
          realtimeStatus={realtimeStatus}
          draggingNoteId={draggingNoteId}
          onDropNoteToCategory={handleDropNoteToCategory}
          onDropNoteToTag={handleDropNoteToTag}
        />

        {/* Dynamic View Canvas */}
        <main className="flex-1 overflow-y-auto min-w-0 bg-[#080D1A]">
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
              draggingNoteId={draggingNoteId}
              onDraggingNoteChange={setDraggingNoteId}
              onDropNoteToCategory={handleDropNoteToCategory}
              onDropNoteToTag={handleDropNoteToTag}
              dropFeedback={
                dropFeedback
                  ? { message: dropFeedback.message, canUndo: Boolean(dropFeedback.undoPayload) }
                  : null
              }
              onUndoDrop={handleUndoDrop}
              onDismissDropFeedback={() => setDropFeedback(null)}
            />
          )}

          {currentView === 'profile' && (
            <ProfileView
              user={user}
              notes={notes}
              onUpdateUser={handleUpdateProfile}
              onNavigate={(v) => setCurrentView(v)}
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
                api.createNote(newN).catch((e) => console.warn(e));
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
        onUpdateUser={handleUpdateProfile}
        onOpenProfile={() => setCurrentView('profile')}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={user}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
      />

      <SystemStatusModal
        isOpen={isSystemStatusOpen}
        onClose={() => setIsSystemStatusOpen(false)}
        realtimeStatus={realtimeStatus}
      />

      <LandingPageModal
        isOpen={isLandingOpen}
        onClose={() => setIsLandingOpen(false)}
        onEnterApp={() => setCurrentView('home')}
      />
    </div>
      )}
    </ErrorBoundary>
  );
}
export default App;

