import { vi, describe, test, expect, beforeEach } from "vitest";

// fake firebase bits
vi.mock(
  "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js",
  () => ({
    collection: vi.fn(),
    addDoc: vi.fn(),
    query: vi.fn(),
    where: vi.fn(),
    getDocs: vi.fn(),
    serverTimestamp: vi.fn(),
    updateDoc: vi.fn(),
    doc: vi.fn(),
    deleteDoc: vi.fn(),
  })
);

// fake config too
vi.mock("../js/config.js", () => ({
  db: {},
}));

// fake audit helper on window
global.window = {
  logAudit: vi.fn(),
};

import * as complaintsService from "../js/services/complaints.js";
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
import { db } from "../js/config.js";

describe("Complaints Service", () => {
  // clear old mock calls each test
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // submitComplaint checks
  describe("submitComplaint", () => {
    // makes sure a complaint gets made and logged
    test("should add complaint document and log audit", async () => {
      const mockDocRef = { id: "complaint123" };
      addDoc.mockResolvedValue(mockDocRef);
      collection.mockReturnValue("collectionRef");
      serverTimestamp.mockReturnValue("timestamp");

      const result = await complaintsService.submitComplaint(
        "customer@example.com",
        "Test Complaint",
        "Description",
        "tenant1",
        "John Doe",
        "123-456-7890"
      );

      expect(collection).toHaveBeenCalledWith(db, "complaints");
      expect(addDoc).toHaveBeenCalledWith("collectionRef", {
        customerEmail: "customer@example.com",
        title: "Test Complaint",
        description: "Description",
        timestamp: "timestamp",
        status: "open",
        assignedTo: null,
        resolvedBy: null,
        resolvedAt: null,
        feedback: null,
        refNumber: expect.stringContaining("REF-"),
        tenantId: "tenant1",
        customerName: "John Doe",
        customerPhone: "123-456-7890",
      });
      expect(window.logAudit).toHaveBeenCalledWith(
        "create",
        "customer@example.com",
        "complaint123",
        { title: "Test Complaint", tenantId: "tenant1" }
      );
      expect(result).toEqual(mockDocRef);
    });

    // fails cleanly if addDoc blows up
    test("should handle addDoc error", async () => {
      const error = new Error("Firestore error");
      addDoc.mockRejectedValue(error);
      collection.mockReturnValue("collectionRef");
      serverTimestamp.mockReturnValue("timestamp");

      await expect(
        complaintsService.submitComplaint(
          "customer@example.com",
          "Test Complaint",
          "Description",
          "tenant1",
          "John Doe",
          "123-456-7890"
        )
      ).rejects.toThrow("Firestore error");
    });
  });

  // getComplaints checks
  describe("getComplaints", () => {
    // pulls the right customer and tenant combo
    test("should query complaints by customer email and tenantId", async () => {
      const mockQuerySnapshot = { docs: [] };
      collection.mockReturnValue("collectionRef");
      query.mockReturnValue("queryRef");
      where.mockReturnValue("whereRef");
      getDocs.mockResolvedValue(mockQuerySnapshot);

      const result = await complaintsService.getComplaints(
        "customer@example.com",
        "tenant1"
      );

      expect(collection).toHaveBeenCalledWith(db, "complaints");
      expect(where).toHaveBeenCalledWith(
        "customerEmail",
        "==",
        "customer@example.com"
      );
      expect(where).toHaveBeenCalledWith("tenantId", "==", "tenant1");
      expect(query).toHaveBeenCalledWith(
        "collectionRef",
        "whereRef",
        "whereRef"
      );
      expect(getDocs).toHaveBeenCalledWith("queryRef");
      expect(result).toEqual(mockQuerySnapshot);
    });
  });

  // getAllComplaints checks
  describe("getAllComplaints", () => {
    // gets all complaints for one tenant
    test("should query all complaints with tenantId", async () => {
      const mockQuerySnapshot = { docs: [] };
      collection.mockReturnValue("collectionRef");
      query.mockReturnValue("queryRef");
      where.mockReturnValue("whereRef");
      getDocs.mockResolvedValue(mockQuerySnapshot);

      const result = await complaintsService.getAllComplaints("tenant1");

      expect(collection).toHaveBeenCalledWith(db, "complaints");
      expect(where).toHaveBeenCalledWith("tenantId", "==", "tenant1");
      expect(query).toHaveBeenCalledWith("collectionRef", "whereRef");
      expect(getDocs).toHaveBeenCalledWith("queryRef");
      expect(result).toEqual(mockQuerySnapshot);
    });

    // gets every complaint when tenant is missing
    test("should query all complaints without tenantId", async () => {
      const mockQuerySnapshot = { docs: [] };
      collection.mockReturnValue("collectionRef");
      getDocs.mockResolvedValue(mockQuerySnapshot);

      const result = await complaintsService.getAllComplaints();

      expect(collection).toHaveBeenCalledWith(db, "complaints");
      expect(getDocs).toHaveBeenCalledWith("collectionRef");
      expect(result).toEqual(mockQuerySnapshot);
    });
  });

  // assignComplaint checks
  describe("assignComplaint", () => {
    // assigns it and logs who got it
    test("should update complaint and log audit", async () => {
      updateDoc.mockResolvedValue();
      doc.mockReturnValue("docRef");

      await complaintsService.assignComplaint(
        "complaint123",
        "support@example.com",
        "agent@example.com",
        "tenant1"
      );

      expect(doc).toHaveBeenCalledWith(db, "complaints", "complaint123");
      expect(updateDoc).toHaveBeenCalledWith("docRef", {
        assignedTo: "support@example.com",
        status: "assigned",
      });
      expect(window.logAudit).toHaveBeenCalledWith(
        "assign",
        "agent@example.com",
        "complaint123",
        { assignedTo: "support@example.com" },
        "tenant1"
      );
    });

    // bubbles up assign errors
    test("should handle updateDoc error", async () => {
      const error = new Error("Update failed");
      updateDoc.mockRejectedValue(error);
      doc.mockReturnValue("docRef");

      await expect(
        complaintsService.assignComplaint(
          "complaint123",
          "support@example.com",
          "agent@example.com",
          "tenant1"
        )
      ).rejects.toThrow("Update failed");
    });
  });

  // resolveComplaint checks
  describe("resolveComplaint", () => {
    // marks it resolved and logs it
    test("should update complaint and log audit", async () => {
      updateDoc.mockResolvedValue();
      doc.mockReturnValue("docRef");
      serverTimestamp.mockReturnValue("timestamp");

      await complaintsService.resolveComplaint(
        "complaint123",
        "support@example.com",
        "tenant1"
      );

      expect(doc).toHaveBeenCalledWith(db, "complaints", "complaint123");
      expect(updateDoc).toHaveBeenCalledWith("docRef", {
        status: "resolved",
        resolvedBy: "support@example.com",
        resolvedAt: "timestamp",
      });
      expect(window.logAudit).toHaveBeenCalledWith(
        "resolve",
        "support@example.com",
        "complaint123",
        {},
        "tenant1"
      );
    });

    // bubbles up resolve errors
    test("should handle updateDoc error", async () => {
      const error = new Error("Resolve failed");
      updateDoc.mockRejectedValue(error);
      doc.mockReturnValue("docRef");
      serverTimestamp.mockReturnValue("timestamp");

      await expect(
        complaintsService.resolveComplaint(
          "complaint123",
          "support@example.com",
          "tenant1"
        )
      ).rejects.toThrow("Resolve failed");
    });
  });

  // addFeedback checks
  describe("addFeedback", () => {
    // drops feedback onto the ticket
    test("should update complaint with feedback", async () => {
      updateDoc.mockResolvedValue();
      doc.mockReturnValue("docRef");

      await complaintsService.addFeedback("complaint123", "Good service");

      expect(doc).toHaveBeenCalledWith(db, "complaints", "complaint123");
      expect(updateDoc).toHaveBeenCalledWith("docRef", {
        feedback: "Good service",
      });
    });
  });

  // getAssignedComplaints checks
  describe("getAssignedComplaints", () => {
    // gets only the support person's tickets
    test("should query complaints assigned to support person", async () => {
      const mockQuerySnapshot = { docs: [] };
      collection.mockReturnValue("collectionRef");
      query.mockReturnValue("queryRef");
      where.mockReturnValue("whereRef");
      getDocs.mockResolvedValue(mockQuerySnapshot);

      const result = await complaintsService.getAssignedComplaints(
        "support@example.com",
        "tenant1"
      );

      expect(collection).toHaveBeenCalledWith(db, "complaints");
      expect(where).toHaveBeenCalledWith(
        "assignedTo",
        "==",
        "support@example.com"
      );
      expect(where).toHaveBeenCalledWith("tenantId", "==", "tenant1");
      expect(query).toHaveBeenCalledWith(
        "collectionRef",
        "whereRef",
        "whereRef"
      );
      expect(getDocs).toHaveBeenCalledWith("queryRef");
      expect(result).toEqual(mockQuerySnapshot);
    });
  });

  // deleteComplaint checks
  describe("deleteComplaint", () => {
    // deletes it and leaves an audit note
    test("should delete complaint and log audit", async () => {
      deleteDoc.mockResolvedValue();
      doc.mockReturnValue("docRef");

      await complaintsService.deleteComplaint(
        "complaint123",
        "agent@example.com",
        "tenant1"
      );

      expect(doc).toHaveBeenCalledWith(db, "complaints", "complaint123");
      expect(deleteDoc).toHaveBeenCalledWith("docRef");
      expect(window.logAudit).toHaveBeenCalledWith(
        "delete",
        "agent@example.com",
        "complaint123",
        {},
        "tenant1"
      );
    });

    // bubbles up delete errors
    test("should handle deleteDoc error", async () => {
      const error = new Error("Delete failed");
      deleteDoc.mockRejectedValue(error);
      doc.mockReturnValue("docRef");

      await expect(
        complaintsService.deleteComplaint(
          "complaint123",
          "agent@example.com",
          "tenant1"
        )
      ).rejects.toThrow("Delete failed");
    });
  });
});
