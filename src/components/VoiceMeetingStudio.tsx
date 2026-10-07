import React, { useState, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Upload, 
  Sparkles, 
  Play, 
  Pause, 
  CheckSquare, 
  ArrowRight, 
  FileText, 
  Users, 
  Target, 
  RefreshCw,
  Layers,
  Save
} from 'lucide-react';
import { Note, MeetingIntelligence } from '../types';

interface VoiceMeetingStudioProps {
  onSaveAsNote: (note: Partial<Note>) => void;
  onNavigate: (view: string) => void;
}

export const VoiceMeetingStudio: React.FC<VoiceMeetingStudioProps> = ({
  onSaveAsNote,
  onNavigate,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [intelligence, setIntelligence] = useState<MeetingIntelligence | null>({
    title: 'Product Engineering Sync & Architecture Review',
    summary: 'Team aligned on React 19 migration, Suspense streaming boundaries, and Redis cache stampede protection with XFetch.',
    actionItems: [
      { task: 'Benchmark Flight payload size for lists > 500 items', assignee: 'Alex', deadline: 'Aug 28' },
      { task: 'Audit Redis key eviction policy and TTL distribution', assignee: 'Kishor', deadline: 'Aug 29' },
      { task: 'Prepare canary deployment dashboard', assignee: 'DevOps', deadline: 'Sept 2' }
    ],
    decisions: [
      'Approved immediate rollout of React 19 to staging',
      'Target production launch on September 5, 2026'
    ],
    keyTopics: ['Server Components', 'Redis Caching', 'Release Milestones', 'Performance Budgets'],
    sentiment: 'highly focused and execution-oriented'
  });

  const recognitionRef = useRef<any>(null);

  const toggleRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setNoticeMessage("Speech recognition is not supported in this browser. You can type or paste meeting transcripts manually.");
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let current = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          current += event.results[i][0].transcript;
        }
        setTranscript((prev) => (prev ? prev + ' ' + current : current));
      };

      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);

      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
    } catch (e) {
      console.error(e);
      setIsRecording(false);
    }
  };

  const handleProcessMeeting = async () => {
    if (!transcript.trim()) return;
    setIsProcessing(true);
    try {
      const res = await fetch('/api/ai/meeting-intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript }),
      });
      if (res.ok) {
        const data = await res.json();
        setIntelligence(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveToNotes = () => {
    if (!intelligence) return;
    const noteContent = `# ${intelligence.title}\n\n## Executive Summary\n${intelligence.summary}\n\n## Key Decisions\n${intelligence.decisions.map(d => `- ${d}`).join('\n')}\n\n## Action Items\n${intelligence.actionItems.map(a => `- [ ] **${a.task}** (Assignee: ${a.assignee || 'Unassigned'}, Due: ${a.deadline || 'TBD'})`).join('\n')}\n\n## Raw Transcript\n${transcript || '*Transcribed live via Voice Studio*'}`;

    onSaveAsNote({
      title: intelligence.title,
      content: noteContent,
      category: 'Work',
      tags: ['meeting', 'ai-transcription', ...intelligence.keyTopics],
    });
    onNavigate('notes');
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {noticeMessage && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono flex items-center justify-between animate-in fade-in duration-150">
          <span>{noticeMessage}</span>
          <button onClick={() => setNoticeMessage(null)} className="text-amber-300 hover:text-white px-2">
            ✕
          </button>
        </div>
      )}

      {/* Hero */}
      <div className="rounded-3xl bg-[#161618] border border-[#2A2A2C] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1FF00]/10 border border-[#D1FF00]/40 text-[#D1FF00] text-[10px] uppercase font-bold font-mono tracking-widest">
            <Mic className="w-3.5 h-3.5" />
            <span>Voice & Meeting Intelligence Studio</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#EDEDED]">
            Voice Capture & Meeting Intel
          </h1>
          <p className="text-xs sm:text-sm text-[#888888] max-w-xl leading-relaxed">
            Live audio dictation and meeting intelligence engine extracting decisions, tasks, assignees, and summaries straight into your notes.
          </p>
        </div>

        {/* Live Record Toggle Button */}
        <button
          onClick={toggleRecording}
          className={`px-6 py-3.5 rounded-2xl text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all ${
            isRecording
              ? 'bg-rose-600 text-white animate-pulse shadow-rose-600/30'
              : 'bg-[#D1FF00] hover:bg-[#bce600] text-black shadow-[#D1FF00]/10'
          }`}
        >
          {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span>{isRecording ? 'Stop Recording' : 'Start Live Dictation'}</span>
        </button>
      </div>

      {/* Transcript Input & Controls */}
      <div className="p-6 rounded-3xl bg-[#161618] border border-[#2A2A2C] space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#EDEDED] font-mono">
            Audio Transcript & Voice Buffer
          </h3>
          {isRecording && (
            <span className="text-xs font-mono text-rose-400 flex items-center gap-1.5 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> Live Listening
            </span>
          )}
        </div>

        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Speak into microphone or paste meeting transcript here (e.g. 'Alex suggested migrating to React 19 by Friday. Kishor will audit Redis caching. Launch target is Sept 5.')..."
          className="w-full h-32 p-4 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] text-xs sm:text-sm text-[#EDEDED] placeholder-[#888888] font-mono resize-none focus:outline-none focus:border-[#D1FF00]"
        />

        <div className="flex justify-end gap-3">
          <button
            onClick={handleProcessMeeting}
            disabled={isProcessing || !transcript.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#D1FF00] hover:bg-[#bce600] disabled:opacity-40 text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-[#D1FF00]/10 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{isProcessing ? 'Extracting Intelligence...' : 'Synthesize Meeting Intel'}</span>
          </button>
        </div>
      </div>

      {/* Synthesized Intelligence Results */}
      {intelligence && (
        <div className="p-6 sm:p-8 rounded-3xl bg-[#161618] border border-[#2A2A2C] space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#2A2A2C]">
            <div>
              <span className="text-[9px] px-2 py-0.5 rounded-full font-mono uppercase bg-[#2A2A2C] text-[#D1FF00] font-bold">
                Meeting Synthesis
              </span>
              <h2 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-[#EDEDED] mt-1">
                {intelligence.title}
              </h2>
            </div>

            <button
              onClick={handleSaveToNotes}
              className="px-4 py-2 rounded-xl bg-[#D1FF00] hover:bg-[#bce600] text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#D1FF00]/10 transition-all shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save As Note to Second Brain</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Summary & Decisions */}
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#D1FF00] font-bold tracking-wider">
                  Executive Summary
                </span>
                <p className="text-xs text-[#888888] leading-relaxed">{intelligence.summary}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#D1FF00] font-bold tracking-wider">
                  Key Decisions
                </span>
                <ul className="text-xs text-[#EDEDED] space-y-1">
                  {intelligence.decisions.map((dec, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-[#D1FF00] font-bold">•</span>
                      <span>{dec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action Items with Assignees */}
            <div className="p-4 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] space-y-3">
              <span className="text-[10px] font-mono uppercase text-[#D1FF00] font-bold tracking-wider flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5" />
                Action Items & Assignees
              </span>

              <div className="space-y-2">
                {intelligence.actionItems.map((act, i) => (
                  <div key={i} className="p-3 rounded-xl bg-[#161618] border border-[#2A2A2C] space-y-1">
                    <p className="text-xs font-bold text-[#EDEDED]">{act.task}</p>
                    <div className="flex items-center gap-3 text-[10px] font-mono text-[#888888]">
                      {act.assignee && (
                        <span className="flex items-center gap-1 text-[#D1FF00]">
                          <Users className="w-3 h-3" /> {act.assignee}
                        </span>
                      )}
                      {act.deadline && <span>Due {act.deadline}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
