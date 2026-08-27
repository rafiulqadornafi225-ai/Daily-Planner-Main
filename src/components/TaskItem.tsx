import React from 'react';
import { Task } from '../types';
import { Check, X, Clock, Tag, Trash2, Edit3, AlertCircle, Briefcase, User, Dumbbell, BookOpen, Heart, Coins, ShoppingCart } from 'lucide-react';

interface TaskItemProps {
  task: Task;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onToggleSubtask?: (taskId: string, subtaskId: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleStatus,
  onDelete,
  onEdit,
  onToggleSubtask
}) => {
  const getPriorityStyle = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-black text-white border-black font-semibold';
      case 'medium':
        return 'bg-zinc-200 text-zinc-900 border-zinc-300 font-medium';
      case 'low':
        return 'bg-zinc-100 text-zinc-600 border-zinc-200 font-normal';
    }
  };

  const getCategoryIcon = (category: string) => {
    const cat = category.toLowerCase();
    switch (cat) {
      case 'work':
        return <Briefcase className="w-3 h-3 text-zinc-500" />;
      case 'personal':
        return <User className="w-3 h-3 text-zinc-500" />;
      case 'fitness':
        return <Dumbbell className="w-3 h-3 text-zinc-500" />;
      case 'study':
        return <BookOpen className="w-3 h-3 text-zinc-500" />;
      case 'health':
        return <Heart className="w-3 h-3 text-zinc-500" />;
      case 'finance':
        return <Coins className="w-3 h-3 text-zinc-500" />;
      case 'errands':
        return <ShoppingCart className="w-3 h-3 text-zinc-500" />;
      default:
        return <Tag className="w-3 h-3 text-zinc-500" />;
    }
  };

  return (
    <div
      id={`task-${task.id}`}
      className={`group relative flex items-start gap-3.5 p-4 rounded-xl border transition-all duration-200 ${
        task.completed
          ? 'bg-zinc-50/80 border-zinc-200/80 hover:border-zinc-300'
          : 'bg-white border-zinc-200 shadow-xs hover:border-black hover:shadow-md'
      }`}
    >
      {/* Status Button: Green checkmark for completed, Red cross for incomplete */}
      <button
        type="button"
        onClick={() => onToggleStatus(task.id)}
        title={task.completed ? "Completed task (Click to mark incomplete)" : "Incomplete task (Click to mark completed)"}
        className={`mt-0.5 shrink-0 flex items-center justify-center w-7 h-7 rounded-full border-2 transition-transform duration-150 active:scale-95 ${
          task.completed
            ? 'bg-emerald-50 border-emerald-500 text-emerald-600 shadow-xs hover:bg-emerald-100'
            : 'bg-rose-50 border-rose-500 text-rose-600 shadow-xs hover:bg-rose-100 hover:scale-105'
        }`}
      >
        {task.completed ? (
          <Check className="w-4 h-4 stroke-[3px]" />
        ) : (
          <X className="w-4 h-4 stroke-[3px]" />
        )}
      </button>

      {/* Task Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className={`text-[11px] px-2 py-0.5 rounded-md border uppercase tracking-wider ${getPriorityStyle(task.priority)}`}>
            {task.priority}
          </span>
          {task.category && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-md border border-zinc-200">
              {getCategoryIcon(task.category)}
              {task.category}
            </span>
          )}
          {task.time && (
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500 bg-zinc-100/80 px-2 py-0.5 rounded-md">
              <Clock className="w-3 h-3 text-zinc-400" />
              {task.time}
            </span>
          )}
        </div>

        <h4 className={`text-sm md:text-base font-medium leading-snug break-words transition-colors ${
          task.completed ? 'line-through text-zinc-400' : 'text-zinc-900'
        }`}>
          {task.title}
        </h4>

        {task.notes && (
          <p className={`mt-1.5 text-xs break-words ${task.completed ? 'text-zinc-400/80' : 'text-zinc-600'}`}>
            {task.notes}
          </p>
        )}

        {/* Dynamic subtasks list with quick inline toggle */}
        {task.subtasks && task.subtasks.length > 0 && (
          <div className="mt-3 space-y-1.5 border-t border-zinc-100 pt-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono">
              Subtasks ({task.subtasks.filter(s => s.completed).length}/{task.subtasks.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {task.subtasks.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onToggleSubtask && onToggleSubtask(task.id, sub.id)}
                  className={`flex items-center gap-2 text-left px-2.5 py-1.5 rounded-lg border text-xs transition-all ${
                    sub.completed
                      ? 'bg-zinc-50 border-zinc-150 text-zinc-400 line-through'
                      : 'bg-zinc-50/50 border-zinc-200/80 hover:border-black hover:bg-zinc-100/30 text-zinc-700 font-medium'
                  }`}
                >
                  <span className={`w-4 h-4 rounded flex items-center justify-center border transition-all shrink-0 ${
                    sub.completed 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-zinc-350 bg-white group-hover:border-zinc-500'
                  }`}>
                    {sub.completed && <Check className="w-2.5 h-2.5 stroke-[3.5px]" />}
                  </span>
                  <span className="truncate">{sub.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Explicit Status Label Badge + Action buttons */}
      <div className="flex items-center gap-1 shrink-0">
        <span className={`hidden sm:inline-block text-[11px] font-mono px-2 py-1 rounded-md font-semibold ${
          task.completed
            ? 'bg-emerald-100/80 text-emerald-700'
            : 'bg-rose-100/80 text-rose-700'
        }`}>
          {task.completed ? 'DONE' : 'PENDING'}
        </span>

        {/* Action buttons appear on hover or always on touch */}
        <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity ml-1">
          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Edit Task"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-black hover:bg-zinc-100 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            title="Delete Task"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
