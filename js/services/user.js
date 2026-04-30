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


// Expose functions globally in development only, under a read-only namespace
//
// Weakness ID: W3
// Fix ID: F3 -Expose user management functions globally in development only, under a read-only namespace
// STRIDE THREAT: Information Disclosure, Tampering
// OWASP CATEGORY: A07 -Identification and Authentication Failures
// CWE WEAKNESS: CWE-285 Improper Authorization, CWE-200 - Information Exposure Through Environmental Variables
// CIA Triad protected: Confidentiality, Integrity
// ASVS REF: V2 - Authentication, V4 - Access Control
// D3FEND REF: D3-AA -Authentication and Authorization, D3-DLV
//
//Fix start here
if (
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
) {
  if (!window.cmsUser) {
    Object.defineProperty(window, 'cmsUser', {
      value: Object.freeze({
        getUsersByRole,
        getUserEmailsByRole
      }),
      writable: false,
      configurable: false,
      enumerable: true
    });
  }
}
      // End of fix

