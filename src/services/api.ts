/**
 * Centralized, production-grade API Client for Smart Notes AI
 * Handles authentication headers, error normalization, request caching, and server communication.
 */
import { Note, SmartTask, UserProfile } from '../types';

export interface ApiResponse<T = any> {
  success: boolean;
  data: T | null;
  error: {
    code: string;
    message: string;
  } | null;
}

export interface SystemStatusData {
  status: string;
  timestamp: string;
  database: {
    status: string;
    engine: string;
    notesCount: number;
    tasksCount: number;
    profilesCount: number;
  };
  authentication: {
    status: string;
    provider: string;
    currentUser: string;
  };
  ai_api: {
    status: string;
    model: string;
    multimodal: boolean;
    hasApiKey: boolean;
  };
  storage: {
    status: string;
    type: string;
    directory: string;
    writable: boolean;
  };
  realtime: {
    status: string;
    protocol: string;
    activeConnections: number;
  };
}

class ApiService {
  private token: string | null = null;
  private userId: string = 'user_kishor_01';

  constructor() {
    this.token = localStorage.getItem('smart_auth_token');
    const savedUser = localStorage.getItem('smart_user_profile');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed.user_id) this.userId = parsed.user_id;
      } catch (e) {
        console.warn('Failed to parse saved user for userId:', e);
      }
    }
  }

  public setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('smart_auth_token', token);
    } else {
      localStorage.removeItem('smart_auth_token');
    }
  }

  public setUserId(id: string) {
    this.userId = id;
  }

  public getUserId(): string {
    return this.userId;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-user-id': this.userId,
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  private authListeners: Set<() => void> = new Set();

  public onSessionExpired(callback: () => void): () => void {
    this.authListeners.add(callback);
    return () => this.authListeners.delete(callback);
  }

  private notifySessionExpired() {
    this.authListeners.forEach((fn) => {
      try {
        fn();
      } catch (e) {
        console.error('Error in auth listener:', e);
      }
    });
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, timeoutMs: number = 25000): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : endpoint;
    const controller = new AbortController();
    const timeoutTimer = setTimeout(() => controller.abort(), timeoutMs);

    const mergedOptions: RequestInit = {
      ...options,
      signal: options.signal || controller.signal,
      headers: {
        ...this.getHeaders(),
        ...(options.headers || {}),
      },
    };

    try {
      const response = await fetch(url, mergedOptions);
      clearTimeout(timeoutTimer);

      if (response.status === 401) {
        this.notifySessionExpired();
      }

      let json: any;
      const text = await response.text();
      try {
        json = text ? JSON.parse(text) : {};
      } catch {
        json = { error: { message: `Server returned unexpected format (HTTP ${response.status})` } };
      }

      if (!response.ok) {
        const errorMsg = json.error?.message || json.error || `Request failed with status ${response.status}`;
        throw new Error(errorMsg);
      }

      // If wrapped in { success: true, data: ... }
      if (json && typeof json === 'object' && 'data' in json && 'success' in json) {
        return json.data as T;
      }

      return json as T;
    } catch (err: any) {
      clearTimeout(timeoutTimer);
      if (err.name === 'AbortError') {
        throw new Error('Request timed out. Please check your network and try again.');
      }
      console.warn(`API Error on [${options.method || 'GET'} ${endpoint}]:`, err.message);
      throw err;
    }
  }

  // ----------------------------------------------------------------
  // AUTHENTICATION
  // ----------------------------------------------------------------
  public async getCurrentUser(): Promise<{ user: any; profile: UserProfile }> {
    return this.request('/api/auth/me');
  }

  public async login(email: string, password?: string): Promise<{ token: string; user: any; profile: UserProfile }> {
    const res = await this.request<{ token: string; user: any; profile: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token) {
      this.setToken(res.token);
    }
    if (res.profile?.user_id) {
      this.setUserId(res.profile.user_id);
    }
    return res;
  }

  public async signup(name: string, email: string, password?: string): Promise<{ token: string; user: any; profile: UserProfile }> {
    const res = await this.request<{ token: string; user: any; profile: UserProfile }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    if (res.token) {
      this.setToken(res.token);
    }
    if (res.profile?.user_id) {
      this.setUserId(res.profile.user_id);
    }
    return res;
  }

  public async logout(): Promise<void> {
    try {
      await this.request('/api/auth/logout', { method: 'POST' });
    } finally {
      this.setToken(null);
    }
  }

  // ----------------------------------------------------------------
  // NOTES CRUD
  // ----------------------------------------------------------------
  public async getNotes(params?: { category?: string; tag?: string; search?: string; sort?: string; order?: 'asc' | 'desc' }): Promise<Note[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'All') query.append('category', params.category);
    if (params?.tag) query.append('tag', params.tag);
    if (params?.search) query.append('search', params.search);
    if (params?.sort) query.append('sort', params.sort);
    if (params?.order) query.append('order', params.order);

    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<Note[]>(`/api/notes${qs}`);
  }

  public async getNote(id: string): Promise<Note> {
    return this.request<Note>(`/api/notes/${id}`);
  }

  public async createNote(note: Partial<Note>): Promise<Note> {
    return this.request<Note>('/api/notes', {
      method: 'POST',
      body: JSON.stringify(note),
    });
  }

  public async updateNote(id: string, updates: Partial<Note>): Promise<Note> {
    return this.request<Note>(`/api/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  public async deleteNote(id: string): Promise<{ id: string }> {
    return this.request<{ id: string }>(`/api/notes/${id}`, {
      method: 'DELETE',
    });
  }

  // ----------------------------------------------------------------
  // TASKS CRUD
  // ----------------------------------------------------------------
  public async getTasks(): Promise<SmartTask[]> {
    return this.request<SmartTask[]>('/api/tasks');
  }

  public async createTask(task: Partial<SmartTask>): Promise<SmartTask> {
    return this.request<SmartTask>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });
  }

  public async updateTask(id: string, updates: Partial<SmartTask>): Promise<SmartTask> {
    return this.request<SmartTask>(`/api/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  public async deleteTask(id: string): Promise<{ id: string }> {
    return this.request<{ id: string }>(`/api/tasks/${id}`, {
      method: 'DELETE',
    });
  }

  // ----------------------------------------------------------------
  // USER PROFILE & PHOTO
  // ----------------------------------------------------------------
  public async getProfile(): Promise<UserProfile> {
    const res = await this.request<{ profile: UserProfile }>('/api/profile');
    return res.profile || (res as any);
  }

  public async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    const res = await this.request<{ profile: UserProfile }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
    return res.profile || (res as any);
  }

  public async uploadAvatar(imageBase64: string, mimeType: string, fileName?: string): Promise<{ avatar_url: string; profile: UserProfile }> {
    return this.request<{ avatar_url: string; profile: UserProfile }>('/api/profile/avatar', {
      method: 'POST',
      body: JSON.stringify({
        imageBase64,
        mimeType,
        fileName,
        userId: this.userId,
      }),
    });
  }

  public async removeAvatar(): Promise<{ avatar_url: string; profile: UserProfile }> {
    return this.request<{ avatar_url: string; profile: UserProfile }>(`/api/profile/avatar?userId=${encodeURIComponent(this.userId)}`, {
      method: 'DELETE',
    });
  }

  // ----------------------------------------------------------------
  // AI COGNITIVE SERVICES
  // ----------------------------------------------------------------
  public async analyzeNote(title: string, content: string): Promise<any> {
    return this.request('/api/ai/analyze-note', {
      method: 'POST',
      body: JSON.stringify({ title, content }),
    });
  }

  public async askNotes(query: string, notes: any[], enableThinking = false): Promise<any> {
    return this.request('/api/ai/ask-notes', {
      method: 'POST',
      body: JSON.stringify({ query, notes, enableThinking }),
    }, 30000);
  }

  public async noteChat(note: any, message: string, history: any[] = []): Promise<any> {
    return this.request('/api/ai/note-chat', {
      method: 'POST',
      body: JSON.stringify({ note, message, history }),
    });
  }

  public async transformNote(content: string, transformType: string, title = ''): Promise<any> {
    return this.request('/api/ai/transform', {
      method: 'POST',
      body: JSON.stringify({ content, transformType, title }),
    });
  }

  public async imageToNote(imageBase64: string, mimeType: string): Promise<any> {
    return this.request('/api/ai/image-to-note', {
      method: 'POST',
      body: JSON.stringify({ imageBase64, mimeType }),
    });
  }

  public async generateStudyMaterials(noteTitle: string, content: string, mode: 'flashcards' | 'quiz'): Promise<any> {
    return this.request('/api/ai/study-materials', {
      method: 'POST',
      body: JSON.stringify({ noteTitle, content, mode }),
    });
  }

  public async processMeeting(transcript: string, meetingTitle: string): Promise<any> {
    return this.request('/api/ai/meeting-intelligence', {
      method: 'POST',
      body: JSON.stringify({ transcript, meetingTitle }),
    });
  }

  public async getIdeaFusion(notes: any[]): Promise<any> {
    return this.request('/api/ai/idea-fusion', {
      method: 'POST',
      body: JSON.stringify({ notes }),
    });
  }

  public async getKnowledgeGaps(notes: any[]): Promise<any> {
    return this.request('/api/ai/knowledge-gaps', {
      method: 'POST',
      body: JSON.stringify({ notes }),
    });
  }

  // ----------------------------------------------------------------
  // SYSTEM & DIAGNOSTICS
  // ----------------------------------------------------------------
  public async getSystemStatus(): Promise<SystemStatusData> {
    return this.request<SystemStatusData>('/api/system/status');
  }
}

export const api = new ApiService();
