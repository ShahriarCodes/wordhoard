// Account sign-in and progress sync through Firebase (Auth + Firestore).
import { FIREBASE_CONFIG } from './firebase-config.js';

const V = '10.12.2';
const SDK = name => import(`https://www.gstatic.com/firebasejs/${V}/firebase-${name}.js`);

if (FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey) {
  try {
    const [{ initializeApp }, A, F] = await Promise.all([SDK('app'), SDK('auth'), SDK('firestore')]);
    const app = initializeApp(FIREBASE_CONFIG);
    const auth = A.getAuth(app);
    const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache() });

    window.WH_AUTH = {
      signIn: (e, p) => A.signInWithEmailAndPassword(auth, e, p),
      signUp: (e, p) => A.createUserWithEmailAndPassword(auth, e, p),
      signOut: () => A.signOut(auth),
      reset: e => A.sendPasswordResetEmail(auth, e)
    };
    // Show the sign-in form straight away; onAuthStateChanged replaces it once Firebase knows.
    window.dispatchEvent(new CustomEvent('wh-cloud', { detail: null }));

    A.onAuthStateChanged(auth, user => {
      if (!user) { window.dispatchEvent(new CustomEvent('wh-cloud', { detail: null })); return; }
      const ref = F.doc(db, 'users', user.uid);
      const wrapped = {
        set: d => F.setDoc(ref, d),
        onSnapshot: (next, err) => F.onSnapshot(ref,
          s => next({ exists: s.exists(), data: () => s.data(), metadata: s.metadata }), err)
      };
      window.dispatchEvent(new CustomEvent('wh-cloud', { detail: { ref: wrapped, email: user.email } }));
    });
  } catch (e) {
    console.warn('Sync unavailable', e);
  }
}
