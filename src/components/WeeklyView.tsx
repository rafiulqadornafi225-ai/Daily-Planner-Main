import React from 'react';
import { Task } from '../types';
import { getWeekDays, formatShortDate } from '../utils/dateUtils';
import { ChevronLeft, ChevronRight, Plus, Check, X, Calendar, Clock } from 'lucide-react';

interface WeeklyViewProps {
  selectedDate: string; // anchor date inside the week
  onDateChange: (newDate: string) => void;
  tasks: Task[];
  onToggleStatus: (id: string) => void;
  onOpenModalForDate: (dateString: string) => void;
  onSelectDay: (dateString: string) => void;
}

export const WeeklyView: React.FC<WeeklyViewProps> = ({
  selectedDate,
  onDateChange,
  tasks,
  onToggleStatus,
  onOpenModalForDate,
  onSelectDay
}) => {
  const weekDays = getWeekDays(selectedDate);
  const firstDay = weekDays[0];
  const lastDay = weekDays[6];

  const handlePrevWeek = () => {
    const d = new Date(firstDay.dateString);
    d.setDate(d.getDate() - 7);
    onDateChange(d.toISOString().split('T')[0]);
  };

  const handleNextWeek = () => {
    const d = new Date(firstDay.dateString);
    d.setDate(d.getDate() + 7);
    onDateChange(d.toISOString().split('T')[0]);
  };

  return (
    <div id="weekly-view-container" className="space-y-6 animate-in fade-in duration-300">
      
      {/* Week Navigation Header */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevWeek}
              className="p-2 rounded-xl bg-zinc-100 hover:bg-black hover:text-white transition-colors text-zinc-700"
              title="Previous Week"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNextWeek}
              className="p-2 rounded-xl bg-zinc-100 hover:bg-black hover:text-white transition-colors text-zinc-700"
              title="Next Week"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-zinc-900">
              Week of {formatShortDate(firstDay.dateString)} — {formatShortDate(lastDay.dateString)}
            </h2>
            <p className="text-xs text-zinc-500 font-mono mt-0.5">
              7-Day Weekly Overview • Click any day title to drill into the Daily Planner view
            </p>
          </div>
        </div>
      </div>

      {/* 7-Column Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
        {weekDays.map((day) => {
          const dayTasks = tasks.filter(t => t.date === day.dateString);
          const completedCount = dayTasks.filter(t => t.completed).length;

          return (
            <div
              key={day.dateString}
              className={`flex flex-col rounded-2xl border transition-all ${
                day.isToday
                  ? 'bg-zinc-900 text-white border-black shadow-lg ring-2 ring-black ring-offset-2'
                  : 'bg-white border-zinc-200 text-zinc-900 shadow-xs hover:border-zinc-300'
              }`}
            >
              {/* Day Header */}
              <div 
                onClick={() => onSelectDay(day.dateString)}
                className={`p-3.5 border-b cursor-pointer flex items-center justify-between rounded-t-2xl transition-colors ${
                  day.isToday
                    ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800'
                    : 'border-zinc-100 bg-zinc-50/80 hover:bg-zinc-100'
                }`}
                title="View in Daily Planner"
              >
                <div>
                  <span className={`text-[10px] font-mono uppercase font-bold block ${
                    day.isToday ? 'text-zinc-400' : 'text-zinc-500'
                  }`}>
                    {day.shortDayOfWeek}
                  </span>
                  <span className="font-display text-lg font-bold">
                    {day.dayNumber}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {dayTasks.length > 0 && (
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md font-bold ${
                      day.isToday ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-200 text-zinc-700'
                    }`}>
                      {completedCount}/{dayTasks.length}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenModalForDate(day.dateString);
                    }}
                    title={`Add task to ${day.dayOfWeek}`}
                    className={`p-1 rounded-lg transition-colors ${
                      day.isToday
                        ? 'text-zinc-300 hover:text-white hover:bg-zinc-700'
                        : 'text-zinc-500 hover:text-black hover:bg-zinc-200'
                    }`}
                  >
                    <Plus className="w-4 h-4 stroke-[2.5px]" />
                  </button>
                </div>
              </div>

              {/* Tasks List inside Day */}
              <div className="p-3 flex-1 space-y-2 min-h-36 max-h-96 overflow-y-auto">
                {dayTasks.length === 0 ? (
                  <div className="h-full flex items-center justify-center py-6 text-center">
                    <span className={`text-[11px] italic font-mono ${day.isToday ? 'text-zinc-600' : 'text-zinc-400'}`}>
                      No tasks
                    </span>
                  </div>
                ) : (
                  dayTasks.map((t) => (
                    <div
                      key={t.id}
                      className={`group flex items-start gap-2 p-2 rounded-xl border text-xs transition-all ${
                        day.isToday
                          ? t.completed 
                            ? 'bg-zinc-800/60 border-zinc-700/60 text-zinc-400' 
                            : 'bg-zinc-800 border-zinc-700 text-white'
                          : t.completed
                            ? 'bg-zinc-50 border-zinc-200/80 text-zinc-400'
                            : 'bg-white border-zinc-200 text-zinc-800 shadow-2xs hover:border-black'
                      }`}
                    >
                      {/* Status Toggle Button */}
                      <button
                        type="button"
                        onClick={() => onToggleStatus(t.id)}
                        className={`mt-0.5 shrink-0 flex items-center justify-center w-5 h-5 rounded-full border transition-transform active:scale-90 ${
                          t.completed
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-600'
                            : 'bg-rose-50 border-rose-500 text-rose-600 hover:scale-110'
                        }`}
                        title={t.completed ? "Mark incomplete" : "Mark completed"}
                      >
                        {t.completed ? (
                          <Check className="w-3 h-3 stroke-[3px]" />
                        ) : (
                          <X className="w-3 h-3 stroke-[3px]" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0" onClick={() => onSelectDay(t.date)}>
                        <div className="flex items-center gap-1 mb-0.5">
                          {t.time && (
                            <span className={`text-[9px] font-mono px-1 py-0.2 rounded-sm ${
                              day.isToday ? 'bg-zinc-700 text-zinc-300' : 'bg-zinc-100 text-zinc-600'
                            }`}>
                              {t.time}
                            </span>
                          )}
                        </div>
                        <p className={`leading-tight font-medium break-words ${t.completed ? 'line-through' : ''}`}>
                          {t.title}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Quick Add CTA at bottom */}
              <div className={`p-2 border-t text-center ${day.isToday ? 'border-zinc-800' : 'border-zinc-100'}`}>
                <button
                  type="button"
                  onClick={() => onOpenModalForDate(day.dateString)}
                  className={`w-full py-1.5 rounded-lg text-[11px] font-bold font-mono transition-colors flex items-center justify-center gap-1 ${
                    day.isToday
                      ? 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                      : 'text-zinc-500 hover:text-black hover:bg-zinc-100'
                  }`}
                >
                  <Plus className="w-3 h-3" /> Add Task
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
