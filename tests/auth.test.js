import { vi, describe, test, expect, beforeEach } from "vitest";

// fake firebase bits
vi.mock("https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js", () => ({
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock(
  "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js",
  () => ({
    collection: vi.fn(),
    query: vi.fn(),
    where: vi.fn(),
    getDocs: vi.fn(),
    addDoc: vi.fn(),
  })
);

// fake config too
vi.mock("../js/config.js", () => ({
  auth: { currentUser: { email: "test@example.com" } },
  db: {},
}));

import * as authService from "../js/services/auth.js";
import {
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";
import {
  collection,
  query,
  where,
  getDocs,
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { auth, db } from "../js/config.js";

describe("Auth Service", () => {
  // clear old mock calls each test
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // login checks
  describe("login", () => {
    // makes sure firebase gets the right login info
    test("should call signInWithEmailAndPassword with correct parameters", async () => {
      const mockResult = { user: { email: "test@example.com" } };
      signInWithEmailAndPassword.mockResolvedValue(mockResult);

      const result = await authService.login("test@example.com", "password123");

      expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
        auth,
        "test@example.com",
        "password123"
      );
      expect(result).toEqual(mockResult);
    });

    // lets the login error come back up
    test("should throw error on login failure", async () => {
      const error = new Error("Invalid credentials");
      signInWithEmailAndPassword.mockRejectedValue(error);

      await expect(
        authService.login("test@example.com", "wrongpassword")
      ).rejects.toThrow("Invalid credentials");
    });
  });

  // logout checks
  describe("logout", () => {
    // just signs the user out
    test("should call signOut", async () => {
      signOut.mockResolvedValue();

      await authService.logout();

      expect(signOut).toHaveBeenCalledWith(auth);
    });
  });

  // getUserProfile checks
  describe("getUserProfile", () => {
    // grabs the saved profile when it exists
    test("should return user profile when found", async () => {
      const mockUserData = {
        role: "agent",
        firstName: "John",
        email: "test@example.com",
      };
      const mockQuerySnapshot = {
        empty: false,
        docs: [{ data: () => mockUserData }],
      };

      collection.mockReturnValue("collectionRef");
      query.mockReturnValue("queryRef");
      where.mockReturnValue("whereRef");
      getDocs.mockResolvedValue(mockQuerySnapshot);

      const result = await authService.getUserProfile();

      expect(collection).toHaveBeenCalledWith(db, "users");
      expect(where).toHaveBeenCalledWith("email", "==", "test@example.com");
      expect(query).toHaveBeenCalledWith("collectionRef", "whereRef");
      expect(getDocs).toHaveBeenCalledWith("queryRef");
      expect(result).toEqual(mockUserData);
    });

    // falls back to a basic profile if none is there
    test("should return default profile when user not found", async () => {
      const mockQuerySnapshot = {
        empty: true,
        docs: [],
      };

      collection.mockReturnValue("collectionRef");
      query.mockReturnValue("queryRef");
      where.mockReturnValue("whereRef");
      getDocs.mockResolvedValue(mockQuerySnapshot);

      const result = await authService.getUserProfile();

      expect(result).toEqual({
        role: "customer",
        firstName: "User",
        email: "test@example.com",
      });
    });
  });
});
