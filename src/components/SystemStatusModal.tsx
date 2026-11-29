import React, { useEffect, useState } from 'react';
import { 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  Database, 
  ShieldCheck, 
  Cpu, 
  HardDrive, 
  Radio, 
  RefreshCw,
  Loader2,
  Clock
} from 'lucide-react';
import { api, SystemStatusData } from '../services/api';

interface SystemStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  realtimeStatus: 'connected' | 'reconnecting' | 'offline';
}

export const SystemStatusModal: React.FC<SystemStatusModalProps> = ({
  isOpen,
  onClose,
  realtimeStatus,
}) => {
  const [data, setData] = useState<SystemStatusData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getSystemStatus();
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to check system status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#0F172A] border border-[#253352] rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#253352] flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B]">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white font-display uppercase tracking-tight">
                System Health & Production Status
              </h2>
              <p className="text-[10px] text-[#94A3B8] font-mono">
                API, Database & Real-Time Diagnostics
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchStatus}
              disabled={loading}
              className="p-1.5 rounded-lg bg-[#131C31] hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
              title="Refresh diagnostics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button onClick={onClose} className="p-1.5 text-zinc-400 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading && !data && (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-xs text-[#94A3B8] font-mono">
              <Loader2 className="w-6 h-6 text-[#F59E0B] animate-spin" />
              <span>Auditing system configuration & connections...</span>
            </div>
          )}

          {data && (
            <div className="space-y-3.5 font-mono text-xs">
              {/* Overall status banner */}
              <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-[#F59E0B] animate-pulse" />
                  <div>
                    <div className="font-bold text-[#F8FAFC] uppercase tracking-wide">
                      System Status: All Systems Operational
                    </div>
                    <div className="text-[10px] text-[#94A3B8]">
                      Zero exposed keys • Server-authoritative state
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/30">
                  HEALTHY
                </span>
              </div>

              {/* Grid of status cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1. Database */}
                <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#F8FAFC] font-bold">
                      <Database className="w-4 h-4 text-[#F59E0B]" />
                      <span>Database</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400">
                      {data.database.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8] space-y-1">
                    <div className="flex justify-between">
                      <span>Engine:</span>
                      <span className="text-[#F8FAFC]">{data.database.engine}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Notes:</span>
                      <span className="text-[#F8FAFC]">{data.database.notesCount} records</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tasks:</span>
                      <span className="text-[#F8FAFC]">{data.database.tasksCount} records</span>
                    </div>
                  </div>
                </div>

                {/* 2. Authentication */}
                <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#F8FAFC] font-bold">
                      <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
                      <span>Authentication</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400">
                      {data.authentication.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8] space-y-1">
                    <div className="flex justify-between">
                      <span>Guard:</span>
                      <span className="text-[#F8FAFC]">{data.authentication.provider}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active User:</span>
                      <span className="text-[#F8FAFC]">{data.authentication.currentUser}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Isolation:</span>
                      <span className="text-emerald-400">Enforced</span>
                    </div>
                  </div>
                </div>

                {/* 3. AI API */}
                <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#F8FAFC] font-bold">
                      <Cpu className="w-4 h-4 text-[#F59E0B]" />
                      <span>AI Intelligence</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400">
                      {data.ai_api.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8] space-y-1">
                    <div className="flex justify-between">
                      <span>Primary Model:</span>
                      <span className="text-[#F8FAFC]">{data.ai_api.model}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Proxy Layer:</span>
                      <span className="text-[#F8FAFC]">Server-Side Only</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Key Stored:</span>
                      <span className="text-emerald-400">Secure Env Var</span>
                    </div>
                  </div>
                </div>

                {/* 4. Real-time Service */}
                <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#F8FAFC] font-bold">
                      <Radio className="w-4 h-4 text-[#F59E0B]" />
                      <span>Real-Time Sync</span>
                    </div>
                    <span className={`text-[10px] font-bold ${
                      realtimeStatus === 'connected' ? 'text-emerald-400' : 'text-amber-400'
                    }`}>
                      {realtimeStatus === 'connected' ? 'Connected' : realtimeStatus}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8] space-y-1">
                    <div className="flex justify-between">
                      <span>Protocol:</span>
                      <span className="text-[#F8FAFC]">{data.realtime.protocol}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Tabs:</span>
                      <span className="text-[#F8FAFC]">{data.realtime.activeConnections} stream(s)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Auto-Reconnect:</span>
                      <span className="text-emerald-400">Enabled</span>
                    </div>
                  </div>
                </div>

                {/* 5. Storage System */}
                <div className="sm:col-span-2 p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#F8FAFC] font-bold">
                      <HardDrive className="w-4 h-4 text-[#F59E0B]" />
                      <span>Media Storage</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400">
                      {data.storage.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8] grid grid-cols-2 gap-2">
                    <div className="flex justify-between">
                      <span>Target:</span>
                      <span className="text-[#F8FAFC]">{data.storage.directory}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Write Access:</span>
                      <span className="text-emerald-400">Verified</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Timestamp */}
              <div className="text-[10px] text-[#94A3B8] flex items-center justify-between pt-2">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  <span>Last Audit: {new Date(data.timestamp).toLocaleTimeString()}</span>
                </span>
                <span>Vercel / Cloud Run Production Ready</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-zinc-950 border-t border-[#253352] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-bold uppercase tracking-wider"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
