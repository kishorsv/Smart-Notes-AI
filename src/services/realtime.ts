/**
 * Real-time event synchronization service using Server-Sent Events (SSE).
 * Handles persistent connection, exponential backoff reconnection, and event dispatching.
 */

export type RealtimeStatus = 'connected' | 'reconnecting' | 'offline';

export interface RealtimeEvent {
  type: string;
  data: any;
  timestamp: string;
}

export type RealtimeEventHandler = (event: RealtimeEvent) => void;
export type StatusChangeHandler = (status: RealtimeStatus) => void;

class RealtimeService {
  private eventSource: EventSource | null = null;
  private status: RealtimeStatus = 'offline';
  private eventListeners: Set<RealtimeEventHandler> = new Set();
  private statusListeners: Set<StatusChangeHandler> = new Set();
  private reconnectTimer: any = null;
  private retryAttempts: number = 0;
  private maxRetryDelay: number = 10000;
  private isExplicitlyClosed: boolean = false;
  private userId: string = 'user_kishor_01';

  public init(userId?: string) {
    if (userId) this.userId = userId;
    this.isExplicitlyClosed = false;
    this.connect();
  }

  public setUserId(userId: string) {
    if (this.userId !== userId) {
      this.userId = userId;
      if (this.eventSource) {
        this.reconnect();
      }
    }
  }

  private connect() {
    if (this.isExplicitlyClosed) return;
    if (this.eventSource) {
      try {
        this.eventSource.close();
      } catch (e) {
        // ignore
      }
      this.eventSource = null;
    }

    const token = localStorage.getItem('smart_auth_token') || '';
    const query = new URLSearchParams({
      userId: this.userId,
      token,
    });

    try {
      this.setStatus(this.retryAttempts === 0 ? 'connected' : 'reconnecting');
      this.eventSource = new EventSource(`/api/realtime/stream?${query.toString()}`);

      this.eventSource.onopen = () => {
        this.retryAttempts = 0;
        this.setStatus('connected');
      };

      this.eventSource.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          this.notifyEvent(payload);
        } catch (err) {
          console.warn('Failed to parse SSE payload:', err, e.data);
        }
      };

      this.eventSource.onerror = () => {
        if (this.eventSource) {
          this.eventSource.close();
          this.eventSource = null;
        }
        this.setStatus('reconnecting');
        this.scheduleReconnect();
      };
    } catch (err) {
      console.warn('Error instantiating EventSource:', err);
      this.setStatus('offline');
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.isExplicitlyClosed) return;

    this.retryAttempts++;
    // Exponential backoff with jitter: 1s, 2s, 4s, up to 10s
    const delay = Math.min(1000 * Math.pow(1.5, this.retryAttempts) + Math.random() * 500, this.maxRetryDelay);

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  public reconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.retryAttempts = 0;
    this.connect();
  }

  public close() {
    this.isExplicitlyClosed = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.setStatus('offline');
  }

  private setStatus(newStatus: RealtimeStatus) {
    if (this.status !== newStatus) {
      this.status = newStatus;
      this.statusListeners.forEach((fn) => {
        try {
          fn(newStatus);
        } catch (e) {
          console.error('Error in realtime status listener:', e);
        }
      });
    }
  }

  public getStatus(): RealtimeStatus {
    return this.status;
  }

  public onEvent(handler: RealtimeEventHandler): () => void {
    this.eventListeners.add(handler);
    return () => {
      this.eventListeners.delete(handler);
    };
  }

  public onStatusChange(handler: StatusChangeHandler): () => void {
    this.statusListeners.add(handler);
    handler(this.status);
    return () => {
      this.statusListeners.delete(handler);
    };
  }

  private notifyEvent(event: RealtimeEvent) {
    this.eventListeners.forEach((handler) => {
      try {
        handler(event);
      } catch (e) {
        console.error('Error handling realtime event:', e);
      }
    });
  }
}

export const realtime = new RealtimeService();
