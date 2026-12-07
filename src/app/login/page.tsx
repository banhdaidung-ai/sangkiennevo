"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { BRAND, DEMO_PROFILES, NEVO_DEPARTMENTS } from "@/config/brand";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const {
    firebaseUser,
    loading,
    authError,
    clearAuthError,
    signInWithEmail,
    signUpWithEmail,
    signInDemoProfile,
  } = useAuth();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [department, setDepartment] = useState<string>(NEVO_DEPARTMENTS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoadingKey, setDemoLoadingKey] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && firebaseUser) {
      router.replace("/dashboard");
    }
  }, [loading, firebaseUser, router]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "login") {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail({
          email,
          password,
          displayName,
          employeeCode,
          department,
        });
      }
      router.replace("/dashboard");
    } catch {
      // handled in context authError
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (key: "employee" | "reviewer" | "admin") => {
    setDemoLoadingKey(key);
    try {
      await signInDemoProfile(key);
      router.replace("/dashboard");
    } catch {
      // handled in context authError
    } finally {
      setDemoLoadingKey(null);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-12">
      {/* Left Executive NEVO Red Showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-nevo-600 via-nevo-700 to-nevo-900 p-12 text-white lg:col-span-6 lg:flex xl:col-span-7">
        {/* Decorative crisp architectural patterns */}
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #ffffff 1px, transparent 1px), radial-gradient(circle at 80% 70%, #ffffff 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-nevo-400/20 blur-3xl" />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white font-display text-2xl font-black tracking-tighter text-nevo-600 shadow-lg">
            N
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-2xl font-black tracking-tight text-white">
                {BRAND.name}
              </span>
              <span className="rounded-md bg-white/20 px-2 py-0.5 font-display text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-sm">
                SÁNG KIẾN
              </span>
            </div>
            <p className="text-xs font-medium text-white/75">{BRAND.tagline}</p>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 max-w-xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
            <Flame className="h-3.5 w-3.5 text-amber-300" />
            Cổng đổi mới sáng tạo nội bộ thế hệ mới
          </div>
          <h1 className="font-display text-4xl font-black leading-[1.15] tracking-tight text-white xl:text-5xl">
            Biến mọi ý tưởng cải tiến thành{" "}
            <span className="underline decoration-white/40 decoration-4 underline-offset-8">
              động lực tăng trưởng
            </span>{" "}
            NEVO.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/80">
            Theo dõi toàn trình sáng kiến từ lúc đề xuất, chấm điểm đa vòng,
            chuyển giao qua Kho lưu trữ chung đến vinh danh bảng xếp hạng và chi
            trả thưởng minh bạch theo thời gian thực trên Cloud Firestore.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <Sparkles className="mb-2 h-5 w-5 text-amber-200" />
              <p className="font-display text-lg font-black text-white">3 Cấp</p>
              <p className="text-xs text-white/75">L1 · L2 · L3 & AI Track</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <ShieldCheck className="mb-2 h-5 w-5 text-emerald-200" />
              <p className="font-display text-lg font-black text-white">
                SLA 7/3/30
              </p>
              <p className="text-xs text-white/75">Giám sát tiến độ tự động</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <Award className="mb-2 h-5 w-5 text-rose-100" />
              <p className="font-display text-lg font-black text-white">
                Minh bạch
              </p>
              <p className="text-xs text-white/75">BXH & Thưởng tự động</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-6 text-xs text-white/65">
          <span>
            © 2026 NEVO Innovation Hub · Website được phát triển bởi{" "}
            <strong className="font-bold text-white">BÀNH ĐẠI DŨNG</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
            Firebase Auth & Cloud Firestore
          </span>
        </div>
      </div>

      {/* Right Crisp White Auth Panel */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:col-span-6 xl:col-span-5">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Brand */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-600 font-display text-lg font-black text-white shadow-nevo-glow">
              N
            </div>
            <div>
              <p className="font-display text-xl font-black text-slate-900">
                {BRAND.fullName}
              </p>
              <p className="text-xs text-slate-500">{BRAND.tagline}</p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="font-display text-2xl font-black text-slate-900">
              {mode === "login" ? "Đăng nhập hệ thống" : "Tạo tài khoản NEVO"}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              {mode === "login"
                ? "Sử dụng tài khoản NEVO hoặc chọn nhanh vai trò trải nghiệm bên dưới."
                : "Đăng ký tài khoản mới bằng Email để gửi và theo dõi sáng kiến."}
            </p>
          </div>

          {/* Quick Demo Role Accounts */}
          <div className="mb-6 rounded-2xl border border-nevo-100 bg-nevo-50/50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-nevo-700">
                <Users className="h-3.5 w-3.5" />
                Trải nghiệm nhanh theo vai trò (Firebase Auth)
              </span>
            </div>
            <div className="space-y-2">
              {DEMO_PROFILES.map((dp) => (
                <button
                  key={dp.key}
                  type="button"
                  disabled={demoLoadingKey !== null || submitting}
                  onClick={() => handleDemoLogin(dp.key)}
                  className="group flex w-full items-center justify-between rounded-xl border border-white bg-white px-3.5 py-2.5 text-left shadow-sm transition-all hover:border-nevo-300 hover:shadow-md disabled:opacity-60"
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {dp.roleLabel}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
                        {dp.employeeCode}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {dp.displayName} · {dp.description}
                    </p>
                  </div>
                  {demoLoadingKey === dp.key ? (
                    <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin text-nevo-600" />
                  ) : (
                    <ArrowRight className="h-4 w-4 flex-shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-nevo-600" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="relative my-6 flex items-center justify-center">
            <div className="w-full border-t border-slate-200" />
            <span className="bg-white px-3 text-xs font-medium text-slate-400">
              hoặc dùng Email / Mật khẩu
            </span>
            <div className="w-full border-t border-slate-200" />
          </div>

          {/* Mode Tabs */}
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                clearAuthError();
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-all ${
                mode === "login"
                  ? "bg-white text-nevo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                clearAuthError();
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-all ${
                mode === "register"
                  ? "bg-white text-nevo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Đăng ký mới
            </button>
          </div>

          {authError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {authError}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label">Họ và tên *</label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="input pl-9"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label">Mã nhân viên *</label>
                    <input
                      type="text"
                      required
                      value={employeeCode}
                      onChange={(e) => setEmployeeCode(e.target.value)}
                      placeholder="NV0123"
                      className="input font-mono uppercase"
                    />
                  </div>
                </div>
                <div>
                  <label className="label">Phòng ban *</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="input"
                  >
                    {NEVO_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="label">Email NEVO *</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ten.nv@nevo.vn"
                  className="input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="label">Mật khẩu *</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="input pl-9"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || demoLoadingKey !== null}
              className="btn-primary w-full py-3"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang xác thực...
                </>
              ) : mode === "login" ? (
                <>
                  Đăng nhập với NEVO
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Tạo tài khoản & Bắt đầu
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400 lg:hidden">
            Website được phát triển bởi{" "}
            <span className="font-bold text-nevo-600">BÀNH ĐẠI DŨNG</span>
          </p>
        </div>
      </div>
    </div>
  );
}
