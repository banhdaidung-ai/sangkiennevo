"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  IdCard,
  Loader2,
  LogOut,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import { updateOwnProfile } from "@/lib/firestoreService";
import type { UserProfile } from "@/types/innovation";

interface OnboardingProfileModalProps {
  profile: UserProfile;
}

export function OnboardingProfileModal({
  profile,
}: OnboardingProfileModalProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const { departmentOptions, dataLoading } = usePortalData();

  const [displayName, setDisplayName] = useState(profile.displayName || "");
  const [employeeCode, setEmployeeCode] = useState(profile.employeeCode || "");
  const [department, setDepartment] = useState(profile.department || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName((prev) => prev || profile.displayName || "");
    setEmployeeCode((prev) => prev || profile.employeeCode || "");
    setDepartment((prev) => prev || profile.department || "");
  }, [profile.displayName, profile.employeeCode, profile.department]);

  // Chặn phím Escape để không thể bỏ qua popup khi chưa hoàn tất
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, []);

  const selectableDepartments = useMemo<string[]>(() => {
    if (department && !departmentOptions.includes(department)) {
      return [department, ...departmentOptions];
    }
    return departmentOptions;
  }, [department, departmentOptions]);

  const isCompleteReady =
    displayName.trim().length > 0 &&
    employeeCode.trim().length > 0 &&
    department.trim().length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCompleteReady) {
      setError(
        "Vui lòng nhập đầy đủ cả 3 trường Họ và tên, Mã nhân viên và Phòng ban."
      );
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await updateOwnProfile(profile.uid, {
        displayName,
        employeeCode,
        department,
      });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể lưu thông tin cá nhân. Vui lòng thử lại."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchAccount = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-profile-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Top NEVO Red Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-nevo-600 via-nevo-700 to-nevo-800 px-6 py-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="rounded-xl bg-white px-3 py-1.5 shadow-sm">
              <Image
                src="/nevo-logo.png"
                alt="NEVO"
                width={240}
                height={91}
                priority
                className="h-6 w-auto object-contain"
              />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Thiết lập tài khoản lần đầu
            </span>
          </div>

          <h2
            id="onboarding-profile-title"
            className="mt-4 font-display text-xl font-black text-white"
          >
            Cập nhật thông tin cá nhân
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-white/85">
            Vui lòng hoàn tất đầy đủ 3 thông tin bắt buộc dưới đây trước khi vào
            hệ thống. Sau khi lưu, hộp thoại này sẽ không xuất hiện lại nữa.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Verified Email Strip */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-xs">
            <div className="min-w-0">
              <span className="text-slate-400">Tài khoản Google: </span>
              <strong className="truncate font-semibold text-slate-800">
                {profile.email}
              </strong>
            </div>
            <span className="inline-flex flex-shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              <ShieldCheck className="h-3 w-3" />
              @yody.vn
            </span>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* 1. Họ và tên */}
          <div>
            <label className="label">1. Họ và tên đầy đủ *</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                maxLength={120}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="VD: Nguyễn Văn A"
                className="input pl-10"
                autoFocus
              />
            </div>
          </div>

          {/* 2. Mã nhân viên */}
          <div>
            <label className="label">2. Mã nhân viên *</label>
            <div className="relative">
              <IdCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                maxLength={32}
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                placeholder="VD: YD0085"
                className="input pl-10 font-mono uppercase"
              />
            </div>
          </div>

          {/* 3. Phòng ban */}
          <div>
            <label className="label">3. Phòng ban / Đơn vị trực thuộc *</label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              {selectableDepartments.length > 0 ? (
                <select
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  disabled={dataLoading}
                  className="input pl-10"
                >
                  <option value="">-- Chọn phòng ban / đơn vị --</option>
                  {selectableDepartments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Nhập tên phòng ban của bạn"
                  className="input pl-10"
                />
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
            <button
              type="button"
              onClick={handleSwitchAccount}
              disabled={saving}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Đăng xuất tài khoản khác
            </button>

            <button
              type="submit"
              disabled={!isCompleteReady || saving}
              className="btn-primary w-full sm:w-auto"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang lưu thông tin...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Hoàn tất & Vào hệ thống
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
