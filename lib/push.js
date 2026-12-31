'use client';

import { api } from './api';

// All public values from Firebase console > Project settings. The VAPID key is the
// "Web Push certificate" public key under Cloud Messaging.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
export const pushConfigured = Boolean(vapidKey && Object.values(firebaseConfig).every(Boolean));

const STORE = 'drx-push-token';
const stored = () => {
  try {
    return localStorage.getItem(STORE);
  } catch {
    return null;
  }
};

async function load() {
  const [{ initializeApp, getApps }, messaging] = await Promise.all([import('firebase/app'), import('firebase/messaging')]);
  if (!(await messaging.isSupported())) return null;
  const app = getApps()[0] || initializeApp(firebaseConfig);
  return { ...messaging, instance: messaging.getMessaging(app) };
}

async function register() {
  const fcm = await load();
  if (!fcm) throw new Error('This browser does not support push. On iPhone, add the app to your Home Screen first.');
  await navigator.serviceWorker.register('/sw.js');
  const serviceWorkerRegistration = await navigator.serviceWorker.ready;
  const token = await fcm.getToken(fcm.instance, { vapidKey, serviceWorkerRegistration });
  await api.post('/admin/push/tokens', { token });
  try {
    localStorage.setItem(STORE, token);
  } catch {
    /* private mode */
  }
}

export const pushEnabled = () => Boolean(stored()) && typeof Notification !== 'undefined' && Notification.permission === 'granted';

/** Call from a click: browsers only show the permission prompt for a user action. */
export async function enablePush() {
  if (typeof Notification === 'undefined') throw new Error('This browser does not support push. On iPhone, add the app to your Home Screen first.');
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications are blocked. Allow them in your browser settings.');
  await register();
}

/** On each visit, keeps the token current and tied to the present session. */
export async function refreshPush() {
  if (pushConfigured && pushEnabled()) await register().catch((e) => console.warn('[push]', e.message));
}

export async function disablePush() {
  const token = stored();
  if (!token) return;
  await api.post('/admin/push/tokens/remove', { token }).catch(() => {});
  try {
    localStorage.removeItem(STORE);
  } catch {
    /* private mode */
  }
}
