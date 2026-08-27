import React, { useState } from 'react';
import { Task, Priority } from '../types';
import { TaskItem } from './TaskItem';
import { formatReadableDate, parseStringToDate, formatDateToString, getTodayString } from '../utils/dateUtils';
import { ChevronLeft, ChevronRight, Calendar, Plus, CheckCircle2, XCircle, Sparkles, Clock, ArrowRight, X } from 'lucide-react';

interface DailyViewProps {
  selectedDate: string; // YYYY-MM-DD
  onDateChange: (newDate: string) => void;
  tasks: Task[];
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onQuickAddTask: (task: Omit<Task, 'id'>) => void;
  onToggleSubtask?: (taskId: string, subtaskId: string) => void;
}

export const DailyView: React.FC<DailyViewProps> = ({
  selectedDate,
  onDateChange,
  tasks,
  onToggleStatus,
  onDelete,
  onEdit,
  onQuickAddTask,
  onToggleSubtask
}) => {
  const [quickTitle, setQuickTitle] = useState('');
  const [quickTime, setQuickTime] = useState('');
  const [quickPriority, setQuickPriority] = useState<Priority>('medium');
  const [showGuide, setShowGuide] = useState(() => {
    try {
      const dismissed = localStorage.getItem('my_daily_planner_guide_dismissed_v1');
      return dismissed !== 'true';
    } catch {
      return true;
    }
  });

  const handleDismissGuide = () => {
    setShowGuide(false);
    try {
      localStorage.setItem('my_daily_planner_guide_dismissed_v1', 'true');
    } catch (e) {
      console.error(e);
    }
  };

  const dailyTasks = tasks.filter(t => t.date === selectedDate);
  const completedCount = dailyTasks.filter(t => t.completed).length;
  const incompleteCount = dailyTasks.filter(t => !t.completed).length;

  const handlePrevDay = () => {
    const d = parseStringToDate(selectedDate);
    d.setDate(d.getDate() - 1);
    onDateChange(formatDateToString(d));
  };

  const handleNextDay = () => {
    const d = parseStringToDate(selectedDate);
    d.setDate(d.getDate() + 1);
    onDateChange(formatDateToString(d));
  };

  const handleGoToday = () => {
    onDateChange(getTodayString());
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    onQuickAddTask({
      title: quickTitle.trim(),
      date: selectedDate,
      completed: false,
      priority: quickPriority,
      category: 'Personal',
      time: quickTime.trim() || undefined
    });

    setQuickTitle('');
    setQuickTime('');
  };

  const isToday = selectedDate === getTodayString();

  return (
    <div id="daily-view-container" className="space-y-6 animate-in fade-in duration-300">
      
      {/* Onboarding Tutorial Guide (Dismissible) */}
      {showGuide && (
        <div className="bg-gradient-to-r from-zinc-900 to-zinc-800 text-white rounded-2xl p-5 shadow-lg border border-zinc-700 animate-in slide-in-from-top-4 duration-300 relative overflow-hidden">
          <div className="absolute right-3 top-3">
            <button
              type="button"
              onClick={handleDismissGuide}
              className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-850 transition-colors"
              title="Dismiss Guide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-emerald-400">
              Daily Planner Walkthrough
            </h3>
          </div>

          <p className="text-xs text-zinc-300 max-w-2xl mb-4 leading-relaxed font-sans">
            Welcome! This minimalist daily, weekly, and monthly planner makes scheduling effortless. Here are 3 tips to get started:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-zinc-800/60 p-3 rounded-xl border border-zinc-750">
              <span className="text-[10px] font-mono font-bold text-emerald-400 block mb-1">STEP 01 • JOT IT DOWN</span>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                Use the <strong className="text-white">Quick Add</strong> bar below or click <strong className="text-white">+ Add Task</strong> in the header to list your daily runs, meetings, or family chores.
              </p>
            </div>
            <div className="bg-zinc-800/60 p-3 rounded-xl border border-zinc-750">
              <span className="text-[10px] font-mono font-bold text-emerald-400 block mb-1">STEP 02 • SUBTASK CHECKLIST</span>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                Break major tasks down into smaller steps! Edit a task to add <strong className="text-white">subtasks</strong>, and check them off directly in your list.
              </p>
            </div>
            <div className="bg-zinc-800/60 p-3 rounded-xl border border-zinc-750">
              <span className="text-[10px] font-mono font-bold text-emerald-400 block mb-1">STEP 03 • TAKE IT ON MOBILE</span>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                Tap the pulsing <strong className="text-white">Install App</strong> button in the header. Pin it to your iOS or Android home screen for immediate full-screen convenience!
              </p>
            </div>
          </div>
          
          <div className="mt-4 pt-3 border-t border-zinc-850 flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-400">Simple • Offline-First • Standalone Mobile PWA</span>
            <button
              type="button"
              onClick={handleDismissGuide}
              className="text-xs font-mono font-bold text-white underline hover:text-emerald-400 cursor-pointer"
            >
              Dismiss and start planning →
            </button>
          </div>
        </div>
      )}

      {/* Date Navigation Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevDay}
              className="p-2 rounded-xl bg-zinc-100 hover:bg-black hover:text-white transition-colors text-zinc-700"
              title="Previous Day"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNextDay}
              className="p-2 rounded-xl bg-zinc-100 hover:bg-black hover:text-white transition-colors text-zinc-700"
              title="Next Day"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg sm:text-xl font-bold text-zinc-900">
                {formatReadableDate(selectedDate)}
              </h2>
              {isToday && (
                <span className="bg-black text-white text-[10px] font-mono px-2 py-0.5 rounded-md uppercase font-bold tracking-wider">
                  Today
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 font-mono mt-0.5">
              {dailyTasks.length} {dailyTasks.length === 1 ? 'task' : 'tasks'} scheduled • {completedCount} completed (Green Check) • {incompleteCount} pending (Red Cross)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {!isToday && (
            <button
              type="button"
              onClick={handleGoToday}
              className="px-3 py-1.5 rounded-xl border border-zinc-300 text-xs font-bold text-zinc-700 hover:bg-zinc-100 transition-colors font-mono"
            >
              Go to Today
            </button>
          )}

          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && onDateChange(e.target.value)}
              className="pl-9 pr-3 py-1.5 rounded-xl bg-zinc-100 border border-zinc-200 text-xs font-mono font-bold text-zinc-800 cursor-pointer focus:ring-2 focus:ring-black focus:outline-hidden"
              title="Pick Date"
            />
          </div>
        </div>
      </div>

      {/* Daily Progress & Motivation Widget */}
      {dailyTasks.length > 0 && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs animate-in fade-in zoom-in-95 duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider block">
                Today's Momentum Tracker
              </span>
              <h3 className="font-display text-xs sm:text-sm font-bold text-zinc-800 mt-0.5">
                {completedCount === 0 && "Fresh start! Let's conquer your first task of the day! 🔥"}
                {completedCount > 0 && incompleteCount > 0 && "Awesome! You're making progress. Step by step, keep going! 🌟"}
                {completedCount > 0 && incompleteCount === 0 && "Spectacular! You've checked off every single item for today! 🎉"}
              </h3>
            </div>
            <span className="text-xs font-mono font-bold bg-zinc-100 text-zinc-800 px-2.5 py-1 rounded-lg border border-zinc-200 self-start sm:self-auto shrink-0">
              {Math.round((completedCount / dailyTasks.length) * 100)}% Complete
            </span>
          </div>
          
          {/* Progress Bar Container */}
          <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden border border-zinc-200/60">
            <div
              className="bg-black h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(completedCount / dailyTasks.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Quick Inline Add Task Box */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-xs">
        <form onSubmit={handleQuickSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1">
            <Plus className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder={`Add a personal task for ${isToday ? 'today' : 'this day'}... (Press Enter to save)`}
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-black placeholder:text-zinc-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-28 shrink-0">
              <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
              <input
                type="text"
                placeholder="Time (opt)"
                value={quickTime}
                onChange={(e) => setQuickTime(e.target.value)}
                className="w-full pl-8 pr-2 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-black"
              />
            </div>

            <select
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as Priority)}
              className="px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-bold uppercase text-zinc-800 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-black"
              title="Priority"
            >
              <option value="low">Low</option>
              <option value="medium">Med</option>
              <option value="high">High</option>
            </select>

            <button
              type="submit"
              disabled={!quickTitle.trim()}
              className="px-4 py-2.5 rounded-xl bg-black text-white text-xs font-bold uppercase tracking-wider shrink-0 disabled:opacity-30 hover:bg-zinc-800 transition-all shadow-xs"
            >
              Add
            </button>
          </div>
        </form>
      </div>

      {/* Task List Section */}
      <div className="space-y-3">
        {dailyTasks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-zinc-300 p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mx-auto mb-3 text-zinc-400">
              <Calendar className="w-6 h-6 stroke-[1.5px]" />
            </div>
            <h3 className="font-display text-base font-bold text-zinc-800">
              No tasks scheduled for this date
            </h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1 mb-4">
              Use the quick addition bar above to jot down your personal errands, meetings, or fitness targets.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {dailyTasks.map(task => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleStatus={onToggleStatus}
                onDelete={onDelete}
                onEdit={onEdit}
                onToggleSubtask={onToggleSubtask}
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
