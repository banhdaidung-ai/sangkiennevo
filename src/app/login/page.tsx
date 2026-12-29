"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Award,
  CheckCircle2,
  Flame,
  Loader2,
  ShieldCheck,
  Sparkles,
  UserCog,
} from "lucide-react";
import { ALLOWED_GOOGLE_DOMAIN, BRAND } from "@/config/brand";
import { useAuth } from "@/contexts/AuthContext";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { firebaseUser, loading, authError, clearAuthError, signInWithGoogle } =
    useAuth();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!loading && firebaseUser) {
      router.replace("/dashboard");
    }
  }, [loading, firebaseUser, router]);

  const handleGoogleSignIn = async () => {
    clearAuthError();
    setSigningIn(true);
    try {
      await signInWithGoogle();
      router.replace("/dashboard");
    } catch {
      // lỗi đã được hiển thị qua authError
    } finally {
      setSigningIn(false);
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
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex items-center justify-center rounded-2xl bg-white px-4 py-2.5 shadow-lg">
            <Image
              src="/nevo-logo.png"
              alt={BRAND.name}
              width={240}
              height={91}
              priority
              className="h-8 w-auto object-contain"
            />
          </div>
          <div>
            <span className="inline-block rounded-md bg-white/20 px-2.5 py-0.5 font-display text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-sm">
              SÁNG KIẾN
            </span>
            <p className="mt-1 text-xs font-medium text-white/80">
              {BRAND.tagline}
            </p>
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
          <div className="mb-8 flex flex-col items-start gap-1.5 lg:hidden">
            <Image
              src="/nevo-logo.png"
              alt={BRAND.name}
              width={240}
              height={91}
              priority
              className="h-9 w-auto object-contain"
            />
            <p className="text-xs font-medium text-slate-500">{BRAND.tagline}</p>
          </div>

          <div className="mb-6">
            <h2 className="font-display text-2xl font-black text-slate-900">
              Đăng nhập hệ thống
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Sử dụng tài khoản Google công ty (@{ALLOWED_GOOGLE_DOMAIN}) để
              truy cập cổng Sáng kiến NEVO.
            </p>
          </div>

          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-nevo-100 bg-nevo-50/60 px-4 py-3 text-xs font-semibold text-nevo-700">
            <ShieldCheck className="h-4 w-4 flex-shrink-0" />
            Chỉ chấp nhận tài khoản Google đuôi @{ALLOWED_GOOGLE_DOMAIN}
          </div>

          {authError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn || loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition-all hover:border-nevo-300 hover:shadow-md hover:ring-4 hover:ring-nevo-500/10 disabled:pointer-events-none disabled:opacity-60"
          >
            {signingIn ? (
              <Loader2 className="h-5 w-5 animate-spin text-nevo-600" />
            ) : (
              <GoogleIcon className="h-5 w-5" />
            )}
            {signingIn
              ? "Đang xác thực với Google..."
              : `Đăng nhập với Google (@${ALLOWED_GOOGLE_DOMAIN})`}
          </button>

          <ul className="mt-6 space-y-3 text-xs leading-relaxed text-slate-500">
            <li className="flex items-start gap-2.5">
              <UserCog className="mt-0.5 h-4 w-4 flex-shrink-0 text-nevo-600" />
              <span>
                Hồ sơ được tạo tự động từ tài khoản Google lần đầu đăng nhập.
                Anh/chị có thể cập nhật Mã nhân viên và Phòng ban trong mục Hồ
                sơ.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-nevo-600" />
              <span>
                Dữ liệu được bảo vệ bằng Firestore Security Rules: tài khoản
                ngoài @{ALLOWED_GOOGLE_DOMAIN} không thể đọc hay ghi dữ liệu.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Award className="mt-0.5 h-4 w-4 flex-shrink-0 text-nevo-600" />
              <span>
                Quyền Reviewer / Ban Tổ Chức do quản trị viên cấp trong mục Cấu
                hình SLA &amp; Admin.
              </span>
            </li>
          </ul>

          <p className="mt-8 text-center text-xs text-slate-400 lg:hidden">
            Website được phát triển bởi{" "}
            <span className="font-bold text-nevo-600">BÀNH ĐẠI DŨNG</span>
          </p>
        </div>
      </div>
    </div>
  );
}
