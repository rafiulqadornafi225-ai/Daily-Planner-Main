import { Task } from '../types';
import { getTodayString, parseStringToDate, formatDateToString } from '../utils/dateUtils';

function getRelativeDate(daysOffset: number): string {
  const today = parseStringToDate(getTodayString());
  today.setDate(today.getDate() + daysOffset);
  return formatDateToString(today);
}

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Review daily planner website layout and black & white aesthetic',
    date: getTodayString(),
    completed: true,
    priority: 'high',
    category: 'Work',
    time: '09:00 AM',
    notes: 'Ensure checkmarks are vibrant green and crosses are crisp red.'
  },
  {
    id: 'task-2',
    title: 'Morning 5km Jog & Hydration check',
    date: getTodayString(),
    completed: true,
    priority: 'medium',
    category: 'Fitness',
    time: '07:30 AM',
    notes: 'Finished in 26 minutes.'
  },
  {
    id: 'task-3',
    title: 'Submit quarterly budget report draft',
    date: getTodayString(),
    completed: false,
    priority: 'high',
    category: 'Work',
    time: '02:00 PM',
    notes: 'Need numbers from accounting.'
  },
  {
    id: 'task-4',
    title: 'Grocery shopping (Organic greens, coffee beans, almond milk)',
    date: getTodayString(),
    completed: false,
    priority: 'low',
    category: 'Personal',
    time: '05:30 PM'
  },
  {
    id: 'task-5',
    title: 'Team sync meeting & weekly goals alignment',
    date: getRelativeDate(1),
    completed: false,
    priority: 'medium',
    category: 'Work',
    time: '10:00 AM'
  },
  {
    id: 'task-6',
    title: 'Read 2 chapters of atomic habits',
    date: getRelativeDate(-1),
    completed: true,
    priority: 'low',
    category: 'Study',
    time: '09:00 PM'
  },
  {
    id: 'task-7',
    title: 'Dentist routine checkup',
    date: getRelativeDate(3),
    completed: false,
    priority: 'high',
    category: 'Health',
    time: '11:15 AM'
  },
  {
    id: 'task-8',
    title: 'Organize desktop folders and clear downloads',
    date: getRelativeDate(-2),
    completed: false,
    priority: 'low',
    category: 'Personal'
  }
];
