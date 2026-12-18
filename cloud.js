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
      google: () => A.signInWithPopup(auth, new A.GoogleAuthProvider()),
      signIn: (e, p) => A.signInWithEmailAndPassword(auth, e, p),
      signUp: (e, p) => A.createUserWithEmailAndPassword(auth, e, p),
      signOut: () => A.signOut(auth),
      reset: e => A.sendPasswordResetEmail(auth, e)
    };
    // Firebase keeps the session on this device, so each person signs in once per device.
    A.onAuthStateChanged(auth, user => {
      if (!user) { window.dispatchEvent(new CustomEvent('wh-cloud', { detail: null })); return; }
      const ref = F.doc(db, 'users', user.uid);
      const wrapped = {
        set: d => F.setDoc(ref, d),
        onSnapshot: (next, err) => F.onSnapshot(ref,
          s => next({ exists: s.exists(), data: () => s.data(), metadata: s.metadata }), err)
      };
      window.dispatchEvent(new CustomEvent('wh-cloud', { detail: { ref: wrapped, email: user.email, uid: user.uid, name: user.displayName || '' } }));
    });
  } catch (e) {
    console.warn('Sync unavailable', e);
  }
}
