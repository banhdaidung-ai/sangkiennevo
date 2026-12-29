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
  GoogleAuthProvider,
  deleteUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import {
  ALLOWED_GOOGLE_DOMAIN,
  BOOTSTRAP_ADMIN_EMAILS,
} from "@/config/brand";
import type { UserProfile, UserRole } from "@/types/innovation";

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function isAllowedCorporateEmail(
  email: string | null | undefined
): boolean {
  if (!email) return false;
  const lower = email.trim().toLowerCase();
  const suffix = `@${ALLOWED_GOOGLE_DOMAIN}`;
  return lower.endsWith(suffix) && lower.length > suffix.length;
}

export function isUserProfileComplete(
  profile: UserProfile | null | undefined
): boolean {
  if (!profile) return false;
  return (
    profile.profileCompleted === true &&
    Boolean(profile.displayName?.trim()) &&
    Boolean(profile.employeeCode?.trim()) &&
    Boolean(profile.department?.trim())
  );
}

function isValidGoogleCorporateUser(user: User): boolean {
  return (
    isAllowedCorporateEmail(user.email) &&
    user.emailVerified &&
    user.providerData.some((p) => p.providerId === "google.com")
  );
}

function resolveBootstrapRole(email: string): UserRole {
  return BOOTSTRAP_ADMIN_EMAILS.includes(email.trim().toLowerCase())
    ? "ADMIN"
    : "EMPLOYEE";
}

async function ensureUserProfileDocument(fbUser: User): Promise<UserProfile> {
  const userRef = doc(db, "users", fbUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    return snap.data() as UserProfile;
  }

  const email = (fbUser.email || "").trim().toLowerCase();
  const localPart = email.split("@")[0] || "user";
  let displayName = (fbUser.displayName?.trim() || localPart).slice(0, 120);
  let employeeCode = "";
  let department = "";

  // Nếu Admin đã tạo sẵn hồ sơ nhân sự theo email, gợi ý sẵn Họ tên / Mã NV / Phòng ban trong popup lần đầu
  try {
    const preSnap = await getDocs(
      query(collection(db, "users"), where("email", "==", email))
    );
    if (!preSnap.empty) {
      const preData = preSnap.docs[0].data() as Partial<UserProfile>;
      if (preData.displayName?.trim()) {
        displayName = preData.displayName.trim().slice(0, 120);
      }
      if (preData.employeeCode?.trim()) {
        employeeCode = preData.employeeCode.trim().toUpperCase().slice(0, 32);
      }
      if (preData.department?.trim()) {
        department = preData.department.trim().slice(0, 120);
      }
    }
  } catch {
    // Bỏ qua nếu chưa truy vấn được danh bạ, vẫn tạo hồ sơ chờ cập nhật an toàn
  }

  const now = new Date().toISOString();

  const newProfile: UserProfile = {
    uid: fbUser.uid,
    employeeCode,
    displayName,
    email,
    department,
    role: resolveBootstrapRole(email),
    avatarInitial: displayName.trim().charAt(0).toUpperCase() || "N",
    profileCompleted: false,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(userRef, newProfile);
  return newProfile;
}

function translateFirebaseAuthError(raw: string): string {
  if (raw.includes("auth/popup-closed-by-user")) {
    return "Cửa sổ đăng nhập Google đã bị đóng. Vui lòng thử lại.";
  }
  if (raw.includes("auth/cancelled-popup-request")) {
    return "Yêu cầu đăng nhập trước đó đã bị hủy. Vui lòng bấm đăng nhập lại.";
  }
  if (raw.includes("auth/popup-blocked")) {
    return "Trình duyệt đang chặn cửa sổ đăng nhập. Vui lòng cho phép popup cho trang này rồi thử lại.";
  }
  if (raw.includes("auth/unauthorized-domain")) {
    return "Tên miền này chưa được cấp phép đăng nhập Firebase. Vui lòng liên hệ quản trị viên.";
  }
  if (raw.includes("auth/operation-not-allowed")) {
    return "Đăng nhập Google chưa được bật trên hệ thống. Vui lòng liên hệ quản trị viên.";
  }
  if (raw.includes("auth/network-request-failed")) {
    return "Lỗi kết nối mạng. Vui lòng kiểm tra Internet rồi thử lại.";
  }
  return "Có lỗi xác thực Google. Vui lòng thử lại sau giây lát.";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }
      setProfile(null);

      if (!user) {
        setFirebaseUser(null);
        setLoading(false);
        return;
      }

      // Phiên cũ (demo / không phải Google @yody.vn) → đăng xuất ngay, không đụng Firestore
      if (!isValidGoogleCorporateUser(user)) {
        setFirebaseUser(null);
        setLoading(true);
        try {
          await signOut(auth);
        } finally {
          setLoading(false);
        }
        return;
      }

      setFirebaseUser(user);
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

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        hd: ALLOWED_GOOGLE_DOMAIN,
        prompt: "select_account",
      });
      const cred = await signInWithPopup(auth, provider);

      if (!isAllowedCorporateEmail(cred.user.email) || !cred.user.emailVerified) {
        const rejectedEmail = cred.user.email || "không xác định";
        try {
          await deleteUser(cred.user);
        } catch {
          await signOut(auth);
        }
        setAuthError(
          `Email "${rejectedEmail}" không thuộc hệ thống @${ALLOWED_GOOGLE_DOMAIN}. Vui lòng chọn tài khoản Google công ty (@${ALLOWED_GOOGLE_DOMAIN}).`
        );
        throw new Error("UNAUTHORIZED_EMAIL_DOMAIN");
      }

      await ensureUserProfileDocument(cred.user);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === "UNAUTHORIZED_EMAIL_DOMAIN") {
        throw err;
      }
      const msg = err instanceof Error ? err.message : "";
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      setAuthError(translateFirebaseAuthError(`${code} ${msg}`));
      throw err;
    }
  }, []);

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
      signInWithGoogle,
      logout,
    }),
    [
      firebaseUser,
      profile,
      loading,
      authError,
      clearAuthError,
      signInWithGoogle,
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
