// auth service bits

import {
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";
import {
  addDoc,
  collection,
  query,
  where,
  getDocs,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { auth, db } from "../config.js";

export async function login(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function logout() {
  return signOut(auth);
}

export async function getUserProfile() {
  // trim it so weird spaces dont mess up the lookup
  const email = auth.currentUser.email.trim();
  const q = query(collection(db, "users"), where("email", "==", email));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    const data = querySnapshot.docs[0].data();
    return data;
  } else {
    // fall back to a plain profile if none was saved yet
    return { role: "customer", firstName: "User", email };
  }
}

// keeping these on window for now
window.login = login;
window.logout = logout;
window.getUserProfile = getUserProfile;

export async function getUsersByRole(role) {
  // this one still needs a real query later
  // leaving it blank for now keeps the old flow working
}
