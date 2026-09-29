import React, { useState } from 'react';
import { 
  CheckSquare, 
  Calendar, 
  Clock, 
  ArrowRight, 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle, 
  Filter,
  FileText
} from 'lucide-react';
import { SmartTask } from '../types';

interface TasksViewProps {
  tasks: SmartTask[];
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onAddTask: (task: Omit<SmartTask, 'id' | 'createdAt'>) => void;
  onSelectNote: (noteId: string) => void;
  onNavigate: (view: string) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onToggleTask,
  onDeleteTask,
  onAddTask,
  onSelectNote,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('pending');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask({
      title: newTaskTitle.trim(),
      priority: newTaskPriority,
      deadline: newTaskDeadline.trim() || undefined,
      completed: false,
    });
    setNewTaskTitle('');
    setNewTaskDeadline('');
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const pendingCount = tasks.filter((t) => !t.completed).length;

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header Bento Tile */}
      <div className="rounded-3xl bg-[#161618] border border-[#2A2A2C] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1FF00]/10 border border-[#D1FF00]/40 text-[#D1FF00] text-[10px] uppercase font-bold font-mono tracking-widest">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Autonomous Action Extraction</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#EDEDED]">
            Smart Task Engine
          </h1>
          <p className="text-xs sm:text-sm text-[#888888] max-w-xl leading-relaxed">
            Tasks automatically extracted from your notes, meetings, and voice captures with deadlines and origin backlinks.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2C] text-center min-w-[140px]">
          <span className="text-[10px] font-mono text-[#888888] uppercase tracking-widest block">Pending Queue</span>
          <p className="text-4xl font-bold font-mono text-[#D1FF00] mt-1">{pendingCount}</p>
        </div>
      </div>

      {/* Quick Add Task Form */}
      <form onSubmit={handleCreateTask} className="p-2.5 rounded-2xl bg-[#161618] border border-[#2A2A2C] flex flex-col sm:flex-row items-center gap-2.5 shadow-xl">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Add an action item (e.g. 'Complete benchmark tests by Friday')..."
          className="flex-1 px-4 py-2 bg-transparent text-xs sm:text-sm text-[#EDEDED] placeholder-[#888888] focus:outline-none w-full"
        />

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={newTaskPriority}
            onChange={(e) => setNewTaskPriority(e.target.value as any)}
            className="px-3 py-2 bg-[#0A0A0B] border border-[#2A2A2C] rounded-xl text-xs font-mono text-[#EDEDED] focus:outline-none"
          >
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <input
            type="text"
            value={newTaskDeadline}
            onChange={(e) => setNewTaskDeadline(e.target.value)}
            placeholder="Due date/time"
            className="px-3 py-2 bg-[#0A0A0B] border border-[#2A2A2C] rounded-xl text-xs font-mono text-[#EDEDED] placeholder-[#888888] w-28 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!newTaskTitle.trim()}
            className="px-4 py-2 bg-[#D1FF00] hover:bg-[#bce600] disabled:opacity-40 text-black rounded-xl text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-all"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Add Task</span>
          </button>
        </div>
      </form>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between border-b border-[#2A2A2C] pb-3">
        <div className="flex items-center gap-2">
          {(['pending', 'completed', 'all'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono uppercase tracking-wider transition-colors ${
                filter === f
                  ? 'bg-[#D1FF00] text-black shadow-sm'
                  : 'text-[#888888] hover:text-[#EDEDED] bg-[#161618]'
              }`}
            >
              {f} ({f === 'all' ? tasks.length : tasks.filter((t) => (f === 'completed' ? t.completed : !t.completed)).length})
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-2.5">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#888888] space-y-2 bg-[#161618] rounded-3xl border border-[#2A2A2C]">
            <CheckSquare className="w-10 h-10 mx-auto text-[#888888] opacity-50" />
            <p className="text-sm text-[#EDEDED] font-bold uppercase">No tasks in this partition.</p>
            <p>Smart Notes AI detects and extracts action items automatically from your notes.</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 group ${
                task.completed
                  ? 'bg-[#161618]/40 border-[#2A2A2C] opacity-50'
                  : 'bg-[#161618] hover:border-[#D1FF00]/40 border-[#2A2A2C]'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => onToggleTask(task.id)}
                  className="mt-1 h-4 w-4 rounded border-[#2A2A2C] text-[#D1FF00] focus:ring-0 cursor-pointer accent-[#D1FF00]"
                />
                <div className="space-y-1 min-w-0">
                  <p className={`text-xs sm:text-sm font-semibold ${task.completed ? 'line-through text-[#888888]' : 'text-[#EDEDED]'}`}>
                    {task.title}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                    <span className={`px-2 py-0.5 rounded-full uppercase font-bold ${
                      task.priority === 'high' 
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                        : task.priority === 'medium' ? 'bg-[#D1FF00]/10 text-[#D1FF00] border border-[#D1FF00]/30' : 'bg-[#2A2A2C] text-[#888888]'
                    }`}>
                      {task.priority}
                    </span>

                    {task.deadline && (
                      <span className="text-[#EDEDED] flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#D1FF00]" />
                        Due {task.deadline}
                      </span>
                    )}

                    {task.sourceNoteId && (
                      <button
                        onClick={() => {
                          onSelectNote(task.sourceNoteId!);
                          onNavigate('notes');
                        }}
                        className="text-[#D1FF00] hover:underline flex items-center gap-1"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Origin: {task.sourceNoteTitle || 'Note'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={() => onDeleteTask(task.id)}
                className="p-1.5 text-[#888888] hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
