/**
 * Firebase initialisation for the `ecomvestwiki` project.
 *
 * This is a SEPARATE Firebase project from `openclawagentv1` (the P&L
 * dashboard) — separate Firestore, separate hosting and deploy path. Deploying
 * the wiki cannot touch the dashboard's bundle or service worker. That isolation
 * is the entire point of the split (PLAN §1).
 *
 * Firestore only: there is no Auth in this app. The wiki is open — anyone with
 * the URL reads it, the way a wiki is read — so nothing here signs anybody in
 * and nothing downstream knows who is looking. Access control is entirely in
 * firestore.rules, which allow reads and refuse writes to the procedure text.
 *
 * These keys are public by design: a Firebase web API key is an identifier, not
 * a secret. It was never the thing keeping anyone out.
 */
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDrf1CUGbRTT7GLe-Uos-VLkkG27phz0Vg',
  authDomain: 'ecomvestwiki.firebaseapp.com',
  projectId: 'ecomvestwiki',
  storageBucket: 'ecomvestwiki.firebasestorage.app',
  messagingSenderId: '524497789513',
  appId: '1:524497789513:web:ff233e74a9b494025b9598',
  measurementId: 'G-VJXKBCH985',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Analytics is intentionally NOT initialised. It would pull gtag over the
// network, which the CSP blocks, and an internal SOP library has nothing to
// measure that justifies it.
