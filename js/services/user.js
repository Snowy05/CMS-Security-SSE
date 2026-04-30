// user service bits

import {
  collection,
  query,
  where,
  getDocs,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { db } from "../config.js";

async function getUsersByRole(role, tenantId) {
  let q;
  if (tenantId) {
    q = query(
      collection(db, "users"),
      where("role", "==", role),
      where("tenantId", "==", tenantId)
    );
  } else {
    q = query(collection(db, "users"), where("role", "==", role));
  }
  // run it and keep just the raw user data
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => doc.data());
}

async function getUserEmailsByRole(role, tenantId) {
  const users = await getUsersByRole(role, tenantId);
  return users.map((user) => user.email);
}

// export the helpers
export { getUsersByRole, getUserEmailsByRole };

// still dropping these on window for now
// security note, globals can get messy real fast
window.getUsersByRole = getUsersByRole;
window.getUserEmailsByRole = getUserEmailsByRole;
