import React, { useState } from 'react';
import { Task, Priority } from '../types';
import { getAnnualMonths, getDaysForMonth, formatReadableDate } from '../utils/dateUtils';
import { Calendar, Check, X, Plus, ChevronRight, Tag, Clock, Trash2, Edit3, Sparkles } from 'lucide-react';

interface MonthlyViewProps {
  selectedYear: number;
  tasks: Task[];
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onQuickAddTask: (task: Omit<Task, 'id'>) => void;
  onSelectDate: (dateString: string) => void;
}

export const MonthlyView: React.FC<MonthlyViewProps> = ({
  selectedYear,
  tasks,
  onToggleStatus,
  onDelete,
  onEdit,
  onQuickAddTask,
  onSelectDate
}) => {
  const annualMonths = getAnnualMonths(selectedYear);
  const currentMonthIndex = new Date().getMonth();
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(currentMonthIndex);
  
  // Quick add states per date
  const [activeDateInput, setActiveDateInput] = useState<string | null>(null);
  const [inlineTitle, setInlineTitle] = useState('');
  const [inlineTime, setInlineTime] = useState('');
  const [inlinePriority, setInlinePriority] = useState<Priority>('medium');

  const activeMonthInfo = annualMonths[selectedMonthIndex];
  const daysInSelectedMonth = getDaysForMonth(selectedYear, selectedMonthIndex);

  const handleInlineSubmit = (e: React.FormEvent, dateString: string) => {
    e.preventDefault();
    if (!inlineTitle.trim()) return;

    onQuickAddTask({
      title: inlineTitle.trim(),
      date: dateString,
      completed: false,
      priority: inlinePriority,
      category: 'Personal',
      time: inlineTime.trim() || undefined
    });

    setInlineTitle('');
    setInlineTime('');
    setActiveDateInput(null);
  };

  return (
    <div id="monthly-annual-view-container" className="space-y-6 animate-in fade-in duration-300">
      
      {/* Month Selection Bar (January to December) */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-zinc-900">
              Annual Monthly Date Lists ({selectedYear})
            </h2>
            <p className="text-xs text-zinc-500 font-mono mt-0.5">
              Select a month from January to December. Automatically calculates February having {annualMonths[1].daysCount} days.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold bg-zinc-100 px-3 py-1.5 rounded-xl border border-zinc-200 self-start sm:self-auto">
            <Calendar className="w-4 h-4 text-zinc-700" />
            <span>{activeMonthInfo.name} has {activeMonthInfo.daysCount} days</span>
          </div>
        </div>

        {/* 12 Month Grid / Tabs */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-1.5 pt-3">
          {annualMonths.map((m) => {
            const isSelected = m.index === selectedMonthIndex;
            const isCurrentMonth = m.index === currentMonthIndex && selectedYear === new Date().getFullYear();
            
            // Count tasks in this month
            const mPrefix = `${selectedYear}-${String(m.index + 1).padStart(2, '0')}`;
            const mTasksCount = tasks.filter(t => t.date.startsWith(mPrefix)).length;

            return (
              <button
                key={m.name}
                type="button"
                onClick={() => setSelectedMonthIndex(m.index)}
                className={`relative py-2.5 px-2 rounded-xl text-center transition-all border ${
                  isSelected
                    ? 'bg-black text-white border-black shadow-md scale-105 z-10'
                    : isCurrentMonth
                      ? 'bg-zinc-100 text-zinc-900 border-zinc-300 font-bold hover:bg-zinc-200'
                      : 'bg-zinc-50 text-zinc-600 border-zinc-200/80 hover:bg-zinc-100 hover:text-black'
                }`}
              >
                <span className="block text-xs font-bold font-display">
                  {m.shortName}
                </span>
                <span className={`block text-[10px] font-mono mt-0.5 ${isSelected ? 'text-zinc-300' : 'text-zinc-400'}`}>
                  {m.daysCount}d
                </span>
                {mTasksCount > 0 && (
                  <span className={`absolute top-1 right-1 w-2 h-2 rounded-full ${isSelected ? 'bg-emerald-400' : 'bg-black'}`} title={`${mTasksCount} tasks`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Date List for the Selected Month */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        
        <div className="bg-zinc-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-lg font-bold">
              {activeMonthInfo.name} {selectedYear} Data Listed by Date
            </h3>
            <span className="text-xs font-mono bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-md border border-zinc-700 font-semibold">
              Date 1 to {activeMonthInfo.daysCount}
            </span>
          </div>
          <span className="text-xs font-mono text-zinc-400 hidden sm:inline">
            Green Checkmark = Completed • Red Cross = Incomplete
          </span>
        </div>

        <div className="divide-y divide-zinc-200/80">
          {daysInSelectedMonth.map((day) => {
            const dateTasks = tasks.filter(t => t.date === day.dateString);
            const completedCount = dateTasks.filter(t => t.completed).length;
            const isInputOpen = activeDateInput === day.dateString;

            return (
              <div
                key={day.dateString}
                className={`p-4 transition-colors ${
                  day.isToday
                    ? 'bg-zinc-100/90 border-l-4 border-l-black'
                    : day.isWeekend
                      ? 'bg-zinc-50/50 hover:bg-zinc-50'
                      : 'bg-white hover:bg-zinc-50/80'
                }`}
              >
                {/* Date Row Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <div 
                      onClick={() => onSelectDate(day.dateString)}
                      className="cursor-pointer group flex items-center gap-2.5"
                      title="Drill down to Daily Planner"
                    >
                      <span className={`font-mono text-base font-extrabold w-8 shrink-0 text-center py-1 rounded-lg border ${
                        day.isToday
                          ? 'bg-black text-white border-black'
                          : 'bg-zinc-100 text-zinc-800 border-zinc-200 group-hover:border-black'
                      }`}>
                        {day.dayNumber}
                      </span>
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
                          {day.dayOfWeek}
                          {day.isToday && <span className="text-[9px] bg-black text-white px-1.5 py-0.2 rounded-sm font-mono">TODAY</span>}
                        </span>
                        <span className="text-[11px] text-zinc-500 font-mono">
                          {day.dateString}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Badge */}
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {dateTasks.length > 0 && (
                      <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 border border-zinc-200 font-semibold">
                        {completedCount}/{dateTasks.length} Done
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (isInputOpen) {
                          setActiveDateInput(null);
                        } else {
                          setActiveDateInput(day.dateString);
                          setInlineTitle('');
                          setInlineTime('');
                        }
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all border ${
                        isInputOpen
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-800 border-zinc-300 hover:border-black hover:bg-zinc-50'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                      <span>{isInputOpen ? 'Cancel' : 'Add Task'}</span>
                    </button>
                  </div>
                </div>

                {/* Inline Addition Form */}
                {isInputOpen && (
                  <form 
                    onSubmit={(e) => handleInlineSubmit(e, day.dateString)}
                    className="mt-3 mb-3 p-3 bg-zinc-50 rounded-xl border border-zinc-300 animate-in fade-in duration-150 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                  >
                    <input
                      type="text"
                      required
                      placeholder={`New task title for ${activeMonthInfo.shortName} ${day.dayNumber}...`}
                      value={inlineTitle}
                      onChange={(e) => setInlineTitle(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-black"
                      autoFocus
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Time (e.g. 10:00 AM)"
                        value={inlineTime}
                        onChange={(e) => setInlineTime(e.target.value)}
                        className="w-32 px-2.5 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-mono text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-black"
                      />
                      <select
                        value={inlinePriority}
                        onChange={(e) => setInlinePriority(e.target.value as Priority)}
                        className="px-2.5 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-bold uppercase text-zinc-800 cursor-pointer focus:outline-hidden"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Med</option>
                        <option value="high">High</option>
                      </select>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-black text-white text-xs font-bold rounded-lg hover:bg-zinc-800 shadow-xs"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                )}

                {/* Tasks listed under this date */}
                {dateTasks.length > 0 ? (
                  <div className="mt-2 space-y-2 pl-0 sm:pl-11">
                    {dateTasks.map((t) => (
                      <div
                        key={t.id}
                        className={`group flex items-center justify-between gap-3 p-3 rounded-xl border text-xs sm:text-sm transition-all ${
                          t.completed
                            ? 'bg-zinc-50/90 border-zinc-200 text-zinc-400'
                            : 'bg-white border-zinc-200 text-zinc-900 shadow-xs hover:border-black'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {/* Green checkmark button / Red cross button */}
                          <button
                            type="button"
                            onClick={() => onToggleStatus(t.id)}
                            className={`shrink-0 flex items-center justify-center w-6 h-6 rounded-full border-2 transition-transform active:scale-90 ${
                              t.completed
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-600 hover:bg-emerald-100'
                                : 'bg-rose-50 border-rose-500 text-rose-600 hover:bg-rose-100 hover:scale-105'
                            }`}
                            title={t.completed ? "Mark incomplete" : "Mark completed"}
                          >
                            {t.completed ? (
                              <Check className="w-3.5 h-3.5 stroke-[3px]" />
                            ) : (
                              <X className="w-3.5 h-3.5 stroke-[3px]" />
                            )}
                          </button>

                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            {t.time && (
                              <span className="text-[11px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-md shrink-0 border border-zinc-200">
                                {t.time}
                              </span>
                            )}
                            <span className={`font-medium truncate ${t.completed ? 'line-through text-zinc-400' : 'text-zinc-900'}`}>
                              {t.title}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded uppercase border font-semibold shrink-0 ${
                              t.priority === 'high' ? 'bg-black text-white border-black' : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                            }`}>
                              {t.priority}
                            </span>
                          </div>
                        </div>

                        {/* Hover Actions */}
                        <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => onEdit(t)}
                            title="Edit"
                            className="p-1 rounded text-zinc-400 hover:text-black hover:bg-zinc-100"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(t.id)}
                            title="Delete"
                            className="p-1 rounded text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-1 pl-0 sm:pl-11 py-1">
                    <span className="text-[11px] font-mono text-zinc-400 italic">
                      — No tasks scheduled
                    </span>
                  </div>
                )}

              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
};
