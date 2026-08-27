import React from 'react';
import { ViewMode, Task } from '../types';
import { Calendar, CheckCircle2, XCircle, Search, Plus, Download, Upload, RotateCcw, Sparkles, Smartphone, SlidersHorizontal } from 'lucide-react';

interface HeaderProps {
  selectedYear: number;
  onYearChange: (year: number) => void;
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onOpenNewTaskModal: () => void;
  tasks: Task[];
  onExport: () => void;
  onImport: () => void;
  onResetTasks: () => void;
  onOpenInstallGuide: () => void;
  user: any;
  onLoginWithGoogle: () => void;
  onLogout: () => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  selectedStatus: 'all' | 'completed' | 'incomplete';
  onStatusChange: (status: 'all' | 'completed' | 'incomplete') => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedYear,
  onYearChange,
  currentView,
  onViewChange,
  searchTerm,
  onSearchChange,
  onOpenNewTaskModal,
  tasks,
  onExport,
  onImport,
  onResetTasks,
  onOpenInstallGuide,
  user,
  onLoginWithGoogle,
  onLogout,
  selectedCategory,
  onCategoryChange,
  selectedStatus,
  onStatusChange
}) => {
  const completedCount = tasks.filter(t => t.completed).length;
  const incompleteCount = tasks.filter(t => !t.completed).length;
  const totalCount = tasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const [isFiltersExpanded, setIsFiltersExpanded] = React.useState(false);

  React.useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setIsFiltersExpanded(true);
    }
  }, []);

  // Dynamically generate a large list of years starting from 2024, scaling automatically for unlimited lifetime support
  const yearsList = React.useMemo(() => {
    const startYear = 2024;
    // Always provide at least 100 years into the future from both the current year and the currently selected year, ensuring an infinite scrolling future.
    const endYear = Math.max(new Date().getFullYear() + 100, selectedYear + 100, 2124);
    const list: number[] = [];
    for (let y = startYear; y <= endYear; y++) {
      list.push(y);
    }
    return list;
  }, [selectedYear]);

  return (
    <header className="bg-white border-b border-zinc-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Top row: Title, Year Selector & Main CTA */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
          
          {/* Brand Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center shadow-md shrink-0">
              <Calendar className="w-5 h-5 stroke-[2.5px]" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                My Daily Planner Website
              </h1>
              <p className="text-xs text-zinc-500 font-medium flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold bg-zinc-100 px-2.5 py-0.5 rounded-md text-zinc-700">
                  {selectedYear}
                </span>
              </p>
            </div>
          </div>

          {/* Controls Right */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Year dropdown */}
            <div className="relative">
              <select
                value={selectedYear}
                onChange={(e) => onYearChange(Number(e.target.value))}
                className="appearance-none bg-zinc-100 border border-zinc-200 text-zinc-900 font-mono font-bold text-xs pl-3 pr-8 py-2 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-black cursor-pointer hover:bg-zinc-200/80 transition-colors"
                title="Select Planning Year"
              >
                {yearsList.map(y => (
                  <option key={y} value={y}>
                    Year {y}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-zinc-600">
                <svg className="fill-current h-4 w-4" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
              </div>
            </div>

            {/* Quick Export/Import/Reset */}
            <div className="flex items-center bg-zinc-100 p-1 rounded-xl border border-zinc-200">
              <button
                type="button"
                onClick={onExport}
                title="Backup tasks JSON"
                className="p-1.5 text-zinc-600 hover:text-black hover:bg-white rounded-lg transition-all"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onImport}
                title="Restore tasks JSON"
                className="p-1.5 text-zinc-600 hover:text-black hover:bg-white rounded-lg transition-all"
              >
                <Upload className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onResetTasks}
                title="Reset sample tasks"
                className="p-1.5 text-zinc-600 hover:text-rose-600 hover:bg-white rounded-lg transition-all"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Install Mobile App Button */}
            <button
              type="button"
              onClick={onOpenInstallGuide}
              className="relative overflow-hidden group flex items-center gap-2 bg-emerald-600 text-white px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md hover:bg-emerald-700 active:scale-95 transition-all ml-1"
              title="Download or install as a mobile app"
            >
              <Smartphone className="w-4 h-4 animate-bounce" />
              <span>Install App</span>
              <span className="absolute top-0 right-1 flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
              </span>
            </button>

            {/* Google Authentication Control */}
            {user ? (
              <div className="flex items-center gap-2 bg-zinc-50 border border-zinc-200 pl-2.5 pr-1.5 py-1.5 rounded-xl ml-1">
                <div className="flex flex-col text-right hidden sm:flex">
                  <span className="text-[10px] font-bold text-zinc-800 leading-tight truncate max-w-28">
                    {user.displayName || 'Google User'}
                  </span>
                  <span className="text-[8px] font-mono text-emerald-600 leading-none font-bold">
                    Cloud Synced
                  </span>
                </div>
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="w-6.5 h-6.5 rounded-lg border border-zinc-200"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-6.5 h-6.5 rounded-lg bg-black text-white flex items-center justify-center text-[10px] font-bold font-mono">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <button
                  type="button"
                  onClick={onLogout}
                  className="text-[9px] font-mono font-bold hover:text-rose-600 bg-white border border-zinc-200 px-1.5 py-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Sign out of Google Account"
                >
                  Exit
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="hidden md:flex flex-col items-end text-right mr-1 select-none">
                  <span className="text-[9px] font-extrabold text-zinc-500 font-mono leading-none tracking-wide uppercase">
                    Offline Local Mode
                  </span>
                  <span className="text-[8px] text-zinc-400 font-bold leading-none mt-1">
                    Free / No Wifi Required ⚡
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onLoginWithGoogle}
                  className="flex items-center gap-2 bg-white border border-zinc-300 hover:border-black text-zinc-700 hover:text-black px-3 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-xs active:scale-95 transition-all ml-1 cursor-pointer"
                  title="Sign in with your Google account to secure and sync your schedules across devices"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                  <span className="hidden sm:inline">Sign in with Google</span>
                  <span className="sm:hidden">Sign In</span>
                </button>
              </div>
            )}

            {/* Main Add Task CTA */}
            <button
              type="button"
              onClick={onOpenNewTaskModal}
              className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md hover:bg-zinc-800 active:scale-95 transition-all ml-1"
            >
              <Plus className="w-4 h-4 stroke-[3px]" />
              Add Task
            </button>
          </div>
        </div>

        {/* Bottom row: View Switcher Tabs, Stats, & Search Filter */}
        <div className="flex flex-col gap-3 pt-2">
          
          {/* Row A: View Switcher Tabs (Desktop side-by-side, Mobile horizontal swipe) */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <nav className="flex items-center bg-zinc-100/90 p-0.5 rounded-xl border border-zinc-200/80 w-full lg:w-auto overflow-x-auto flex-nowrap scrollbar-none no-scrollbar shrink-0">
              <button
                type="button"
                onClick={() => onViewChange('daily')}
                className={`flex-1 lg:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  currentView === 'daily'
                    ? 'bg-white text-black shadow-xs font-display border border-zinc-200/60'
                    : 'text-zinc-600 hover:text-black'
                }`}
              >
                Daily Planner
              </button>

              <button
                type="button"
                onClick={() => onViewChange('weekly')}
                className={`flex-1 lg:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  currentView === 'weekly'
                    ? 'bg-white text-black shadow-xs font-display border border-zinc-200/60'
                    : 'text-zinc-600 hover:text-black'
                }`}
              >
                Weekly View
              </button>

              <button
                type="button"
                onClick={() => onViewChange('monthly')}
                className={`flex-1 lg:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  currentView === 'monthly'
                    ? 'bg-white text-black shadow-xs font-display border border-zinc-200/60'
                    : 'text-zinc-600 hover:text-black'
                }`}
              >
                Annual Monthly Dates
              </button>
            </nav>

            <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-zinc-400 font-semibold uppercase tracking-wider">
              <span>Dynamic Routing Dashboard</span>
            </div>
          </div>

          {/* Row B: Search Input & Collapsible Filter Buttons (Always visible, compact) */}
          <div className="flex gap-2 items-center">
            
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search personal tasks..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-hidden focus:bg-white focus:ring-1.5 focus:ring-black transition-all"
              />
            </div>

            {/* Filters Accordion Toggle Button */}
            <button
              type="button"
              onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                isFiltersExpanded || selectedCategory !== 'All' || selectedStatus !== 'all'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
              }`}
              title="Toggle filters panel"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Filters</span>
              {(selectedCategory !== 'All' || selectedStatus !== 'all') && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
              )}
            </button>
          </div>

          {/* Row C: Collapsible Filters panel (Category Pills, Status options, and Stats) */}
          {isFiltersExpanded && (
            <div className="bg-zinc-50/70 rounded-2xl border border-zinc-200 p-3 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
              
              {/* Category Filters */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold font-mono text-zinc-400 uppercase tracking-wider">
                    Category Filter
                  </span>
                  {selectedCategory !== 'All' && (
                    <button
                      type="button"
                      onClick={() => onCategoryChange('All')}
                      className="text-[10px] font-bold text-zinc-500 hover:text-black font-mono underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
                  {['All', 'Work', 'Personal', 'Fitness', 'Study', 'Health', 'Finance', 'Errands'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onCategoryChange(cat)}
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-black text-white shadow-xs font-bold'
                          : 'bg-white border border-zinc-200 text-zinc-600 hover:text-black hover:border-zinc-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status and Active Indicators */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                
                {/* Status Options */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold font-mono text-zinc-400 uppercase tracking-wider block">
                    Status Filter
                  </span>
                  <div className="flex items-center bg-white border border-zinc-200 p-0.5 rounded-xl">
                    {[
                      { value: 'all', label: 'All Tasks' },
                      { value: 'incomplete', label: 'Incomplete' },
                      { value: 'completed', label: 'Completed' }
                    ].map((st) => (
                      <button
                        key={st.value}
                        type="button"
                        onClick={() => onStatusChange(st.value as any)}
                        className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                          selectedStatus === st.value
                            ? 'bg-zinc-100 text-black font-extrabold'
                            : 'text-zinc-500 hover:text-zinc-800'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Active View Quick Indicator */}
                  <div className="self-start sm:self-auto flex items-center gap-1.5 bg-white border border-zinc-200 px-2.5 py-1 rounded-xl text-[10px] text-zinc-500 font-mono font-bold">
                    <span>⚡ Active View: {currentView.toUpperCase()}</span>
                  </div>

                  {/* Offline Ready Badge */}
                  <div className="self-start sm:self-auto flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <span>Offline Saving Ready</span>
                  </div>
                </div>

              </div>

              {/* Bottom part: Stats counters (Incomplete & Completed items below the filters) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200/60 text-xs font-medium">
                
                {/* Incomplete and Completed Items listed below the filters */}
                <div className="flex items-center gap-2 font-mono">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] sm:text-xs font-bold shadow-xs">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 mr-0.5" />
                    {completedCount} Completed
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[10px] sm:text-xs font-bold shadow-xs">
                    <XCircle className="w-3 h-3 text-rose-600 mr-0.5" />
                    {incompleteCount} Incomplete
                  </span>
                </div>

                {/* Dynamic summary message */}
                <p className="text-[10px] sm:text-[11px] text-zinc-400 font-medium italic">
                  {totalCount === 0 
                    ? "No matching tasks." 
                    : `Showing ${totalCount} matching task${totalCount === 1 ? '' : 's'} (${progressPercent}% done)`
                  }
                </p>
              </div>

            </div>
          )}

        </div>
      </div>
    </header>
  );
};
