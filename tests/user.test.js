import { vi, describe, test, expect, beforeEach } from "vitest";

// fake firebase bits
vi.mock(
  "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js",
  () => ({
    collection: vi.fn(),
    query: vi.fn(),
    where: vi.fn(),
    getDocs: vi.fn(),
  })
);

// fake config too
vi.mock("../js/config.js", () => ({
  db: {},
  auth: { currentUser: { email: "test@example.com" } },
}));

import * as userService from "../js/services/user.js";
import {
  collection,
  query,
  where,
  getDocs,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { db } from "../js/config.js";

describe("User Service", () => {
  // clear old mock calls each test
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // getUsersByRole checks
  describe("getUsersByRole", () => {
    // gets the right users when role and tenant both matter
    test("should return users with matching role and tenantId", async () => {
      const mockQuerySnapshot = {
        docs: [
          {
            data: () => ({
              email: "user1@example.com",
              role: "agent",
              tenantId: "tenant1",
            }),
          },
          {
            data: () => ({
              email: "user2@example.com",
              role: "agent",
              tenantId: "tenant1",
            }),
          },
        ],
      };

      collection.mockReturnValue("collectionRef");
      query.mockReturnValue("queryRef");
      where.mockReturnValue("whereRef");
      getDocs.mockResolvedValue(mockQuerySnapshot);

      const result = await userService.getUsersByRole("agent", "tenant1");

      expect(collection).toHaveBeenCalledWith(db, "users");
      expect(where).toHaveBeenCalledWith("role", "==", "agent");
      expect(where).toHaveBeenCalledWith("tenantId", "==", "tenant1");
      expect(query).toHaveBeenCalledWith(
        "collectionRef",
        "whereRef",
        "whereRef"
      );
      expect(getDocs).toHaveBeenCalledWith("queryRef");
      expect(result).toEqual([
        { email: "user1@example.com", role: "agent", tenantId: "tenant1" },
        { email: "user2@example.com", role: "agent", tenantId: "tenant1" },
      ]);
    });

    // same idea but with no tenant filter
    test("should return users with matching role without tenantId", async () => {
      const mockQuerySnapshot = {
        docs: [
          { data: () => ({ email: "user1@example.com", role: "customer" }) },
        ],
      };

      collection.mockReturnValue("collectionRef");
      query.mockReturnValue("queryRef");
      where.mockReturnValue("whereRef");
      getDocs.mockResolvedValue(mockQuerySnapshot);

      const result = await userService.getUsersByRole("customer");

      expect(collection).toHaveBeenCalledWith(db, "users");
      expect(where).toHaveBeenCalledWith("role", "==", "customer");
      expect(query).toHaveBeenCalledWith("collectionRef", "whereRef");
      expect(getDocs).toHaveBeenCalledWith("queryRef");
      expect(result).toEqual([
        { email: "user1@example.com", role: "customer" },
      ]);
    });
  });

  // getUserEmailsByRole checks
  describe("getUserEmailsByRole", () => {
    // pulls just the emails out of the user list
    test("should return emails of users with matching role", async () => {
      const mockQuerySnapshot = {
        docs: [
          { data: () => ({ email: "user1@example.com", role: "agent" }) },
          { data: () => ({ email: "user2@example.com", role: "agent" }) },
        ],
      };

      collection.mockReturnValue("collectionRef");
      query.mockReturnValue("queryRef");
      where.mockReturnValue("whereRef");
      getDocs.mockResolvedValue(mockQuerySnapshot);

      const result = await userService.getUserEmailsByRole("agent", "tenant1");

      expect(result).toEqual(["user1@example.com", "user2@example.com"]);
    });
  });
});
