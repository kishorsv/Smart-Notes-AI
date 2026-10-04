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

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : endpoint;
    const mergedOptions: RequestInit = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...(options.headers || {}),
      },
    };

    try {
      const response = await fetch(url, mergedOptions);
      const json = await response.json();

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
      console.error(`API Error on [${options.method || 'GET'} ${endpoint}]:`, err.message);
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
  // SYSTEM & DIAGNOSTICS
  // ----------------------------------------------------------------
  public async getSystemStatus(): Promise<SystemStatusData> {
    return this.request<SystemStatusData>('/api/system/status');
  }
}

export const api = new ApiService();
