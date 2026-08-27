export type Priority = 'low' | 'medium' | 'high';

export type TaskStatus = 'completed' | 'incomplete';

export interface Task {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD format
  completed: boolean;
  priority: Priority;
  category: string;
  time?: string; // e.g. "09:00" (24h or 12h formatted)
  notes?: string;
  subtasks?: { id: string; title: string; completed: boolean }[];
}

export type ViewMode = 'daily' | 'weekly' | 'monthly';

export interface DayInfo {
  dateString: string; // YYYY-MM-DD
  dayNumber: number; // 1-31
  dayOfWeek: string; // "Monday", etc.
  shortDayOfWeek: string; // "Mon", etc.
  isToday: boolean;
  isWeekend: boolean;
}

export interface MonthInfo {
  index: number; // 0-11
  name: string; // "January", etc.
  shortName: string; // "Jan", etc.
  daysCount: number; // 28, 29, 30, or 31
}
