export type NoteCategory = 'Work' | 'Study' | 'Ideas' | 'Projects' | 'Research' | 'Personal' | 'General';

export interface NoteEntity {
  name: string;
  type: 'person' | 'project' | 'date' | 'technology' | 'location' | 'concept';
}

export interface NoteAnalysis {
  executiveSummary: string;
  keyInsights: string[];
  actionItems?: string[];
  entities?: NoteEntity[];
  topic?: string;
  subtopics?: string[];
  sentiment?: 'positive' | 'neutral' | 'analytical' | 'critical';
  importance?: 'high' | 'medium' | 'low';
  complexity?: 'beginner' | 'intermediate' | 'advanced';
  readingTimeMinutes: number;
  smartTags: string[];
  suggestedCategory?: NoteCategory;
  suggestedTitle?: string;
  relatedConcepts?: string[];
  lastAnalyzedAt?: string;
}

export interface NoteVersion {
  id: string;
  title: string;
  content: string;
  savedAt: string;
  summaryChange?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  tags: string[];
  isFavorite?: boolean;
  isPinned?: boolean;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
  analysis?: NoteAnalysis;
  versions?: NoteVersion[];
  relatedNoteIds?: string[];
  attachments?: {
    name: string;
    type: 'image' | 'pdf' | 'audio' | 'link';
    url: string;
    size?: string;
  }[];
}

export interface SmartTask {
  id: string;
  title: string;
  deadline?: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  sourceNoteId?: string;
  sourceNoteTitle?: string;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  mastered?: boolean;
  sourceNoteId?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

export interface DailyBrief {
  date: string;
  learnedYesterday: string[];
  revisitSuggestions: {
    noteId: string;
    title: string;
    reason: string;
  }[];
  unfinishedIdeas: {
    noteId?: string;
    title?: string;
    action?: string;
  }[];
  todayGoals?: string[];
  focusAreas?: string[];
  audioUrl?: string;
}

export interface KnowledgeMemoryItem {
  id: string;
  category: 'Skills' | 'Projects' | 'Education' | 'Ideas' | 'Research' | 'Personal Goals' | 'Technologies';
  title: string;
  details: string;
  confidence: number;
  associatedNoteIds: string[];
  lastUpdated: string;
}

export interface IdeaFusionItem {
  id: string;
  title: string;
  synopsis: string;
  sourceNoteA?: { id: string; title: string };
  sourceNoteB?: { id: string; title: string };
  sourceNotes?: { id: string; title: string; connection?: string }[];
  potentialApplications?: string[];
  suggestedNextSteps?: string[];
}

export interface KnowledgeGapItem {
  id: string;
  domain?: string;
  knownConcepts: string[];
  missingConcept: string;
  reason?: string;
  importance?: 'critical' | 'recommended' | 'optional';
  learningPlan?: string[];
  learningSteps?: string[];
}

export interface MeetingIntelligence {
  title: string;
  summary: string;
  actionItems: { task: string; assignee?: string; deadline?: string }[];
  decisions: string[];
  keyTopics: string[];
  sentiment?: string;
}

export interface DuplicateGroup {
  id: string;
  similarityScore: number;
  commonTopic: string;
  notes: { id: string; title: string; snippet: string }[];
  suggestedAction: 'merge' | 'archive_older' | 'link_together';
}

export interface GraphNode {
  id: string;
  name: string;
  category: string;
  val: number; // size
  type: 'note' | 'concept' | 'tag';
  noteId?: string;
  tags?: string[];
  summary?: string;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

export interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  relationship: string;
  strength: number;
}

export interface UserProfile {
  user_id?: string;
  name: string;
  full_name?: string;
  username?: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  location?: string;
  bio?: string;
  website?: string;
  profession?: string;
  avatar: string;
  avatar_url?: string;
  streakDays: number;
  totalNotes?: number;
  wordsCaptured: number;
  topicsExplored: number;
  knowledgeActivityScore: number;
  notesCreatedCount?: number;
  useCases?: string[];
  theme: 'dark' | 'light' | 'system';
  aiModel: string;
  created_at?: string;
  updated_at?: string;
}

export interface AskAnswerSource {
  noteId: string;
  title: string;
  snippet: string;
  category: string;
}

export interface AskAnswer {
  id: string;
  question: string;
  answer: string;
  sources: AskAnswerSource[];
  thinkingProcess?: string;
  timestamp: string;
}

export interface NoteTemplate {
  id: string;
  name: string;
  description: string;
  category: NoteCategory;
  tags: string[];
  icon: string;
  content: string;
  defaultTitle: string;
  isCustom?: boolean;
}
