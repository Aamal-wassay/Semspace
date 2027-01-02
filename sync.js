// sync.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import { getFirestore, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBn4zOap3uJ0xaCq7fLt9TlbuNyVJVPDDQ",
  authDomain: "semspace-5754a.firebaseapp.com",
  projectId: "semspace-5754a",
  storageBucket: "semspace-5754a.firebasestorage.app",
  messagingSenderId: "802236498741",
  appId: "1:802236498741:web:701a672aafdfa535dbc27c"
};

// Personal sync ID (keep this the same on your phone and laptop)
const SYNC_ID = localStorage.getItem("semspace_sync_id") || "my-semspace-personal-01";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const docRef = doc(db, "semspace_data", SYNC_ID);

// Push current localStorage to Firebase
export async function pushToCloud(keysToSync) {
  const payload = {};
  keysToSync.forEach(key => {
    const val = localStorage.getItem(key);
    if (val !== null) payload[key] = val;
  });
  payload._updatedAt = Date.now();

  try {
    await setDoc(docRef, payload, { merge: true });
    console.log("Synced to cloud!");
  } catch (err) {
    console.warn("Offline or sync failed — saved locally:", err);
  }
}

// Listen for live changes from your other devices
export function listenForCloudUpdates(keysToSync, onUpdateCallback) {
  onSnapshot(docRef, (snapshot) => {
    if (!snapshot.exists()) return;
    const data = snapshot.data();

    let changed = false;
    keysToSync.forEach(key => {
      if (data[key] !== undefined && data[key] !== localStorage.getItem(key)) {
        localStorage.setItem(key, data[key]);
        changed = true;
      }
    });

    if (changed && typeof onUpdateCallback === "function") {
      onUpdateCallback();
    }
  });
}
