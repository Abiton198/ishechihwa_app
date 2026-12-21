/**
 * Firebase initialization module.
 * Reads configuration from Vite environment variables (.env).
 *
 * If Firebase environment variables are not provided yet, `isFirebaseConfigured`
 * will be `false`, and the app seamlessly falls back to local state + localStorage
 * so you can run and demo the app immediately before connecting your Firebase project.
 */

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

/** True only when the required Firebase keys are present in .env */
export const isFirebaseConfigured: boolean = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
} else {
  console.info(
    '[Firebase] Env variables not detected. Running in Local Preview Mode (localStorage). ' +
      'Copy .env.example to .env and add your Firebase config to enable real-time Firestore sync.'
  );
}

export { app, db };
