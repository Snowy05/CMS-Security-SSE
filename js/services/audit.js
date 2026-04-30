// audit log bits

import {
  addDoc,
  collection,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { db } from "../config.js";

export async function logAudit(
  action,
  userEmail,
  ticketId = null,
  details = {},
  tenantId = null
) {
  try {
    // drop one audit row in firestore
    await addDoc(collection(db, "audits"), {
      action,
      userEmail,
      ticketId,
      details,
      tenantId,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    // keep the full error out of the ui in prod
    console.error("Error logging audit:", error);
  }
}

// leave this on window for now
window.logAudit = logAudit;
