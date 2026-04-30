import { vi, describe, test, expect, beforeEach } from "vitest";

// fake firebase bits
vi.mock(
  "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js",
  () => ({
    collection: vi.fn(),
    addDoc: vi.fn(),
    serverTimestamp: vi.fn(),
  })
);

// fake config too
vi.mock("../js/config.js", () => ({
  db: {},
}));

import { logAudit } from "../js/services/audit.js";
import {
  collection,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { db } from "../js/config.js";

describe("Audit Service", () => {
  // clear old mock calls each test
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // logAudit checks
  describe("logAudit", () => {
    // makes sure all fields get sent through
    test("should add audit document with all parameters", async () => {
      const mockDocRef = { id: "audit123" };
      addDoc.mockResolvedValue(mockDocRef);
      collection.mockReturnValue("collectionRef");
      serverTimestamp.mockReturnValue("timestamp");

      await logAudit(
        "create",
        "user@example.com",
        "ticket123",
        { title: "Test" },
        "tenant1"
      );

      expect(collection).toHaveBeenCalledWith(db, "audits");
      expect(addDoc).toHaveBeenCalledWith("collectionRef", {
        action: "create",
        userEmail: "user@example.com",
        ticketId: "ticket123",
        details: { title: "Test" },
        tenantId: "tenant1",
        timestamp: "timestamp",
      });
    });

    // fills in the default bits when args are missing
    test("should add audit document with default parameters", async () => {
      const mockDocRef = { id: "audit123" };
      addDoc.mockResolvedValue(mockDocRef);
      collection.mockReturnValue("collectionRef");
      serverTimestamp.mockReturnValue("timestamp");

      await logAudit("view", "user@example.com");

      expect(addDoc).toHaveBeenCalledWith("collectionRef", {
        action: "view",
        userEmail: "user@example.com",
        ticketId: null,
        details: {},
        tenantId: null,
        timestamp: "timestamp",
      });
    });

    // doesnt crash hard if firestore fails
    test("should handle errors gracefully", async () => {
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const error = new Error("Firestore error");
      addDoc.mockRejectedValue(error);
      collection.mockReturnValue("collectionRef");
      serverTimestamp.mockReturnValue("timestamp");

      await logAudit("create", "user@example.com", "ticket123");

      expect(consoleSpy).toHaveBeenCalledWith("Error logging audit:", error);
      consoleSpy.mockRestore();
    });
  });
});
