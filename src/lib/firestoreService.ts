import { db } from './firebase';
import { collection, doc, setDoc, deleteDoc, getDocs, getDocsFromCache, query, where, writeBatch } from 'firebase/firestore';
import { Task } from '../types';

const TASKS_COLLECTION = 'tasks';

/**
 * Fetches all tasks for a specific user from Firestore, utilizing offline cache first if offline
 */
export async function getUserTasks(userId: string): Promise<Task[]> {
  const tasksRef = collection(db, TASKS_COLLECTION);
  const q = query(tasksRef, where('userId', '==', userId));

  // Try Cache First for immediate, instant load (with zero delay offline)
  try {
    const cachedSnapshot = await getDocsFromCache(q);
    if (!cachedSnapshot.empty) {
      const tasks: Task[] = [];
      cachedSnapshot.forEach((doc) => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          title: data.title || '',
          date: data.date || '',
          completed: !!data.completed,
          priority: data.priority || 'medium',
          category: data.category || 'personal',
          time: data.time || undefined,
          notes: data.notes || undefined,
          subtasks: data.subtasks || undefined,
        });
      });
      console.log(`Loaded ${tasks.length} tasks instantly from Firestore offline cache.`);
      
      // Concurrently kick off a network fetch to sync/update behind the scenes,
      // so we have fresh data but don't block the user's start-up experience!
      getDocs(q).then(() => {
        console.log("Firestore background sync completed successfully.");
      }).catch((err) => {
        console.warn("Firestore background sync failed (expected when offline):", err);
      });

      return tasks;
    }
  } catch (cacheError) {
    console.warn("Firestore cache fetch failed or empty:", cacheError);
  }

  // Fallback to standard network query if cache was empty or failed
  try {
    const querySnapshot = await getDocs(q);
    const tasks: Task[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      tasks.push({
        id: doc.id,
        title: data.title || '',
        date: data.date || '',
        completed: !!data.completed,
        priority: data.priority || 'medium',
        category: data.category || 'personal',
        time: data.time || undefined,
        notes: data.notes || undefined,
        subtasks: data.subtasks || undefined,
      });
    });
    return tasks;
  } catch (error) {
    console.error("Firestore network fetch failed:", error);
    // Ultimate fallback: try cache one more time even if it was empty earlier
    try {
      const fallbackSnapshot = await getDocsFromCache(q);
      const tasks: Task[] = [];
      fallbackSnapshot.forEach((doc) => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          title: data.title || '',
          date: data.date || '',
          completed: !!data.completed,
          priority: data.priority || 'medium',
          category: data.category || 'personal',
          time: data.time || undefined,
          notes: data.notes || undefined,
          subtasks: data.subtasks || undefined,
        });
      });
      return tasks;
    } catch (finalError) {
      console.error("All firestore fetch attempts failed:", finalError);
      throw error;
    }
  }
}

/**
 * Saves or updates a single task in Firestore
 */
export async function saveUserTask(userId: string, task: Task): Promise<void> {
  try {
    const docRef = doc(db, TASKS_COLLECTION, task.id);
    await setDoc(docRef, {
      ...task,
      userId
    }, { merge: true });
  } catch (error) {
    console.error("Error saving task:", error);
    throw error;
  }
}

/**
 * Deletes a single task from Firestore
 */
export async function deleteUserTask(taskId: string): Promise<void> {
  try {
    const docRef = doc(db, TASKS_COLLECTION, taskId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting task:", error);
    throw error;
  }
}

/**
 * Syncs multiple guest tasks to Firestore on initial Google Sign-In
 */
export async function syncGuestTasks(userId: string, guestTasks: Task[]): Promise<void> {
  if (guestTasks.length === 0) return;
  try {
    const batch = writeBatch(db);
    
    // Firestore batch limit is 500 operations
    const tasksToSync = guestTasks.slice(0, 450);
    
    tasksToSync.forEach((task) => {
      const docRef = doc(db, TASKS_COLLECTION, task.id);
      batch.set(docRef, {
        ...task,
        userId
      }, { merge: true });
    });
    
    await batch.commit();
  } catch (error) {
    console.error("Error syncing guest tasks:", error);
    throw error;
  }
}
