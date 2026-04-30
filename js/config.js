// firebase setup stuff
// swap this with your own firebase config
const firebaseConfig = {
  apiKey: "AIzaSyB_T4_a9TSBSzaOC607SUR8MId2D-Rn568",
  authDomain: "cmssankov.firebaseapp.com",
  projectId: "cmssankov",
  storageBucket: "cmssankov.firebasestorage.app",
  messagingSenderId: "707357635370",
  appId: "1:707357635370:web:8eb67af4e2ba494f796453",
  measurementId: "G-NJGGW5EF3Q",
};

// start firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// load saved acessibility stuff
document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("highContrast") === "true") {
    document.body.classList.add("high-contrast");
  }
  if (localStorage.getItem("largeText") === "true") {
    document.body.classList.add("large-text");
  }
});

export { auth, db };
