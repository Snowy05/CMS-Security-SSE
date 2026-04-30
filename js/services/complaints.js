// complaint service bits

import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
  updateDoc,
  doc,
  deleteDoc,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { db } from "../config.js";

export function submitComplaint(
  customerEmail,
  title,
  description,
  tenantId,
  customerName,
  customerPhone
) {
  // save the complaint first
  return addDoc(collection(db, "complaints"), {
    customerEmail,
    title,
    description,
    timestamp: serverTimestamp(),
    status: "open",
    assignedTo: null,
    resolvedBy: null,
    resolvedAt: null,
    feedback: null,
    refNumber: "REF-" + Date.now(),
    tenantId,
    customerName,
    customerPhone,
  }).then((docRef) => {
    // then leave a tiny audit trail
    window.logAudit("create", customerEmail, docRef.id, { title, tenantId });
    return docRef;
  });
}

export function getComplaints(customerEmail, tenantId) {
  // customer view only gets their own stuff
  const q = query(
    collection(db, "complaints"),
    where("customerEmail", "==", customerEmail),
    where("tenantId", "==", tenantId)
  );
  return getDocs(q);
}
export function getAllComplaints(tenantId) {
  let q;
  if (tenantId) {
    // most pages stay inside one tenant
    q = query(collection(db, "complaints"), where("tenantId", "==", tenantId));
  } else {
    q = collection(db, "complaints");
  }
  return getDocs(q);
}

export function assignComplaint(
  complaintId,
  supportEmail,
  userEmail,
  tenantId
) {
  return updateDoc(doc(db, "complaints", complaintId), {
    assignedTo: supportEmail,
    status: "assigned",
  }).then(() => {
    // keep a note about who got it
    window.logAudit(
      "assign",
      userEmail,
      complaintId,
      { assignedTo: supportEmail },
      tenantId
    );
  });
}

export function resolveComplaint(complaintId, resolverEmail, tenantId) {
  return updateDoc(doc(db, "complaints", complaintId), {
    status: "resolved",
    resolvedBy: resolverEmail,
    resolvedAt: serverTimestamp(),
  }).then(() => {
    // same idea here, just log the finish
    window.logAudit("resolve", resolverEmail, complaintId, {}, tenantId);
  });
}

export function addFeedback(complaintId, feedback) {
  return updateDoc(doc(db, "complaints", complaintId), {
    feedback,
  });
}

export function getAssignedComplaints(supportEmail, tenantId) {
  const q = query(
    collection(db, "complaints"),
    where("assignedTo", "==", supportEmail),
    where("tenantId", "==", tenantId)
  );
  return getDocs(q);
}

export function deleteComplaint(complaintId, userEmail, tenantId) {
  return deleteDoc(doc(db, "complaints", complaintId)).then(() => {
    // leave one last audit note before its gone
    window.logAudit("delete", userEmail, complaintId, {}, tenantId);
  });
}

// still putting these on window for now
// security wise this isnt the best, but it matches the rest of the app
window.submitComplaint = submitComplaint;
window.getComplaints = getComplaints;
window.getAllComplaints = getAllComplaints;
window.assignComplaint = assignComplaint;
window.resolveComplaint = resolveComplaint;
window.addFeedback = addFeedback;
window.getAssignedComplaints = getAssignedComplaints;
window.deleteComplaint = deleteComplaint;
