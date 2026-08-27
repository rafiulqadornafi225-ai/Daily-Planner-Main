/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Task, ViewMode } from './types';
import { INITIAL_TASKS } from './data/initialTasks';
import { getTodayString } from './utils/dateUtils';
import { Header } from './components/Header';
import { DailyView } from './components/DailyView';
import { WeeklyView } from './components/WeeklyView';
import { MonthlyView } from './components/MonthlyView';
import { TaskModal } from './components/TaskModal';
import { InstallGuideModal } from './components/InstallGuideModal';
import { CheckCircle2, XCircle, Sparkles, Calendar, Heart } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, logoutUser } from './lib/firebase';
import { getUserTasks, saveUserTask, deleteUserTask, syncGuestTasks } from './lib/firestoreService';

const STORAGE_KEY = 'my_daily_planner_tasks_v1';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load tasks from local storage:', e);
    }
    return INITIAL_TASKS;
  });

  const [user, setUser] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [currentView, setCurrentView] = useState<ViewMode>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'completed' | 'incomplete'>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [modalInitialDate, setModalInitialDate] = useState<string>(getTodayString());
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);

  // Toast auto-clear
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
  };

  // Auth State Listener and Cloud Synchronizer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setIsAuthLoading(true);
      if (currentUser) {
        setUser(currentUser);
        try {
          const cloudTasks = await getUserTasks(currentUser.uid);
          
          // Pull local tasks currently in local storage to prevent initial stale empty checks
          const localSaved = localStorage.getItem(STORAGE_KEY);
          let currentLocalTasks: Task[] = [];
          if (localSaved) {
            try {
              currentLocalTasks = JSON.parse(localSaved);
            } catch {
              currentLocalTasks = [];
            }
          }

          // Check for local guest tasks that don't exist in the cloud
          const unsynced = currentLocalTasks.filter(localTask => 
            !cloudTasks.some(cloudTask => cloudTask.id === localTask.id)
          );

          // Only sync if they are actually custom (different from original mock/initial tasks)
          // To be helpful, we sync any tasks they added or completed
          const hasRealUnsynced = unsynced.length > 0 && currentLocalTasks.length !== INITIAL_TASKS.length;

          if (hasRealUnsynced) {
            await syncGuestTasks(currentUser.uid, unsynced);
            const updatedCloudTasks = await getUserTasks(currentUser.uid);
            setTasks(updatedCloudTasks);
            showToast(`Merged ${unsynced.length} offline task(s) into your Google Account! ☁️`, 'success');
          } else {
            setTasks(cloudTasks);
            showToast(`Welcome, ${currentUser.displayName || 'Planner'}! Loaded cloud schedule. ☁️`, 'success');
          }
        } catch (error) {
          console.error("Error loading user tasks from Firestore:", error);
          showToast("Failed to sync cloud tasks. Working offline.", "error");
        }
      } else {
        setUser(null);
        // Load from local storage on logout
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
            setTasks(JSON.parse(saved));
          } else {
            setTasks(INITIAL_TASKS);
          }
        } catch (e) {
          setTasks(INITIAL_TASKS);
        }
      }
      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Save tasks to LocalStorage whenever they change (fully offline-first)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks to local storage:', e);
    }
  }, [tasks]);

  // CRUD Operations
  const handleSaveTask = async (taskData: Omit<Task, 'id'>, existingId?: string) => {
    const finalId = existingId || `task-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const targetTask: Task = {
      ...taskData,
      id: finalId
    };

    // Optimistic UI updates
    if (existingId) {
      setTasks(prev => prev.map(t => t.id === existingId ? targetTask : t));
    } else {
      setTasks(prev => [targetTask, ...prev]);
    }

    if (user) {
      try {
        await saveUserTask(user.uid, targetTask);
      } catch (err) {
        console.error("Failed to save task to cloud:", err);
        showToast("Failed to sync change to cloud. Saved locally.", "error");
      }
    }
  };

  const handleToggleStatus = async (id: string) => {
    let taskToSync: Task | null = null;
    setTasks(prev => {
      const updated = prev.map(t => {
        if (t.id === id) {
          taskToSync = { ...t, completed: !t.completed };
          return taskToSync;
        }
        return t;
      });

      if (user && taskToSync) {
        saveUserTask(user.uid, taskToSync).catch(err => {
          console.error("Failed to update status in cloud:", err);
        });
      }
      return updated;
    });
  };

  const handleToggleSubtask = async (taskId: string, subtaskId: string) => {
    let taskToSync: Task | null = null;
    setTasks(prev => {
      const updated = prev.map(t => {
        if (t.id === taskId) {
          const updatedSubtasks = (t.subtasks || []).map(s => 
            s.id === subtaskId ? { ...s, completed: !s.completed } : s
          );
          taskToSync = { ...t, subtasks: updatedSubtasks };
          return taskToSync;
        }
        return t;
      });

      if (user && taskToSync) {
        saveUserTask(user.uid, taskToSync).catch(err => {
          console.error("Failed to update subtask in cloud:", err);
        });
      }
      return updated;
    });
  };

  const handleDeleteTask = async (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    if (user) {
      try {
        await deleteUserTask(id);
      } catch (err) {
        console.error("Failed to delete task from cloud:", err);
      }
    }
  };

  const handleEditTask = (task: Task) => {
    setTaskToEdit(task);
    setModalInitialDate(task.date);
    setIsModalOpen(true);
  };

  const handleOpenNewModal = (dateStr?: string) => {
    setTaskToEdit(null);
    setModalInitialDate(dateStr || selectedDate || getTodayString());
    setIsModalOpen(true);
  };

  const handleLoginWithGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (error: any) {
      console.error("Login trigger error:", error);
      showToast(error.message || "Failed to sign in.", "error");
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      showToast("Logged out successfully.", "info");
    } catch (error: any) {
      console.error("Logout trigger error:", error);
      showToast("Failed to log out.", "error");
    }
  };

  // Export tasks as JSON file
  const handleExportTasks = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `my_daily_planner_backup_${getTodayString()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import tasks from uploaded JSON file
  const handleImportTasks = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target?.result as string);
          if (Array.isArray(imported)) {
            setTasks(imported);
            if (user) {
              syncGuestTasks(user.uid, imported).then(() => {
                showToast(`Imported and cloud-synced ${imported.length} tasks! ☁️`, "success");
              }).catch(err => {
                console.error(err);
                showToast(`Imported ${imported.length} tasks locally. Cloud sync failed.`, "error");
              });
            } else {
              showToast(`Imported ${imported.length} tasks locally.`, "success");
            }
          }
        } catch (err) {
          console.error("Invalid JSON format");
          showToast("Failed to import. Invalid JSON file format.", "error");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  // Reset sample tasks
  const handleResetTasks = async () => {
    setTasks(INITIAL_TASKS);
    if (user) {
      try {
        await syncGuestTasks(user.uid, INITIAL_TASKS);
        showToast("Reset tasks and synchronized to cloud! ☁️", "success");
      } catch (err) {
        console.error("Failed to reset tasks in cloud:", err);
        showToast("Failed to sync reset to cloud. Reset locally.", "error");
      }
    } else {
      showToast("Reset tasks to default.", "info");
    }
  };

  // Filter tasks by category, status, and search term
  const filteredTasks = tasks.filter(t => {
    // 1. Category Filter
    if (selectedCategory !== 'All') {
      if (!t.category || t.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
    }

    // 2. Status Filter
    if (selectedStatus === 'completed' && !t.completed) {
      return false;
    }
    if (selectedStatus === 'incomplete' && t.completed) {
      return false;
    }

    // 3. Search Term Filter
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      (t.category && t.category.toLowerCase().includes(q)) ||
      (t.notes && t.notes.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 font-sans selection:bg-black selection:text-white">
      
      {/* Sticky Header with Year Switcher, Navigation Tabs & Stats */}
      <Header
        selectedYear={selectedYear}
        onYearChange={(year) => {
          setSelectedYear(year);
          // Update selectedDate year anchor if needed
          const [_, m, d] = selectedDate.split('-');
          setSelectedDate(`${year}-${m}-${d}`);
        }}
        currentView={currentView}
        onViewChange={setCurrentView}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onOpenNewTaskModal={() => handleOpenNewModal(selectedDate)}
        tasks={filteredTasks}
        onExport={handleExportTasks}
        onImport={handleImportTasks}
        onResetTasks={handleResetTasks}
        onOpenInstallGuide={() => setIsInstallModalOpen(true)}
        user={user}
        onLoginWithGoogle={handleLoginWithGoogle}
        onLogout={handleLogout}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Banner highlighting checkmark & cross colors requirement */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-zinc-100 text-black">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-zinc-900">
                Personal Task Control • Monochrome Design with Accent Indicators
              </p>
              <p className="text-xs text-zinc-500 font-mono mt-0.5 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Green Checkmarks = Completed
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-rose-600 font-bold">
                  <XCircle className="w-3.5 h-3.5" /> Red Crosses = Incomplete
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleOpenNewModal(selectedDate)}
            className="text-xs font-mono font-bold underline text-zinc-700 hover:text-black"
          >
            + Jot New Task
          </button>
        </div>

        {/* View Routing */}
        {currentView === 'daily' && (
          <DailyView
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            tasks={filteredTasks}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDeleteTask}
            onEdit={handleEditTask}
            onQuickAddTask={handleSaveTask}
            onToggleSubtask={handleToggleSubtask}
          />
        )}

        {currentView === 'weekly' && (
          <WeeklyView
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            tasks={filteredTasks}
            onToggleStatus={handleToggleStatus}
            onOpenModalForDate={(dateStr) => handleOpenNewModal(dateStr)}
            onSelectDay={(dateStr) => {
              setSelectedDate(dateStr);
              setCurrentView('daily');
            }}
          />
        )}

        {currentView === 'monthly' && (
          <MonthlyView
            selectedYear={selectedYear}
            tasks={filteredTasks}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDeleteTask}
            onEdit={handleEditTask}
            onQuickAddTask={handleSaveTask}
            onSelectDate={(dateStr) => {
              setSelectedDate(dateStr);
              setCurrentView('daily');
            }}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-zinc-200 mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-zinc-700" />
            <span className="font-bold text-zinc-800">My Daily Planner Website</span>
            <span>— Annual Monthly Dates (January - December)</span>
          </div>
          <div className="flex items-center gap-1">
            <span>Designed for personal tasks</span>
          </div>
        </div>
      </footer>

      {/* Task Creation & Editing Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        initialDate={modalInitialDate}
        taskToEdit={taskToEdit}
      />

      {/* Mobile Download & Installation Instructions Modal */}
      <InstallGuideModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />

      {/* Floating Modern Custom Sync Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-zinc-900 text-white rounded-2xl p-4 shadow-2xl border border-zinc-700 flex items-center justify-between gap-3 animate-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <p className="text-xs font-semibold font-sans truncate leading-normal pr-2">
              {toast.message}
            </p>
          </div>
          <button 
            type="button" 
            onClick={() => setToast(null)} 
            className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
          >
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
}

