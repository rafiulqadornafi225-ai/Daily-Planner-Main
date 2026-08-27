import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, getFirestore, collection, doc, setDoc, deleteDoc, getDocs, query, where, writeBatch, limit } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Explicitly set permanent local storage persistence for lifetime offline-first session survival
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn("Failed to configure permanent local auth persistence:", err);
});

// Initialize Firestore with offline persistent cache
let dbInstance;
try {
  dbInstance = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    })
  });
} catch (e) {
  console.warn("Firestore persistent cache failed to initialize, falling back to standard memory cache:", e);
  dbInstance = getFirestore(app);
}

export const db = dbInstance;

const googleProvider = new GoogleAuthProvider();
// Direct prompt selection for seamless multi-account use
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const signInWithGoogle = async (): Promise<User> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    console.error("Google Sign-In failed:", error);
    // Standard error description
    throw new Error(error.message || "Could not complete sign-in. If you are in a preview window, please open this app in a new tab to complete Google login.");
  }
};

export const logoutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error: any) {
    console.error("Sign-Out failed:", error);
    throw new Error(error.message || "Could not log out.");
  }
};
