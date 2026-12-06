import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage } from "firebase/storage";
import configuration from "../firebase-config.json";

export const firebaseApp = initializeApp(configuration);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);

// Emulators are compile-time, development-only configuration. Production never
// accepts a URL parameter or local-storage flag that can bypass authentication.
if (
  import.meta.env.DEV &&
  import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true"
) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectStorageEmulator(storage, "127.0.0.1", 9199);
}

export function mediaUrl(path: string) {
  if (!/^activity-media\/[\w-]+\/[\w.-]+$/.test(path)) return "";
  const origin =
    import.meta.env.DEV &&
    import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true"
      ? "http://127.0.0.1:9199"
      : "https://firebasestorage.googleapis.com";
  // No long-lived download token: Firebase rules decide whether this activity
  // is public. Drafts and archived activities cannot be fetched anonymously.
  return `${origin}/v0/b/${configuration.storageBucket}/o/${encodeURIComponent(path)}?alt=media`;
}
