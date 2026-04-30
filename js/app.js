// main app stuff

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";
import { auth } from "./config.js";

// watch auth state
onAuthStateChanged(auth, (user) => {
  if (user) {
    // user is in
    console.log("User signed in:", user.email);
    // maybe send them to the dashboard later
  } else {
    // user is out
    console.log("User signed out");
  }
});
