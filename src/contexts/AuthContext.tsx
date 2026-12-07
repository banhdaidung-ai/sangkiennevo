"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { DEMO_PROFILES, NEVO_DEPARTMENTS } from "@/config/brand";
import type { UserProfile, UserRole } from "@/types/innovation";

const DEMO_PASSWORD = "NevoPortal@2026";

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (params: {
    email: string;
    password: string;
    displayName: string;
    employeeCode: string;
    department: string;
  }) => Promise<void>;
  signInDemoProfile: (profileKey: "employee" | "reviewer" | "admin") => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function resolveBootstrapRole(email: string): UserRole {
  const lower = email.trim().toLowerCase();
  if (lower === "anh.lh@nevo.vn") return "ADMIN";
  if (lower === "quan.tm@nevo.vn") return "REVIEWER";
  return "EMPLOYEE";
}

async function ensureUserProfileDocument(
  fbUser: User,
  overrides?: {
    displayName?: string;
    employeeCode?: string;
    department?: string;
  }
): Promise<UserProfile> {
  const userRef = doc(db, "users", fbUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    return snap.data() as UserProfile;
  }

  const email = fbUser.email || `${fbUser.uid.slice(0, 6)}@nevo.vn`;
  const matchedDemo = DEMO_PROFILES.find(
    (p) => p.email.toLowerCase() === email.toLowerCase()
  );

  const displayName =
    overrides?.displayName?.trim() ||
    matchedDemo?.displayName ||
    fbUser.displayName ||
    email.split("@")[0];

  const employeeCode =
    overrides?.employeeCode?.trim().toUpperCase() ||
    matchedDemo?.employeeCode ||
    `NV${Math.floor(1000 + Math.random() * 9000)}`;

  const department =
    overrides?.department ||
    matchedDemo?.department ||
    NEVO_DEPARTMENTS[0];

  const role: UserRole = matchedDemo?.role ?? resolveBootstrapRole(email);
  const now = new Date().toISOString();

  const newProfile: UserProfile = {
    uid: fbUser.uid,
    employeeCode,
    displayName,
    email,
    department,
    role,
    avatarInitial: displayName.trim().charAt(0).toUpperCase() || "N",
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(userRef, newProfile);
  return newProfile;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setProfile(null);
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!user) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        await ensureUserProfileDocument(user);
        unsubProfile = onSnapshot(
          doc(db, "users", user.uid),
          (docSnap) => {
            if (docSnap.exists()) {
              setProfile(docSnap.data() as UserProfile);
            }
            setLoading(false);
          },
          (err) => {
            console.error("Profile listener error:", err);
            setLoading(false);
          }
        );
      } catch (err) {
        console.error("Failed to ensure user profile:", err);
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await ensureUserProfileDocument(cred.user);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Đăng nhập thất bại. Vui lòng thử lại.";
      setAuthError(translateFirebaseAuthError(msg));
      throw err;
    }
  }, []);

  const signUpWithEmail = useCallback(
    async (params: {
      email: string;
      password: string;
      displayName: string;
      employeeCode: string;
      department: string;
    }) => {
      setAuthError(null);
      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          params.email.trim(),
          params.password
        );
        await updateProfile(cred.user, {
          displayName: params.displayName.trim(),
        });
        await ensureUserProfileDocument(cred.user, {
          displayName: params.displayName,
          employeeCode: params.employeeCode,
          department: params.department,
        });
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Đăng ký thất bại. Vui lòng thử lại.";
        setAuthError(translateFirebaseAuthError(msg));
        throw err;
      }
    },
    []
  );

  const signInDemoProfile = useCallback(
    async (profileKey: "employee" | "reviewer" | "admin") => {
      setAuthError(null);
      const demo = DEMO_PROFILES.find((p) => p.key === profileKey);
      if (!demo) return;

      try {
        const cred = await signInWithEmailAndPassword(
          auth,
          demo.email,
          DEMO_PASSWORD
        );
        await ensureUserProfileDocument(cred.user, {
          displayName: demo.displayName,
          employeeCode: demo.employeeCode,
          department: demo.department,
        });
      } catch (err: unknown) {
        const code =
          typeof err === "object" && err !== null && "code" in err
            ? String((err as { code?: unknown }).code)
            : "";

        if (
          code === "auth/user-not-found" ||
          code === "auth/invalid-credential" ||
          code === "auth/invalid-login-credentials"
        ) {
          try {
            const cred = await createUserWithEmailAndPassword(
              auth,
              demo.email,
              DEMO_PASSWORD
            );
            await updateProfile(cred.user, { displayName: demo.displayName });
            await ensureUserProfileDocument(cred.user, {
              displayName: demo.displayName,
              employeeCode: demo.employeeCode,
              department: demo.department,
            });
            return;
          } catch (createErr: unknown) {
            const msg =
              createErr instanceof Error
                ? createErr.message
                : "Không thể khởi tạo tài khoản demo.";
            setAuthError(translateFirebaseAuthError(msg));
            throw createErr;
          }
        }

        const msg =
          err instanceof Error ? err.message : "Đăng nhập demo thất bại.";
        setAuthError(translateFirebaseAuthError(msg));
        throw err;
      }
    },
    []
  );

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      profile,
      loading,
      authError,
      clearAuthError,
      signInWithEmail,
      signUpWithEmail,
      signInDemoProfile,
      logout,
    }),
    [
      firebaseUser,
      profile,
      loading,
      authError,
      clearAuthError,
      signInWithEmail,
      signUpWithEmail,
      signInDemoProfile,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

function translateFirebaseAuthError(raw: string): string {
  if (raw.includes("auth/invalid-credential") || raw.includes("auth/wrong-password")) {
    return "Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.";
  }
  if (raw.includes("auth/user-not-found")) {
    return "Không tìm thấy tài khoản với email này.";
  }
  if (raw.includes("auth/email-already-in-use")) {
    return "Email này đã được đăng ký. Anh vui lòng chuyển sang tab Đăng nhập.";
  }
  if (raw.includes("auth/weak-password")) {
    return "Mật khẩu cần có ít nhất 6 ký tự.";
  }
  if (raw.includes("auth/invalid-email")) {
    return "Định dạng email không hợp lệ.";
  }
  return "Có lỗi xác thực Firebase. Vui lòng thử lại sau giây lát.";
}
