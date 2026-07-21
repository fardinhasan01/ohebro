import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';
import {
  getAuth,
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCfLTf3NJ_Cx_C83Ssn0_2xf_gaj752qU0",
  authDomain: "tusharbro-de497.firebaseapp.com",
  projectId: "tusharbro-de497",
  storageBucket: "tusharbro-de497.firebasestorage.app",
  messagingSenderId: "371125213846",
  appId: "1:371125213846:web:8771f4e98423c2705fc0b7",
  measurementId: "G-7PZ782Y8ZG",
  databaseURL: "https://tusharbro-de497-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);

const database = getDatabase(app);
const storage = getStorage(app);

/** Persist login across APK restarts (IndexedDB + localStorage fallback). */
let auth;
try {
  auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  });
} catch {
  auth = getAuth(app);
}

export { database, database as db, storage, auth, app };
