import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Search, 
  Plus, 
  Sparkles, 
  Trash2, 
  Star, 
  Pin, 
  Tag, 
  Calendar, 
  Clock, 
  Maximize2, 
  History, 
  Bot, 
  CheckSquare, 
  Zap, 
  Share2, 
  Mic, 
  MicOff, 
  Upload, 
  Image as ImageIcon, 
  Check, 
  ChevronRight, 
  Layers, 
  RefreshCw, 
  Send,
  Download,
  BookOpen,
  ArrowRight,
  Split,
  Eye,
  Edit3,
  LayoutTemplate,
  Briefcase,
  PenTool,
  Target,
  Square,
  Save,
  AlertTriangle,
  X,
  GripVertical,
  Folder,
  FolderOpen,
  ChevronDown,
  Undo2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Note, NoteCategory, SmartTask, NoteTemplate } from '../types';
import { PREDEFINED_TEMPLATES, processTemplatePlaceholders } from '../data/templatesData';

interface NotesWorkspaceProps {
  notes: Note[];
  selectedNoteId: string | null;
  onSelectNote: (id: string) => void;
  onSaveNote: (note: Partial<Note>) => void;
  onDeleteNote: (id: string) => void;
  onNewNote: () => void;
  onOpenTemplates?: () => void;
  onSelectTemplate?: (template: NoteTemplate, mode: 'create-new' | 'apply-current') => void;
  onAddTask: (task: Omit<SmartTask, 'id' | 'createdAt'>) => void;
  onOpenFocusMode: (note: Note) => void;
  selectedCategory: NoteCategory | 'All';
  onSelectCategory: (cat: NoteCategory | 'All') => void;
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
  draggingNoteId?: string | null;
  onDraggingNoteChange?: (noteId: string | null) => void;
  onDropNoteToCategory?: (noteId: string, category: NoteCategory) => void;
  onDropNoteToTag?: (noteId: string, tag: string) => void;
  dropFeedback?: { message: string; canUndo?: boolean } | null;
  onUndoDrop?: () => void;
  onDismissDropFeedback?: () => void;
}

export const NotesWorkspace: React.FC<NotesWorkspaceProps> = ({
  notes,
  selectedNoteId,
  onSelectNote,
  onSaveNote,
  onDeleteNote,
  onNewNote,
  onOpenTemplates,
  onSelectTemplate,
  onAddTask,
  onOpenFocusMode,
  selectedCategory,
  onSelectCategory,
  selectedTag,
  onSelectTag,
  draggingNoteId: externalDraggingNoteId,
  onDraggingNoteChange,
  onDropNoteToCategory,
  onDropNoteToTag,
  dropFeedback: externalDropFeedback,
  onUndoDrop,
  onDismissDropFeedback,
}) => {
  const activeNote = notes.find((n) => n.id === selectedNoteId) || notes[0];

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<NoteCategory>('General');
  const [tags, setTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [editorMode, setEditorMode] = useState<'write' | 'preview' | 'split'>('write');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Drag-and-drop sidebar organizer state
  const [localDraggingNoteId, setLocalDraggingNoteId] = useState<string | null>(null);
  const [dragOverFolder, setDragOverFolder] = useState<NoteCategory | null>(null);
  const [dragOverTag, setDragOverTag] = useState<string | null>(null);
  const [isOrganizerExpanded, setIsOrganizerExpanded] = useState(true);
  const [customSidebarTags, setCustomSidebarTags] = useState<string[]>([]);
  const [isAddingSidebarTag, setIsAddingSidebarTag] = useState(false);
  const [sidebarTagDraft, setSidebarTagDraft] = useState('');

  const draggingNoteId = externalDraggingNoteId !== undefined ? externalDraggingNoteId : localDraggingNoteId;
  const setDraggingNote = (id: string | null) => {
    setLocalDraggingNoteId(id);
    if (onDraggingNoteChange) onDraggingNoteChange(id);
  };

  // Manual explicit save action
  const handleManualSave = async () => {
    if (!activeNote) return;
    setSaveStatus('saving');
    try {
      await onSaveNote({
        id: activeNote.id,
        title: title.trim() || 'Untitled Thought',
        content,
        category,
        tags,
      });
      setSaveStatus('saved');
    } catch (e) {
      console.warn('Manual save error:', e);
      setSaveStatus('error');
    }
  };

  // AI Note Chat state
  const [noteChatInput, setNoteChatInput] = useState('');
  const [noteChatHistory, setNoteChatHistory] = useState<{ sender: 'user' | 'model'; text: string }[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Version History Modal state
  const [showVersions, setShowVersions] = useState(false);

  // Download as Markdown state
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Writing goal target (0 = no goal, 250, 500, 750, 1000, 1500 words)
  const [writingGoal, setWritingGoal] = useState<number>(0);
  const GOAL_OPTIONS = [0, 250, 500, 750, 1000, 1500];
  const cycleWritingGoal = () => {
    setWritingGoal((prev) => {
      const currentIndex = GOAL_OPTIONS.indexOf(prev);
      const nextIndex = (currentIndex + 1) % GOAL_OPTIONS.length;
      return GOAL_OPTIONS[nextIndex];
    });
  };

  // Live word and character stats for current active note
  const wordCount = content.trim() ? content.trim().split(/\s+/).filter(Boolean).length : 0;
  const charCount = content.length;
  const paragraphCount = content.trim() ? content.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  // Long-form note scroll progress tracking (write, preview, and split modes)
  const editorTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isNoteScrollable, setIsNoteScrollable] = useState<boolean>(false);

  const measureScrollProgress = (el?: HTMLElement | null) => {
    const target =
      el ||
      (editorMode === 'preview' ? previewContainerRef.current : editorTextareaRef.current) ||
      previewContainerRef.current;

    if (!target) {
      setIsNoteScrollable(false);
      setScrollProgress(0);
      return;
    }

    const maxScroll = target.scrollHeight - target.clientHeight;
    if (maxScroll <= 24) {
      setIsNoteScrollable(false);
      setScrollProgress(0);
      return;
    }

    setIsNoteScrollable(true);
    const pct = Math.min(100, Math.max(0, Math.round((target.scrollTop / maxScroll) * 100)));
    setScrollProgress(pct);
  };

  const handleEditorScroll = (e: React.UIEvent<HTMLElement>) => {
    const target = e.currentTarget;
    if (scrollRafRef.current !== null) {
      cancelAnimationFrame(scrollRafRef.current);
    }
    scrollRafRef.current = requestAnimationFrame(() => {
      measureScrollProgress(target);
      scrollRafRef.current = null;
    });
  };

  const handleScrollIndicatorClick = () => {
    const target =
      (editorMode === 'preview' ? previewContainerRef.current : editorTextareaRef.current) ||
      previewContainerRef.current;
    if (!target) return;
    const destination = scrollProgress > 10 ? 0 : target.scrollHeight;
    target.scrollTo({ top: destination, behavior: 'smooth' });
  };

  const remainingReadMinutes = Math.max(
    0,
    Math.ceil(readingTimeMinutes * ((100 - scrollProgress) / 100))
  );

  // Speech to text / Dictate state
  const [isListening, setIsListening] = useState(false);
  const [dictateError, setDictateError] = useState<string | null>(null);
  const [interimText, setInterimText] = useState<string>('');
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef<boolean>(false);
  const baseContentRef = useRef<string>('');

  // Download note as .md file
  const handleDownloadMarkdown = (targetNote?: Note) => {
    const noteToExport = targetNote || activeNote;
    if (!noteToExport) return;

    // Use current active state if exporting active note, otherwise noteToExport attributes
    const exportTitle = (noteToExport.id === activeNote?.id ? title : noteToExport.title) || 'Untitled Note';
    const exportContent = (noteToExport.id === activeNote?.id ? content : noteToExport.content) || '';
    const exportCategory = (noteToExport.id === activeNote?.id ? category : noteToExport.category) || 'General';
    const exportTags = (noteToExport.id === activeNote?.id ? tags : noteToExport.tags) || [];

    // Construct standard Markdown with YAML Frontmatter
    const frontmatterLines = [
      '---',
      `title: ${JSON.stringify(exportTitle)}`,
      `category: ${exportCategory}`,
      ...(exportTags.length > 0 ? [`tags: [${exportTags.map((t) => JSON.stringify(t)).join(', ')}]`] : []),
      `date: ${JSON.stringify(noteToExport.createdAt || new Date().toISOString())}`,
      `updated: ${JSON.stringify(noteToExport.updatedAt || new Date().toISOString())}`,
      '---',
      ''
    ];

    const trimmedContent = exportContent.trim();
    const hasH1 = trimmedContent.startsWith('# ');
    const titleBlock = (!hasH1 && exportTitle.trim()) ? [`# ${exportTitle.trim()}`, ''] : [];

    // Check for AI analysis synthesis
    const intelligenceLines: string[] = [];
    if (noteToExport.analysis) {
      const { executiveSummary, keyInsights, actionItems, readingTimeMinutes } = noteToExport.analysis;
      if (executiveSummary || (keyInsights && keyInsights.length > 0) || (actionItems && actionItems.length > 0)) {
        intelligenceLines.push('');
        intelligenceLines.push('---');
        intelligenceLines.push('## Note Intelligence & Synthesis');
        if (readingTimeMinutes) {
          intelligenceLines.push(`*Estimated reading time: ${readingTimeMinutes} min*`);
        }
        if (executiveSummary) {
          intelligenceLines.push('');
          intelligenceLines.push(`> **Executive Summary:** ${executiveSummary}`);
        }
        if (keyInsights && keyInsights.length > 0) {
          intelligenceLines.push('');
          intelligenceLines.push('### Key Insights');
          keyInsights.forEach((insight) => {
            intelligenceLines.push(`- ${insight}`);
          });
        }
        if (actionItems && actionItems.length > 0) {
          intelligenceLines.push('');
          intelligenceLines.push('### Action Items');
          actionItems.forEach((item) => {
            intelligenceLines.push(`- [ ] ${item}`);
          });
        }
      }
    }

    const fullMarkdown = [
      ...frontmatterLines,
      ...titleBlock,
      exportContent,
      ...intelligenceLines
    ].join('\n');

    // Create blob and trigger download
    const blob = new Blob([fullMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    // Sanitized slug for filename
    const safeBaseName = exportTitle
      .toLowerCase()
      .replace(/[^a-z0-9_\-\s]/gi, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 60);

    link.href = url;
    link.download = `${safeBaseName || 'note'}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => {
      setDownloadSuccess(false);
    }, 2500);
  };

  // Quick apply template to active note
  const handleApplyQuickTemplate = (templateId: string) => {
    const tpl = PREDEFINED_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl || !activeNote) return;

    const processed = processTemplatePlaceholders(tpl.content, tpl.defaultTitle);
    setTitle(processed.title);
    setContent(processed.content);
    setCategory(tpl.category);
    setTags(tpl.tags);

    onSaveNote({
      id: activeNote.id,
      title: processed.title,
      content: processed.content,
      category: tpl.category,
      tags: tpl.tags,
    });
  };

  // Sync state when active note changes
  useEffect(() => {
    if (isListeningRef.current) {
      stopSpeechRecognition();
    }
    if (activeNote) {
      setTitle(activeNote.title);
      setContent(activeNote.content);
      setCategory(activeNote.category);
      setTags(activeNote.tags || []);
      setNoteChatHistory([]);
    }
  }, [activeNote?.id]);

  // Keep active note category & tags in sync when updated via drag-and-drop or real-time sync
  useEffect(() => {
    if (!activeNote) return;
    setCategory(activeNote.category);
  }, [activeNote?.category]);

  useEffect(() => {
    if (!activeNote) return;
    setTags(activeNote.tags || []);
  }, [activeNote?.tags]);

  // Reset scroll position when switching notes and keep progress synced with content/mode/layout changes
  useEffect(() => {
    if (editorTextareaRef.current) editorTextareaRef.current.scrollTop = 0;
    if (previewContainerRef.current) previewContainerRef.current.scrollTop = 0;
    setScrollProgress(0);
    const raf = requestAnimationFrame(() => measureScrollProgress());
    return () => cancelAnimationFrame(raf);
  }, [activeNote?.id]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => measureScrollProgress());
    const observedEls = [editorTextareaRef.current, previewContainerRef.current].filter(
      Boolean
    ) as HTMLElement[];

    if (typeof ResizeObserver === 'undefined' || observedEls.length === 0) {
      return () => cancelAnimationFrame(raf);
    }

    const observer = new ResizeObserver(() => measureScrollProgress());
    observedEls.forEach((el) => observer.observe(el));

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [content, editorMode, activeNote?.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, []);

  // Auto-save debounce
  useEffect(() => {
    if (!activeNote) return;
    const activeTags = activeNote.tags || [];
    const tagsChanged =
      tags.length !== activeTags.length || tags.some((t, idx) => t !== activeTags[idx]);
    if (
      title === activeNote.title &&
      content === activeNote.content &&
      category === activeNote.category &&
      !tagsChanged
    ) {
      return;
    }

    setSaveStatus('saving');
    const timer = setTimeout(() => {
      onSaveNote({
        id: activeNote.id,
        title,
        content,
        category,
        tags,
      });
      setSaveStatus('saved');
    }, 800);

    return () => clearTimeout(timer);
  }, [title, content, category, tags]);

  // Stop Speech Recognition Dictation
  const stopSpeechRecognition = () => {
    isListeningRef.current = false;
    setIsListening(false);
    setInterimText('');
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {
        try {
          recognitionRef.current.stop();
        } catch (err) {}
      }
      recognitionRef.current = null;
    }
  };

  // Toggle SpeechRecognition API / Dictate mode with streaming voice transcription
  const toggleSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setDictateError("Speech Recognition API is not supported in this browser. Please use Google Chrome, Microsoft Edge, or Safari.");
      return;
    }

    if (isListening) {
      stopSpeechRecognition();
      return;
    }

    setDictateError(null);
    setInterimText('');

    // Ensure editor is in write or split mode so user sees streaming speech
    if (editorMode === 'preview') {
      setEditorMode('split');
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      // Snapshot note content before speech streaming begins
      baseContentRef.current = content;
      isListeningRef.current = true;

      recognition.onstart = () => {
        setIsListening(true);
        setDictateError(null);
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let currentInterim = '';

        for (let i = 0; i < event.results.length; i++) {
          const item = event.results[i];
          const transcriptText = item[0]?.transcript || '';
          if (item.isFinal) {
            finalTranscript += transcriptText;
          } else {
            currentInterim += transcriptText;
          }
        }

        setInterimText(currentInterim);

        // Leading spacing from previous content
        const base = baseContentRef.current;
        const needsSpace = base.length > 0 && !base.endsWith('\n') && !base.endsWith(' ');
        const prefix = base + (needsSpace ? ' ' : '');

        // Stream speech directly into note
        const speechOutput = (finalTranscript + (currentInterim ? (finalTranscript ? ' ' : '') + currentInterim : '')).trim();
        if (speechOutput) {
          const newContent = prefix + speechOutput;
          setContent(newContent);
        }
      };

      recognition.onerror = (err: any) => {
        console.warn("Speech recognition error:", err);
        // 'no-speech' is a normal timeout event in continuous dictation; do not break session
        if (err.error === 'no-speech') {
          return;
        }
        if (err.error === 'not-allowed' || err.error === 'service-not-allowed') {
          setDictateError("Microphone permission was denied. Please allow microphone access in your browser site permissions to use Dictate.");
          stopSpeechRecognition();
        } else if (err.error === 'network') {
          setDictateError("Network error during speech transcription. Please check your internet connection.");
          stopSpeechRecognition();
        }
      };

      recognition.onend = () => {
        // If still active, update baseContent and keep continuous streaming alive
        if (isListeningRef.current) {
          setContent((current) => {
            baseContentRef.current = current;
            return current;
          });
          setInterimText('');
          try {
            recognition.start();
          } catch (e) {
            setTimeout(() => {
              if (isListeningRef.current) {
                try {
                  recognition.start();
                } catch (retryErr) {
                  stopSpeechRecognition();
                }
              }
            }, 300);
          }
        } else {
          setIsListening(false);
          setInterimText('');
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsListening(true);
    } catch (e: any) {
      console.error("Failed to start Speech Recognition", e);
      setDictateError(e?.message || "Could not start Speech Recognition.");
      setIsListening(false);
      isListeningRef.current = false;
    }
  };

  // Trigger Multi-layer AI Analysis
  const handleRunAnalysis = async () => {
    if (!activeNote) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/ai/analyze-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      });
      if (res.ok) {
        const analysis = await res.json();
        onSaveNote({
          id: activeNote.id,
          analysis,
        });
      }
    } catch (e) {
      console.error('Failed to run AI analysis', e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Trigger Transformation (1-click AI)
  const handleTransform = async (transformType: string) => {
    if (!activeNote || !content.trim()) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/ai/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, transformType, title }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.transformedText) {
          setContent(data.transformedText);
          onSaveNote({
            id: activeNote.id,
            content: data.transformedText,
          });
        }
      }
    } catch (e) {
      console.error('Transform failed', e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Note Chat submit
  const handleSendNoteChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteChatInput.trim() || !activeNote) return;

    const userMsg = noteChatInput.trim();
    setNoteChatInput('');
    const updatedHistory = [...noteChatHistory, { sender: 'user' as const, text: userMsg }];
    setNoteChatHistory(updatedHistory);
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/ai/note-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          note: { ...activeNote, title, content, category },
          message: userMsg,
          history: noteChatHistory,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setNoteChatHistory([...updatedHistory, { sender: 'model' as const, text: data.reply }]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Add Tag
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTagInput.trim()) {
      e.preventDefault();
      const formatted = newTagInput.trim().replace(/^#/, '');
      if (!tags.includes(formatted)) {
        const updated = [...tags, formatted];
        setTags(updated);
        onSaveNote({ id: activeNote.id, tags: updated });
      }
      setNewTagInput('');
    }
  };

  // Remove Tag
  const handleRemoveTag = (tagToRemove: string) => {
    const updated = tags.filter((t) => t !== tagToRemove);
    setTags(updated);
    onSaveNote({ id: activeNote.id, tags: updated });
  };

  // Image OCR Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setIsAnalyzing(true);
      try {
        const res = await fetch('/api/ai/image-to-note', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64, mimeType: file.type }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.content) {
            setContent((prev) => prev + '\n\n' + data.content);
            if (data.title && (!title || title.startsWith('Untitled'))) {
              setTitle(data.title);
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    const matchesCategory = selectedCategory === 'All' || n.category === selectedCategory;
    const matchesTag = !selectedTag || n.tags?.includes(selectedTag);
    const matchesSearch = !searchQuery.trim() || 
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      n.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesTag && matchesSearch;
  });

  const categoriesList: NoteCategory[] = ['Work', 'Study', 'Ideas', 'Projects', 'Research', 'Personal', 'General'];

  // Compute unique tags across all notes + user-added sidebar drop tags
  const sidebarTags = (() => {
    const map = new Map<string, number>();
    notes.forEach((n) => {
      (n.tags || []).forEach((t) => {
        const clean = t.trim().replace(/^#/, '');
        if (clean) map.set(clean, (map.get(clean) || 0) + 1);
      });
    });
    customSidebarTags.forEach((t) => {
      if (!map.has(t)) map.set(t, 0);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  })();

  const draggedNote = draggingNoteId ? notes.find((n) => n.id === draggingNoteId) || null : null;

  const extractDraggedNoteId = (e: React.DragEvent): string | null => {
    const customId = e.dataTransfer.getData('application/x-smart-note-id');
    if (customId) return customId;
    const plain = e.dataTransfer.getData('text/plain');
    if (plain?.startsWith('smart-note:')) return plain.slice('smart-note:'.length);
    return draggingNoteId || null;
  };

  const handleNoteDragStart = (e: React.DragEvent, note: Note) => {
    e.dataTransfer.effectAllowed = 'copyMove';
    e.dataTransfer.setData('application/x-smart-note-id', note.id);
    e.dataTransfer.setData('text/plain', `smart-note:${note.id}`);
    setDraggingNote(note.id);
  };

  const handleNoteDragEnd = () => {
    setDraggingNote(null);
    setDragOverFolder(null);
    setDragOverTag(null);
  };

  const handleFolderDrop = (e: React.DragEvent, targetFolder: NoteCategory) => {
    e.preventDefault();
    setDragOverFolder(null);
    const noteId = extractDraggedNoteId(e);
    setDraggingNote(null);
    if (!noteId) return;

    if (onDropNoteToCategory) {
      onDropNoteToCategory(noteId, targetFolder);
    } else {
      onSaveNote({ id: noteId, category: targetFolder });
    }
  };

  const handleTagDrop = (e: React.DragEvent, targetTag: string) => {
    e.preventDefault();
    setDragOverTag(null);
    const noteId = extractDraggedNoteId(e);
    setDraggingNote(null);
    if (!noteId) return;

    if (onDropNoteToTag) {
      onDropNoteToTag(noteId, targetTag);
    } else {
      const target = notes.find((n) => n.id === noteId);
      if (target) {
        const clean = targetTag.replace(/^#/, '');
        const existing = target.tags || [];
        if (!existing.includes(clean)) {
          onSaveNote({ id: noteId, tags: [...existing, clean] });
        }
      }
    }
  };

  const handleCreateSidebarTag = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sidebarTagDraft.trim().replace(/^#/, '').toLowerCase().replace(/\s+/g, '-');
    if (clean && !customSidebarTags.includes(clean)) {
      setCustomSidebarTags((prev) => [...prev, clean]);
    }
    setSidebarTagDraft('');
    setIsAddingSidebarTag(false);
  };

  const showOrganizerPanel = isOrganizerExpanded || Boolean(draggingNoteId);

  return (
    <div className="flex-1 flex overflow-hidden h-[calc(100vh-4rem)]">
      {/* ---------------------------------------------------- */}
      {/* COLUMN 1: Note List & Quick Selector */}
      {/* ---------------------------------------------------- */}
      <div className="w-80 border-r border-[#253352] bg-[#0B1120] flex flex-col shrink-0 hidden md:flex">
        {/* Top Header & Search */}
        <div className="p-3.5 border-b border-[#253352] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-[#94A3B8]">
              Notes Partition ({filteredNotes.length})
            </span>
            <div className="flex items-center gap-1.5">
              {onOpenTemplates && (
                <button
                  onClick={onOpenTemplates}
                  className="px-2 py-1 rounded-xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/40 text-[#F8FAFC] font-mono text-[10px] uppercase font-bold flex items-center gap-1 transition-all"
                  title="Browse Note Templates"
                >
                  <LayoutTemplate className="w-3 h-3 text-[#F59E0B]" />
                  <span>Templates</span>
                </button>
              )}
              <button
                onClick={onNewNote}
                className="px-2.5 py-1 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold text-xs flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>New</span>
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter notes..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#131C31] border border-[#253352] rounded-xl text-xs text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#F59E0B]/60"
            />
          </div>
        </div>

        {/* Folders & Tags Drag-and-Drop Organizer */}
        <div className={`border-b border-[#253352] bg-[#0F172A] transition-colors ${draggingNoteId ? 'bg-[#162038]' : ''}`}>
          <div className="px-3.5 py-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsOrganizerExpanded((prev) => !prev)}
              className="flex items-center gap-1.5 text-[10px] font-bold font-mono uppercase tracking-widest text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
            >
              <ChevronDown
                className={`w-3 h-3 text-[#F59E0B] transition-transform ${showOrganizerPanel ? '' : '-rotate-90'}`}
              />
              <span>Folders & Tags</span>
            </button>

            <div className="flex items-center gap-2">
              {draggingNoteId ? (
                <span className="text-[9px] font-mono uppercase tracking-wider text-[#F59E0B] font-bold animate-pulse">
                  Drop to organize
                </span>
              ) : (selectedCategory !== 'All' || selectedTag) ? (
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory('All');
                    onSelectTag(null);
                  }}
                  className="text-[9px] font-mono uppercase font-bold text-[#F59E0B] hover:underline"
                >
                  Clear filter
                </button>
              ) : (
                <span className="text-[9px] font-mono text-[#64748B]">
                  Drag notes here
                </span>
              )}
            </div>
          </div>

          {showOrganizerPanel && (
            <div className="px-3 pb-3 space-y-2.5">
              {/* Folders Drop Targets */}
              <div className="space-y-1">
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => onSelectCategory('All')}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono flex items-center gap-1 transition-all border ${
                      selectedCategory === 'All'
                        ? 'bg-[#131C31] text-[#F59E0B] border-[#F59E0B]/40 font-bold'
                        : 'bg-[#131C31]/50 text-[#94A3B8] hover:text-[#F8FAFC] border-[#253352]'
                    }`}
                  >
                    <FolderOpen className="w-2.5 h-2.5" />
                    <span>All</span>
                    <span className="opacity-70">{notes.length}</span>
                  </button>
                  {categoriesList.map((cat) => {
                    const count = notes.filter((n) => n.category === cat).length;
                    const isDropHovered = dragOverFolder === cat;
                    const isAlreadyInFolder = draggedNote?.category === cat;
                    const isSelected = selectedCategory === cat;

                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => onSelectCategory(cat)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dragOverFolder !== cat) setDragOverFolder(cat);
                        }}
                        onDragLeave={(e) => {
                          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                            setDragOverFolder((prev) => (prev === cat ? null : prev));
                          }
                        }}
                        onDrop={(e) => handleFolderDrop(e, cat)}
                        title={`Click to filter by ${cat}, or drop a note here to move it into ${cat}`}
                        className={`px-2 py-1 rounded-lg text-[10px] font-mono flex items-center gap-1 transition-all border ${
                          isDropHovered
                            ? 'bg-[#F59E0B] text-black border-[#F59E0B] font-bold scale-105 shadow-[0_0_12px_rgba(245,158,11,0.35)]'
                            : draggingNoteId
                              ? isAlreadyInFolder
                                ? 'bg-[#131C31]/40 text-[#64748B] border-dashed border-[#253352]'
                                : 'bg-[#131C31] text-[#F8FAFC] border-dashed border-[#F59E0B]/45 hover:border-[#F59E0B]'
                              : isSelected
                                ? 'bg-[#131C31] text-[#F59E0B] border-[#F59E0B]/50 font-bold'
                                : 'bg-[#131C31]/50 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#131C31] border-[#253352]'
                        }`}
                      >
                        <Folder className={`w-2.5 h-2.5 ${isDropHovered ? 'text-black' : isSelected ? 'text-[#F59E0B]' : 'text-[#94A3B8]'}`} />
                        <span>{cat}</span>
                        <span className={`text-[9px] ${isDropHovered ? 'text-black/80' : 'opacity-65'}`}>
                          {isDropHovered ? (isAlreadyInFolder ? '✓' : '↓') : count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tags Drop Targets */}
              <div className="space-y-1.5 pt-1 border-t border-[#253352]/60">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono uppercase tracking-widest text-[#64748B] flex items-center gap-1">
                    <Tag className="w-2.5 h-2.5 text-[#F59E0B]" />
                    <span>Tags</span>
                  </span>
                  {!isAddingSidebarTag && (
                    <button
                      type="button"
                      onClick={() => setIsAddingSidebarTag(true)}
                      className="text-[9px] font-mono uppercase text-[#94A3B8] hover:text-[#F59E0B] transition-colors flex items-center gap-0.5"
                      title="Add a tag drop target"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      <span>New Tag</span>
                    </button>
                  )}
                </div>

                {isAddingSidebarTag && (
                  <form onSubmit={handleCreateSidebarTag} className="flex items-center gap-1">
                    <input
                      type="text"
                      value={sidebarTagDraft}
                      onChange={(e) => setSidebarTagDraft(e.target.value)}
                      placeholder="tag-name..."
                      autoFocus
                      className="flex-1 px-2 py-1 rounded-lg bg-[#131C31] border border-[#F59E0B]/50 text-[10px] font-mono text-[#F8FAFC] placeholder-[#64748B] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-2 py-1 rounded-lg bg-[#F59E0B] text-black text-[10px] font-mono font-bold"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingSidebarTag(false);
                        setSidebarTagDraft('');
                      }}
                      className="p-1 text-[#94A3B8] hover:text-[#F8FAFC]"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </form>
                )}

                <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto pr-0.5">
                  {sidebarTags.map((t) => {
                    const isDropHovered = dragOverTag === t.name;
                    const alreadyHasTag = draggedNote?.tags?.some((nt) => nt.replace(/^#/, '') === t.name);
                    const isSelected = selectedTag === t.name;

                    return (
                      <button
                        key={t.name}
                        type="button"
                        onClick={() => onSelectTag(isSelected ? null : t.name)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'copy';
                          if (dragOverTag !== t.name) setDragOverTag(t.name);
                        }}
                        onDragLeave={(e) => {
                          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                            setDragOverTag((prev) => (prev === t.name ? null : prev));
                          }
                        }}
                        onDrop={(e) => handleTagDrop(e, t.name)}
                        title={`Click to filter by #${t.name}, or drop a note here to attach #${t.name}`}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-mono transition-all border ${
                          isDropHovered
                            ? 'bg-[#F59E0B] text-black border-[#F59E0B] font-bold scale-105 shadow-[0_0_10px_rgba(245,158,11,0.35)]'
                            : draggingNoteId
                              ? alreadyHasTag
                                ? 'bg-[#131C31]/40 text-[#64748B] border-dashed border-[#253352]'
                                : 'bg-[#131C31] text-[#F8FAFC] border-dashed border-[#F59E0B]/40 hover:border-[#F59E0B]'
                              : isSelected
                                ? 'bg-[#F59E0B] text-black border-[#F59E0B] font-bold'
                                : 'bg-[#131C31] hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC] border-[#253352]'
                        }`}
                      >
                        {isDropHovered && !alreadyHasTag ? `+ #${t.name}` : `#${t.name}`}
                      </button>
                    );
                  })}
                  {sidebarTags.length === 0 && (
                    <span className="text-[10px] font-mono text-[#64748B]">
                      No tags yet — click "+ New Tag" to create a drop target.
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Inline Drag-and-Drop Feedback Toast */}
        {externalDropFeedback && (
          <div className="mx-2.5 mt-2 px-3 py-2 rounded-xl bg-[#F59E0B]/12 border border-[#F59E0B]/45 text-[11px] font-mono text-[#F8FAFC] flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-1 duration-150">
            <span className="line-clamp-2 leading-snug text-[#F59E0B]">{externalDropFeedback.message}</span>
            <div className="flex items-center gap-1 shrink-0">
              {externalDropFeedback.canUndo && onUndoDrop && (
                <button
                  type="button"
                  onClick={onUndoDrop}
                  className="px-1.5 py-0.5 rounded-md bg-[#F59E0B] text-black font-bold text-[10px] uppercase flex items-center gap-0.5 hover:bg-[#D97706] transition-colors"
                  title="Undo change"
                >
                  <Undo2 className="w-2.5 h-2.5" />
                  <span>Undo</span>
                </button>
              )}
              {onDismissDropFeedback && (
                <button
                  type="button"
                  onClick={onDismissDropFeedback}
                  className="p-0.5 text-[#94A3B8] hover:text-[#F8FAFC]"
                  aria-label="Dismiss notification"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Notes scroll list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {filteredNotes.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#94A3B8] space-y-2">
              <FileText className="w-8 h-8 mx-auto text-[#94A3B8] opacity-40" />
              <p>No notes found in this filter.</p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  onClick={onNewNote}
                  className="text-[#F59E0B] hover:underline font-bold uppercase tracking-wider text-[11px]"
                >
                  Create note
                </button>
                {onOpenTemplates && (
                  <>
                    <span className="text-[#94A3B8]">•</span>
                    <button
                      onClick={onOpenTemplates}
                      className="text-[#F8FAFC] hover:text-[#F59E0B] hover:underline font-bold uppercase tracking-wider text-[11px]"
                    >
                      Browse Templates
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              const isDragging = draggingNoteId === note.id;
              return (
                <div
                  key={note.id}
                  draggable
                  onDragStart={(e) => handleNoteDragStart(e, note)}
                  onDragEnd={handleNoteDragEnd}
                  onClick={() => onSelectNote(note.id)}
                  className={`
                    p-3.5 rounded-2xl cursor-grab active:cursor-grabbing transition-all border text-left space-y-1.5 relative group select-none
                    ${isDragging
                      ? 'opacity-45 scale-[0.98] border-dashed border-[#F59E0B] bg-[#131C31]'
                      : isSelected 
                        ? 'bg-[#131C31] border-[#F59E0B]/60 shadow-md' 
                        : 'bg-[#131C31]/60 hover:bg-[#131C31] border-[#253352] hover:border-[#F59E0B]/30'}
                  `}
                  title="Click to edit, or drag onto a folder or tag to organize"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <GripVertical className="w-3 h-3 text-[#64748B] group-hover:text-[#F59E0B] transition-colors shrink-0" />
                      <span className="text-[9px] px-2 py-0.5 rounded-full font-mono uppercase tracking-wider bg-[#253352] text-[#F8FAFC] font-bold">
                        {note.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {note.isPinned && <Pin className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />}
                      {note.isFavorite && <Star className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadMarkdown(note);
                        }}
                        className="opacity-0 group-hover:opacity-100 hover:text-[#F59E0B] p-1 rounded text-[#94A3B8] transition-all hover:bg-[#253352]"
                        title="Download note as Markdown (.md)"
                      >
                        <Download className="w-3 h-3" />
                      </button>
                      <span className="text-[10px] text-[#94A3B8] font-mono" title={`${isSelected ? wordCount : (note.content.trim() ? note.content.trim().split(/\s+/).filter(Boolean).length : 0)} words`}>
                        {isSelected ? `${wordCount}w` : `${note.content.trim() ? note.content.trim().split(/\s+/).filter(Boolean).length : 0}w`}
                      </span>
                    </div>
                  </div>

                  <h3 className={`text-xs font-bold uppercase tracking-tight line-clamp-1 ${isSelected ? 'text-[#F59E0B]' : 'text-[#F8FAFC]'}`}>
                    {note.title || 'Untitled Note'}
                  </h3>

                  <p className="text-[11px] text-[#94A3B8] line-clamp-2 leading-relaxed">
                    {note.analysis?.executiveSummary || note.content.replace(/^#.*\n/, '').slice(0, 90) || 'Empty note...'}
                  </p>

                  {((note.tags && note.tags.length > 0) || (note.analysis?.entities && note.analysis.entities.length > 0)) && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {(note.tags || []).slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] px-1.5 py-0.5 rounded bg-[#0B1120] border border-[#253352] text-[#F59E0B]/90 font-mono"
                        >
                          #{tag.replace(/^#/, '')}
                        </span>
                      ))}
                      {(!note.tags || note.tags.length === 0) &&
                        note.analysis?.entities?.slice(0, 2).map((ent, idx) => (
                          <span key={idx} className="text-[9px] px-1.5 py-0.5 rounded bg-[#253352] text-[#F8FAFC] font-mono">
                            {ent.name}
                          </span>
                        ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* COLUMN 2: Note Editor & Markdown Writing Canvas */}
      {/* ---------------------------------------------------- */}
      <div className="flex-1 flex flex-col bg-[#0B1120] min-w-0 overflow-hidden">
        {activeNote ? (
          <>
            {/* Top Editor Toolbar */}
            <div className="relative h-14 border-b border-[#253352] px-6 flex items-center justify-between bg-[#131C31]/80 backdrop-blur-sm shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                {/* Category Picker */}
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as NoteCategory)}
                  className="bg-[#0B1120] border border-[#253352] text-xs font-mono font-semibold uppercase text-[#F8FAFC] rounded-xl px-3 py-1.5 focus:outline-none focus:border-[#F59E0B]/60"
                >
                  {categoriesList.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>

                {/* Save status badge */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5">
                    {saveStatus === 'saving' ? (
                      <>
                        <RefreshCw className="w-3 h-3 animate-spin text-[#F59E0B]" />
                        <span className="text-[#94A3B8]">Saving...</span>
                      </>
                    ) : saveStatus === 'error' ? (
                      <>
                        <AlertTriangle className="w-3 h-3 text-rose-400" />
                        <button
                          type="button"
                          onClick={handleManualSave}
                          className="text-rose-400 underline font-bold hover:text-rose-300"
                        >
                          Save failed (Retry)
                        </button>
                      </>
                    ) : (
                      <>
                        <Check className="w-3 h-3 text-[#F59E0B]" />
                        <span className="text-[#94A3B8]">Synced</span>
                      </>
                    )}
                  </span>

                  {/* Manual explicit Save button */}
                  <button
                    type="button"
                    onClick={handleManualSave}
                    disabled={saveStatus === 'saving'}
                    className="px-2.5 py-1 rounded-xl bg-[#0B1120] hover:bg-[#131C31] text-[#94A3B8] hover:text-[#F59E0B] border border-[#253352] hover:border-[#F59E0B]/40 flex items-center gap-1.5 transition-colors text-[10px] font-mono font-bold uppercase disabled:opacity-50"
                    title="Manually save note to database immediately"
                  >
                    <Save className="w-3 h-3 text-[#F59E0B]" />
                    <span className="hidden sm:inline">Save</span>
                  </button>
                </div>

                {/* Live Word Count Badge */}
                <div 
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0B1120] border border-[#253352] text-xs font-mono select-none"
                  title={`Live count: ${wordCount.toLocaleString()} words, ${charCount.toLocaleString()} characters, ~${readingTimeMinutes} min read`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
                  <span className="font-bold text-[#F8FAFC]">{wordCount.toLocaleString()}</span>
                  <span className="text-[10px] text-[#94A3B8] uppercase">words</span>
                </div>

                {/* Long-Form Scroll Progress Indicator */}
                {isNoteScrollable && (
                  <button
                    type="button"
                    onClick={handleScrollIndicatorClick}
                    className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1 rounded-xl bg-[#0B1120] hover:bg-[#131C31] border border-[#253352] hover:border-[#F59E0B]/50 text-[10px] font-mono transition-all group shrink-0"
                    title={
                      scrollProgress >= 100
                        ? 'Reached end of note — Click to scroll back to top'
                        : `Reading progress: ${scrollProgress}%${remainingReadMinutes > 0 ? ` (~${remainingReadMinutes}m left)` : ''} — Click to ${scrollProgress > 10 ? 'scroll to top' : 'jump to bottom'}`
                    }
                    aria-label={`Scroll progress ${scrollProgress} percent`}
                  >
                    <div className="hidden md:block w-12 h-1.5 rounded-full bg-[#253352] overflow-hidden">
                      <div
                        className="h-full bg-[#F59E0B] rounded-full transition-[width] duration-150 ease-out"
                        style={{ width: `${scrollProgress}%` }}
                      />
                    </div>
                    <span className={`font-bold tabular-nums ${scrollProgress >= 100 ? 'text-[#F59E0B]' : 'text-[#F8FAFC]'}`}>
                      {scrollProgress}%
                    </span>
                    {scrollProgress < 100 && remainingReadMinutes > 0 && (
                      <span className="hidden xl:inline text-[#94A3B8]">
                        ~{remainingReadMinutes}m left
                      </span>
                    )}
                  </button>
                )}
              </div>

              {/* Toolbar Actions */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* Template Chooser Button */}
                {onOpenTemplates && (
                  <button
                    onClick={onOpenTemplates}
                    className="px-2.5 py-1.5 rounded-xl bg-[#0B1120] hover:bg-[#131C31] text-[#94A3B8] hover:text-[#F59E0B] border border-[#253352] hover:border-[#F59E0B]/40 flex items-center gap-1.5 transition-colors"
                    title="Choose & Insert Note Template (Daily Meeting, Project Plan, Book Review, etc.)"
                  >
                    <LayoutTemplate className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span className="hidden sm:inline text-[10px] font-mono uppercase font-bold">Template</span>
                  </button>
                )}

                {/* Speech to text / Dictate Button */}
                <button
                  onClick={toggleSpeechRecognition}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 transition-all ${
                    isListening
                      ? 'bg-[#F59E0B] text-black border-[#F59E0B] shadow-[0_0_16px_rgba(245,158,11,0.35)] font-bold'
                      : 'bg-[#0B1120] hover:bg-[#131C31] text-[#94A3B8] hover:text-[#F59E0B] border-[#253352] hover:border-[#F59E0B]/40'
                  }`}
                  title={isListening ? 'Stop Recording Voice' : 'Dictate: Stream voice directly into active note'}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5 text-black" />
                      <span className="flex items-center gap-1 text-[10px] font-mono uppercase font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping" />
                        Dictating
                      </span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span className="hidden sm:inline text-[10px] font-mono uppercase font-bold">Dictate</span>
                    </>
                  )}
                </button>

                {/* OCR Image Upload */}
                <label className="px-2.5 py-1.5 rounded-xl bg-[#0B1120] hover:bg-[#131C31] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#253352] cursor-pointer flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span className="hidden sm:inline text-[10px] font-mono uppercase font-bold">OCR</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>

                {/* View Mode Toggle (Write / Split / Preview) */}
                <div className="flex items-center bg-[#0B1120] border border-[#253352] rounded-xl p-0.5">
                  <button
                    onClick={() => setEditorMode('write')}
                    className={`p-1.5 rounded-lg text-xs ${editorMode === 'write' ? 'bg-[#253352] text-[#F59E0B]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
                    title="Write Mode"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setEditorMode('split')}
                    className={`p-1.5 rounded-lg text-xs ${editorMode === 'split' ? 'bg-[#253352] text-[#F59E0B]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
                    title="Split Mode"
                  >
                    <Split className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setEditorMode('preview')}
                    className={`p-1.5 rounded-lg text-xs ${editorMode === 'preview' ? 'bg-[#253352] text-[#F59E0B]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
                    title="Preview Mode"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Download as Markdown */}
                <button
                  onClick={() => handleDownloadMarkdown()}
                  disabled={!activeNote}
                  className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all ${
                    downloadSuccess
                      ? 'bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B] shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                      : 'bg-[#0B1120] hover:bg-[#131C31] text-[#94A3B8] hover:text-[#F59E0B] border-[#253352] hover:border-[#F59E0B]/40'
                  }`}
                  title="Download note as Markdown (.md)"
                >
                  {downloadSuccess ? (
                    <Check className="w-3.5 h-3.5 text-[#F59E0B]" />
                  ) : (
                    <Download className="w-3.5 h-3.5 text-[#F59E0B]" />
                  )}
                  <span className="hidden sm:inline text-[10px] font-mono uppercase font-bold">
                    {downloadSuccess ? 'Downloaded!' : 'Export .MD'}
                  </span>
                </button>

                {/* Focus Mode */}
                <button
                  onClick={() => onOpenFocusMode({ ...activeNote, title, content, category, tags })}
                  className="p-2 rounded-xl bg-[#0B1120] hover:bg-[#131C31] text-[#94A3B8] hover:text-[#F59E0B] border border-[#253352]"
                  title="Focus Mode"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>

                {/* Version History */}
                <button
                  onClick={() => setShowVersions(true)}
                  className="p-2 rounded-xl bg-[#0B1120] hover:bg-[#131C31] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#253352]"
                  title="Version History"
                >
                  <History className="w-3.5 h-3.5" />
                </button>

                {/* Delete */}
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="p-2 rounded-xl bg-[#0B1120] hover:bg-[#131C31] text-[#94A3B8] hover:text-rose-400 border border-[#253352]"
                  title="Delete Note"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Razor-sharp Scroll Progress Rail pinned to Editor Header bottom */}
              {isNoteScrollable && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#253352]/60 overflow-hidden pointer-events-none"
                  role="progressbar"
                  aria-valuenow={scrollProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Note scroll progress"
                >
                  <div
                    className="h-full bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.55)] transition-[width] duration-150 ease-out"
                    style={{ width: `${scrollProgress}%` }}
                  />
                </div>
              )}
            </div>

            {/* Note Title & Tags Header */}
            <div className="px-8 pt-6 pb-3 space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title..."
                className="w-full text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#F8FAFC] bg-transparent focus:outline-none placeholder-[#94A3B8]"
              />

              {/* Tag Pills & Adder */}
              <div className="flex flex-wrap items-center gap-1.5">
                <Tag className="w-3 h-3 text-[#94A3B8] mr-1" />
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#131C31] text-[#F59E0B] text-[10px] font-mono border border-[#253352]"
                  >
                    #{tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="text-[#94A3B8] hover:text-rose-400 ml-0.5"
                    >
                      ×
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="+ Add tag..."
                  className="bg-transparent text-[#94A3B8] text-xs font-mono px-2 py-0.5 focus:outline-none placeholder-[#94A3B8] w-24"
                />
              </div>

              {/* Live Writing Progress & Statistics Tracker */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#253352]/60 text-xs font-mono">
                <div className="flex items-center gap-3">
                  {/* Live Word Counter */}
                  <div className="flex items-center gap-1.5 text-xs text-[#F8FAFC]">
                    <PenTool className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span className="font-bold text-sm text-[#F59E0B]">{wordCount.toLocaleString()}</span>
                    <span className="text-[10px] text-[#94A3B8] uppercase font-semibold">words</span>
                  </div>

                  <span className="text-[#253352]">/</span>

                  {/* Characters */}
                  <div className="text-[11px] text-[#94A3B8]">
                    <span>{charCount.toLocaleString()} chars</span>
                  </div>

                  <span className="text-[#253352]">/</span>

                  {/* Reading Time */}
                  <div className="flex items-center gap-1 text-[11px] text-[#94A3B8]">
                    <Clock className="w-3 h-3 text-[#94A3B8]" />
                    <span>~{readingTimeMinutes}m read</span>
                  </div>
                </div>

                {/* Writing Progress Goal Tracker */}
                <div className="flex items-center gap-2">
                  {writingGoal > 0 ? (
                    <div className="flex items-center gap-2 bg-[#131C31] border border-[#253352] px-2.5 py-1 rounded-xl">
                      <Target className="w-3 h-3 text-[#F59E0B]" />
                      <div className="w-20 sm:w-28 h-1.5 bg-[#253352] rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#F59E0B] transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.round((wordCount / writingGoal) * 100))}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-[#F8FAFC]">
                        {Math.round((wordCount / writingGoal) * 100)}%
                      </span>
                      <span className="text-[10px] text-[#94A3B8]">
                        ({wordCount}/{writingGoal})
                      </span>
                    </div>
                  ) : null}

                  {/* Goal Selector Toggle */}
                  <button
                    onClick={cycleWritingGoal}
                    className="px-2.5 py-1 rounded-xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/40 text-[#94A3B8] hover:text-[#F59E0B] text-[10px] uppercase font-bold flex items-center gap-1 transition-all"
                    title="Set writing goal (250, 500, 750, 1000, 1500 words)"
                  >
                    <Target className="w-3 h-3 text-[#F59E0B]" />
                    <span>{writingGoal > 0 ? `Goal: ${writingGoal}w` : 'Set Goal'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Dictate Mode Live Audio & Transcription Banner */}
            {isListening && (
              <div className="mx-8 mb-3 p-3.5 rounded-2xl bg-gradient-to-r from-[#131C31] via-[#1E293B] to-[#131C31] border border-[#F59E0B]/50 shadow-[0_4px_24px_rgba(245,158,11,0.12)] animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {/* Animated Audio Equalizer Bars */}
                    <div className="flex items-center gap-0.5 h-5 px-2 py-1 rounded-lg bg-[#0B1120] border border-[#253352]">
                      <span className="w-1 bg-[#F59E0B] rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-2" />
                      <span className="w-1 bg-[#F59E0B] rounded-full animate-[pulse_0.4s_ease-in-out_infinite_100ms] h-4" />
                      <span className="w-1 bg-[#F59E0B] rounded-full animate-[pulse_0.7s_ease-in-out_infinite_200ms] h-3" />
                      <span className="w-1 bg-[#F59E0B] rounded-full animate-[pulse_0.5s_ease-in-out_infinite_300ms] h-5" />
                      <span className="w-1 bg-[#F59E0B] rounded-full animate-[pulse_0.4s_ease-in-out_infinite_150ms] h-3.5" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                        <span className="text-[11px] font-bold uppercase font-mono tracking-wider text-[#F59E0B]">
                          Dictate Mode Active
                        </span>
                        <span className="text-[10px] font-mono text-[#94A3B8] hidden sm:inline">
                          // Streaming voice directly into note content
                        </span>
                      </div>
                      {interimText && (
                        <p className="text-xs font-mono text-[#F8FAFC] mt-0.5 line-clamp-1 italic">
                          "{interimText}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Dictation Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setContent((prev) => prev + '\n\n');
                        baseContentRef.current = content + '\n\n';
                      }}
                      className="px-2.5 py-1 rounded-xl bg-[#0B1120] hover:bg-[#1E293B] text-[#F8FAFC] border border-[#253352] text-[10px] font-mono uppercase font-bold flex items-center gap-1 transition-colors"
                      title="Insert a paragraph break"
                    >
                      <span>↵ New Line</span>
                    </button>

                    <button
                      onClick={stopSpeechRecognition}
                      className="px-3 py-1 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold text-xs uppercase font-mono flex items-center gap-1.5 shadow-md shadow-[#F59E0B]/20 transition-all"
                    >
                      <Square className="w-3 h-3 fill-black" />
                      <span>Stop Dictating</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Dictate Error Notification Banner */}
            {dictateError && (
              <div className="mx-8 mb-3 p-3 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-xs text-rose-300 flex items-center justify-between gap-3 animate-in fade-in duration-150">
                <div className="flex items-center gap-2">
                  <span className="font-bold uppercase text-[10px] font-mono bg-rose-500/20 text-rose-400 px-2 py-0.5 rounded-lg">Dictate Error</span>
                  <span>{dictateError}</span>
                </div>
                <button
                  onClick={() => setDictateError(null)}
                  className="text-rose-400 hover:text-white text-xs px-2 py-0.5"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Quick-Start Template Banner if note is fresh / placeholder */}
            {(!content || content.includes('# Untitled Thought') || content.trim().length === 0) && (
              <div className="mx-8 mb-3 p-3.5 rounded-2xl bg-[#131C31] border border-[#253352] shadow-lg animate-in fade-in duration-200">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <LayoutTemplate className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#F8FAFC] font-mono">
                      Quick-Start with Pre-defined Template
                    </span>
                  </div>
                  {onOpenTemplates && (
                    <button
                      onClick={onOpenTemplates}
                      className="text-[10px] font-mono uppercase text-[#F59E0B] hover:underline flex items-center gap-1 font-bold"
                    >
                      <span>Browse All Templates</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {/* Daily Meeting Tile */}
                  <button
                    onClick={() => handleApplyQuickTemplate('daily-meeting')}
                    className="p-2.5 rounded-xl bg-[#0B1120] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/50 text-left transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-5 h-5 rounded-lg bg-[#F59E0B]/10 flex items-center justify-center text-[#F59E0B]">
                        <Calendar className="w-3 h-3" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-tight text-[#F8FAFC] group-hover:text-[#F59E0B]">
                        Daily Meeting
                      </span>
                    </div>
                    <p className="text-[10px] text-[#94A3B8] line-clamp-1 font-mono">
                      Standup syncs, blockers & commitments
                    </p>
                  </button>

                  {/* Project Plan Tile */}
                  <button
                    onClick={() => handleApplyQuickTemplate('project-plan')}
                    className="p-2.5 rounded-xl bg-[#0B1120] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/50 text-left transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-5 h-5 rounded-lg bg-[#F59E0B]/10 flex items-center justify-center text-[#F59E0B]">
                        <Briefcase className="w-3 h-3" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-tight text-[#F8FAFC] group-hover:text-[#F59E0B]">
                        Project Plan
                      </span>
                    </div>
                    <p className="text-[10px] text-[#94A3B8] line-clamp-1 font-mono">
                      Roadmap, OKRs & risk matrix
                    </p>
                  </button>

                  {/* Book Review Tile */}
                  <button
                    onClick={() => handleApplyQuickTemplate('book-review')}
                    className="p-2.5 rounded-xl bg-[#0B1120] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/50 text-left transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-5 h-5 rounded-lg bg-[#F59E0B]/10 flex items-center justify-center text-[#F59E0B]">
                        <BookOpen className="w-3 h-3" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-tight text-[#F8FAFC] group-hover:text-[#F59E0B]">
                        Book Review
                      </span>
                    </div>
                    <p className="text-[10px] text-[#94A3B8] line-clamp-1 font-mono">
                      Core thesis, takeaways & critique
                    </p>
                  </button>
                </div>
              </div>
            )}

            {/* Editor & Preview Area */}
            <div className="flex-1 overflow-hidden flex px-8 pb-4">
              {editorMode !== 'preview' && (
                <div className={`h-full ${editorMode === 'split' ? 'w-1/2 pr-4 border-r border-[#253352]' : 'w-full'}`}>
                  <textarea
                    ref={editorTextareaRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onScroll={handleEditorScroll}
                    placeholder="Write anything in Markdown... (Use 1-click transformers on the right)"
                    className="w-full h-full bg-transparent text-[#F8FAFC] text-sm font-mono leading-relaxed resize-none focus:outline-none placeholder-[#94A3B8]"
                  />
                </div>
              )}

              {editorMode !== 'write' && (
                <div
                  ref={previewContainerRef}
                  onScroll={handleEditorScroll}
                  className={`h-full overflow-y-auto ${editorMode === 'split' ? 'w-1/2 pl-4' : 'w-full'} prose prose-invert max-w-none text-sm leading-relaxed text-[#F8FAFC]`}
                >
                  <ReactMarkdown>{content || '*Empty note preview*'}</ReactMarkdown>
                </div>
              )}
            </div>

            {/* Bottom Status Bar */}
            <div className="h-9 border-t border-[#253352] px-8 flex items-center justify-between text-[10px] font-mono text-[#94A3B8] uppercase tracking-wider bg-[#0B1120]">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-[#F8FAFC] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
                  <span className="text-[#F59E0B]">{wordCount.toLocaleString()}</span> words
                </span>
                <span>{charCount.toLocaleString()} characters</span>
                <span>{paragraphCount} paragraphs</span>
                <span>~{readingTimeMinutes} min read</span>
                {writingGoal > 0 && (
                  <span className="hidden md:inline-flex items-center gap-1 text-[#F59E0B]">
                    <Target className="w-3 h-3" />
                    <span>Goal: {wordCount}/{writingGoal} words ({Math.min(100, Math.round((wordCount / writingGoal) * 100))}%)</span>
                  </span>
                )}
                {isListening && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/40 text-[#F59E0B] font-bold text-[9px] animate-pulse">
                    <Mic className="w-2.5 h-2.5" />
                    <span>Streaming Voice</span>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleDownloadMarkdown()}
                  className="text-[#94A3B8] hover:text-[#F59E0B] flex items-center gap-1 transition-colors"
                  title="Download note as Markdown (.md)"
                >
                  <Download className="w-3 h-3 text-[#F59E0B]" />
                  <span>Download .md</span>
                </button>
                <span className="text-[#253352]">|</span>
                <span className="text-[#F59E0B]">Markdown Engine // Active</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
            <FileText className="w-12 h-12 text-[#94A3B8] opacity-40" />
            <h3 className="text-base font-bold uppercase text-[#F8FAFC]">No Note Selected</h3>
            <p className="text-xs text-[#94A3B8] max-w-sm">
              Select an existing note from the partition list or create a new structured note.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={onNewNote}
                className="px-4 py-2 rounded-2xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] text-[#F8FAFC] font-bold text-xs uppercase tracking-wider"
              >
                Blank Note
              </button>
              {onOpenTemplates && (
                <button
                  onClick={onOpenTemplates}
                  className="px-4 py-2 rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-[#F59E0B]/15"
                >
                  <LayoutTemplate className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Start from Template</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ---------------------------------------------------- */}
      {/* COLUMN 3: Multi-Layer AI Intelligence Panel */}
      {/* ---------------------------------------------------- */}
      {activeNote && (
        <div className="w-80 lg:w-96 border-l border-[#253352] bg-[#0B1120] flex flex-col shrink-0 overflow-hidden hidden xl:flex">
          {/* Header */}
          <div className="p-3.5 border-b border-[#253352] flex items-center justify-between bg-[#131C31]">
            <div className="flex items-center gap-2 text-[#F59E0B]">
              <Sparkles className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC] font-mono">
                Note Intelligence
              </span>
            </div>
            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="px-2.5 py-1 rounded-xl bg-[#253352] hover:bg-[#334466] text-[#F59E0B] text-[10px] font-mono uppercase font-bold flex items-center gap-1 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isAnalyzing ? 'animate-spin' : ''}`} />
              <span>{isAnalyzing ? 'Analyzing' : 'Refresh AI'}</span>
            </button>
          </div>

          {/* AI Panel Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* 1. Executive Summary */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#94A3B8] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#F59E0B]" />
                Executive Summary
              </span>
              <div className="p-3.5 rounded-2xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] leading-relaxed">
                {activeNote.analysis?.executiveSummary || (
                  <span className="text-[#94A3B8] italic">Click 'Refresh AI' to synthesize neural summary...</span>
                )}
              </div>
            </div>

            {/* 2. Key Insights */}
            {activeNote.analysis?.keyInsights && activeNote.analysis.keyInsights.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#94A3B8] flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#F59E0B]" />
                  Key Insights
                </span>
                <ul className="space-y-1.5 text-xs text-[#F8FAFC]">
                  {activeNote.analysis.keyInsights.map((insight, idx) => (
                    <li key={idx} className="p-2.5 rounded-xl bg-[#131C31] border border-[#253352] flex items-start gap-2">
                      <span className="text-[#F59E0B] font-bold">•</span>
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 3. Action Items */}
            {activeNote.analysis?.actionItems && activeNote.analysis.actionItems.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#94A3B8] flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5 text-[#F59E0B]" />
                  Extracted Action Items
                </span>
                <div className="space-y-1.5">
                  {activeNote.analysis.actionItems.map((act, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-[#131C31] border border-[#253352] flex items-center justify-between text-xs text-[#F8FAFC]">
                      <span className="truncate mr-2">{act}</span>
                      <button
                        onClick={() => {
                          onAddTask({
                            title: act,
                            priority: 'medium',
                            completed: false,
                            sourceNoteId: activeNote.id,
                            sourceNoteTitle: activeNote.title,
                          });
                        }}
                        className="px-2 py-0.5 rounded-lg bg-[#F59E0B] text-black font-bold text-[10px] font-mono uppercase shrink-0 transition-colors"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. One-Click AI Transformations */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#94A3B8]">
                1-Click Note Transformers
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'summarize', label: 'Summarize' },
                  { id: 'expand', label: 'Expand' },
                  { id: 'simplify', label: 'Simplify' },
                  { id: 'professional', label: 'Professional' },
                  { id: 'checklist', label: 'Checklist' },
                  { id: 'table', label: 'To Table' },
                  { id: 'study_notes', label: 'Study Notes' },
                  { id: 'eli10', label: 'ELI10' },
                ].map((tf) => (
                  <button
                    key={tf.id}
                    onClick={() => handleTransform(tf.id)}
                    className="py-2 px-2.5 rounded-xl bg-[#131C31] hover:bg-[#253352] text-[#F8FAFC] border border-[#253352] hover:border-[#F59E0B]/40 text-[10px] font-mono uppercase font-bold text-left transition-colors truncate"
                  >
                    / {tf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Ask This Note (Interactive Chat) */}
            <div className="space-y-2 pt-2 border-t border-[#253352]">
              <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#94A3B8] flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-[#F59E0B]" />
                Ask This Note
              </span>

              {noteChatHistory.length > 0 && (
                <div className="space-y-2 max-h-44 overflow-y-auto p-2.5 rounded-2xl bg-[#131C31] border border-[#253352]">
                  {noteChatHistory.map((msg, i) => (
                    <div
                      key={i}
                      className={`text-xs p-2.5 rounded-xl ${
                        msg.sender === 'user'
                          ? 'bg-[#253352] text-[#F59E0B] ml-4'
                          : 'bg-[#0B1120] text-[#F8FAFC] mr-2'
                      }`}
                    >
                      {msg.text}
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="text-[10px] text-[#94A3B8] font-mono uppercase tracking-wider animate-pulse">
                      Analyzing note context...
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleSendNoteChat} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={noteChatInput}
                  onChange={(e) => setNoteChatInput(e.target.value)}
                  placeholder="Ask a question about this note..."
                  className="flex-1 px-3 py-2 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#F59E0B]/60"
                />
                <button
                  type="submit"
                  disabled={!noteChatInput.trim() || isChatLoading}
                  className="p-2 rounded-xl bg-[#F59E0B] text-black font-bold disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Version History Modal */}
      {showVersions && activeNote && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131C31] border border-[#253352] rounded-3xl w-full max-w-xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-tight text-[#F8FAFC] flex items-center gap-2">
                <History className="w-4 h-4 text-[#F59E0B]" />
                Version History
              </h3>
              <button onClick={() => setShowVersions(false)} className="text-[#94A3B8] hover:text-white">
                ✕
              </button>
            </div>
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {activeNote.versions && activeNote.versions.length > 0 ? (
                activeNote.versions.map((ver) => (
                  <div key={ver.id} className="p-3.5 rounded-2xl bg-[#0B1120] border border-[#253352] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#F8FAFC]">{ver.title}</span>
                      <span className="text-[10px] font-mono text-[#94A3B8]">
                        {new Date(ver.savedAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8] line-clamp-2">{ver.content}</p>
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => {
                          setContent(ver.content);
                          setTitle(ver.title);
                          setShowVersions(false);
                        }}
                        className="px-3 py-1 rounded-xl bg-[#F59E0B] text-black text-[10px] font-bold font-mono uppercase"
                      >
                        Restore Snapshot
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-[#94A3B8] py-4 text-center">
                  Current version is the only recorded snapshot. Changes autosave automatically.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && activeNote && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-[#131C31] border border-rose-500/30 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-[#F8FAFC]">
                    Delete Note
                  </h3>
                  <p className="text-[10px] font-mono text-[#94A3B8]">
                    Destructive Action
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="text-[#94A3B8] hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-[#94A3B8] leading-relaxed">
              <p>
                Are you sure you want to permanently delete <strong className="text-[#F8FAFC]">"{activeNote.title || 'Untitled Thought'}"</strong>?
              </p>
              <p className="text-[11px] text-zinc-500">
                This note and its linked AI summaries will be removed from your database.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0B1120] hover:bg-[#1E293B] text-[#F8FAFC] border border-[#253352] text-xs font-mono font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  onDeleteNote(activeNote.id);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-rose-900/20"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Note</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
