import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue, push, update, get, set } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const db = getDatabase(initializeApp({
  apiKey: "AIzaSyB1u4-LexGPEldFMKa3Pg7YmYDTYdqYtM8",
  authDomain: "information-fc4cf.firebaseapp.com",
  databaseURL: "https://information-fc4cf-default-rtdb.firebaseio.com",
  projectId: "information-fc4cf",
  storageBucket: "information-fc4cf.firebasestorage.app",
  messagingSenderId: "519622192167",
  appId: "1:519622192167:android:c4a9d635780e52e9e73202"
}));

window.FB = { db, ref, onValue, push, update, get, set };

// বাকি কোডের টুকরোগুলো ক্রমানুসারে লোড হবে
const PARTS = ['app-01-core.js', 'app-02-auth.js', 'app-03-tabs.js', 'app-04-listeners.js', 'app-05-user-orders.js', 'app-06-slider.js', 'app-07-menu-order.js', 'app-08-viewer.js', 'app-09-payment-profile.js', 'app-10-boot.js', 'app-11-nav.js'];
(async () => {
  for (const p of PARTS) {
    await new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = p; s.async = false; s.onload = ok;
      s.onerror = () => no(new Error('লোড হয়নি: ' + p));
      document.body.appendChild(s);
    });
  }
})().catch(e => console.error(e));
