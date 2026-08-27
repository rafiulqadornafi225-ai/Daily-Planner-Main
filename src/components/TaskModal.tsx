import React, { useState, useEffect } from 'react';
import { Task, Priority } from '../types';
import { X, Calendar, Clock, Tag, FileText, CheckCircle2, XCircle, Check } from 'lucide-react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: Omit<Task, 'id'>, existingId?: string) => void;
  initialDate?: string;
  taskToEdit?: Task | null;
}

const COMMON_CATEGORIES = ['Work', 'Personal', 'Fitness', 'Study', 'Health', 'Finance', 'Errands', 'Other'];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialDate,
  taskToEdit
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState('Personal');
  const [customCategory, setCustomCategory] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [completed, setCompleted] = useState(false);
  const [subtasks, setSubtasks] = useState<{ id: string; title: string; completed: boolean }[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDate(taskToEdit.date);
      setPriority(taskToEdit.priority);
      if (COMMON_CATEGORIES.includes(taskToEdit.category)) {
        setCategory(taskToEdit.category);
        setCustomCategory('');
      } else {
        setCategory('Other');
        setCustomCategory(taskToEdit.category);
      }
      setTime(taskToEdit.time || '');
      setNotes(taskToEdit.notes || '');
      setCompleted(taskToEdit.completed);
      setSubtasks(taskToEdit.subtasks || []);
    } else {
      setTitle('');
      setDate(initialDate || new Date().toISOString().split('T')[0]);
      setPriority('medium');
      setCategory('Personal');
      setCustomCategory('');
      setTime('');
      setNotes('');
      setCompleted(false);
      setSubtasks([]);
    }
    setNewSubtaskTitle('');
  }, [taskToEdit, initialDate, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;

    const finalCategory = category === 'Other' && customCategory.trim() 
      ? customCategory.trim() 
      : category;

    onSave(
      {
        title: title.trim(),
        date,
        priority,
        category: finalCategory,
        time: time.trim() || undefined,
        notes: notes.trim() || undefined,
        completed,
        subtasks: subtasks.length > 0 ? subtasks : undefined
      },
      taskToEdit?.id
    );
    onClose();
  };

  return (
    <div id="task-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div id="task-modal-card" className="relative w-full max-w-lg bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-zinc-50">
          <h3 className="font-display text-lg font-bold text-zinc-900">
            {taskToEdit ? 'Edit Personal Task' : 'Add New Task'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-black hover:bg-zinc-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Morning Workout, Client Meeting, Pay Bills"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-white text-zinc-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-black focus:border-black placeholder:text-zinc-400"
              autoFocus
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-300 bg-white text-zinc-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-black font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
                Time (Optional)
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="e.g. 09:30 AM"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-300 bg-white text-zinc-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-black font-mono placeholder:font-sans placeholder:text-zinc-400"
                />
              </div>
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
              Priority Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold uppercase transition-all ${
                    priority === p
                      ? 'bg-black text-white border-black shadow-xs scale-[1.02]'
                      : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-zinc-100 hover:border-zinc-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {COMMON_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`py-1 px-2.5 rounded-lg border text-xs font-medium transition-colors ${
                    category === cat
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {category === 'Other' && (
              <div className="relative mt-2">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Enter custom category name..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-300 bg-white text-zinc-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-black"
                />
              </div>
            )}
          </div>

          {/* Status Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
              Initial Task Status
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setCompleted(false)}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 text-xs font-bold uppercase transition-all ${
                  !completed
                    ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-xs'
                    : 'bg-white border-zinc-200 text-zinc-500 hover:border-zinc-300'
                }`}
              >
                <XCircle className="w-4 h-4 text-rose-600" />
                Incomplete (Red Cross)
              </button>

              <button
                type="button"
                onClick={() => setCompleted(true)}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 text-xs font-bold uppercase transition-all ${
                  completed
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-xs'
                    : 'bg-white border-zinc-200 text-zinc-500 hover:border-zinc-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Completed (Green Check)
              </button>
            </div>
          </div>

          {/* Subtasks Section */}
          <div className="border border-zinc-200/80 p-4 rounded-xl bg-zinc-50/50 space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Subtasks Checklist
            </label>
            
            {/* List of existing subtasks in modal */}
            {subtasks.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {subtasks.map((sub, idx) => (
                  <div key={sub.id} className="flex items-center justify-between gap-2 bg-white p-2 rounded-lg border border-zinc-200 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSubtasks(prev => prev.map((s, sIdx) => sIdx === idx ? { ...s, completed: !s.completed } : s));
                        }}
                        className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 ${
                          sub.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-zinc-300'
                        }`}
                      >
                        {sub.completed && <Check className="w-3 h-3 stroke-[3.5px]" />}
                      </button>
                      <span className={`truncate ${sub.completed ? 'line-through text-zinc-400' : 'text-zinc-800'}`}>
                        {sub.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubtasks(prev => prev.filter((_, sIdx) => sIdx !== idx));
                      }}
                      className="p-1 rounded text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Quick add subtask row */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add subtask item..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (!newSubtaskTitle.trim()) return;
                    setSubtasks(prev => [...prev, {
                      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
                      title: newSubtaskTitle.trim(),
                      completed: false
                    }]);
                    setNewSubtaskTitle('');
                  }
                }}
                className="flex-1 px-3 py-1.5 rounded-lg border border-zinc-350 bg-white text-zinc-900 text-xs focus:ring-2 focus:ring-black focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newSubtaskTitle.trim()) return;
                  setSubtasks(prev => [...prev, {
                    id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
                    title: newSubtaskTitle.trim(),
                    completed: false
                  }]);
                  setNewSubtaskTitle('');
                }}
                className="px-3.5 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-850"
              >
                Add
              </button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-1.5">
              Notes or Description
            </label>
            <textarea
              rows={3}
              placeholder="Add any subtasks, links, or helpful details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 rounded-xl border border-zinc-300 bg-white text-zinc-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-black placeholder:text-zinc-400"
            />
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-zinc-200 text-zinc-700 text-sm font-medium hover:bg-zinc-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-black text-white text-sm font-bold shadow-md hover:bg-zinc-800 active:scale-95 transition-all"
            >
              {taskToEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
