"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Gift,
  Lightbulb,
  Loader2,
  Mail,
  Save,
  ShieldCheck,
  Trophy,
  UserCog,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import { RoleBadge } from "@/components/ui/Badges";
import {
  formatCurrencyVnd,
  formatRelativeDate,
  updateOwnProfile,
} from "@/lib/firestoreService";

export default function AccountPage() {
  const { profile } = useAuth();
  const { innovations, rewards, departments, departmentOptions } =
    usePortalData();

  const [displayName, setDisplayName] = useState(profile?.displayName || "");
  const [employeeCode, setEmployeeCode] = useState(profile?.employeeCode || "");
  const [department, setDepartment] = useState(profile?.department || "");
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName);
    setEmployeeCode(profile.employeeCode);
    setDepartment(profile.department);
  }, [profile]);

  const selectableDepartments = useMemo(() => {
    if (department && !departmentOptions.includes(department)) {
      return [department, ...departmentOptions];
    }
    return departmentOptions;
  }, [department, departmentOptions]);

  const currentDepartmentRecord = useMemo(
    () => departments.find((d) => d.name === profile?.department) ?? null,
    [departments, profile?.department]
  );

  const personalStats = useMemo(() => {
    if (!profile) {
      return { total: 0, approved: 0, avgScore: "—", rewardTotal: 0 };
    }
    const mine = innovations.filter(
      (i) =>
        i.authorUid === profile.uid ||
        i.authorCode === profile.employeeCode ||
        i.teamMembers.includes(profile.employeeCode)
    );
    const approved = mine.filter((i) =>
      ["APPROVED", "IN_PROGRESS", "COMPLETED"].includes(i.status)
    ).length;
    const scored = mine.filter((i) => typeof i.averageScore === "number");
    const avgScore =
      scored.length > 0
        ? (
            scored.reduce((acc, c) => acc + (c.averageScore ?? 0), 0) /
            scored.length
          ).toFixed(1)
        : "—";
    const myRewards = rewards.filter((r) => r.userUid === profile.uid);
    const rewardTotal = myRewards.reduce((acc, r) => acc + r.amount, 0);

    return { total: mine.length, approved, avgScore, rewardTotal };
  }, [innovations, rewards, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      await updateOwnProfile(profile.uid, {
        displayName,
        employeeCode,
        department,
      });
      setSuccessMsg(
        "Đã lưu thông tin tài khoản của bạn lên Cloud Firestore thành công!"
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể cập nhật thông tin."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center py-24 text-sm text-slate-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
        Đang tải thông tin tài khoản...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Page Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
              <UserCog className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-black text-slate-900">
              Tài khoản của tôi
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">
            Quản lý hồ sơ định danh, mã nhân viên, phòng ban trực thuộc và thống
            kê đóng góp cá nhân
          </p>
        </div>

        {profile.role === "ADMIN" && (
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/accounts" className="btn-secondary text-xs">
              Quản lý toàn bộ tài khoản →
            </Link>
            <Link href="/admin/departments" className="btn-secondary text-xs">
              Quản lý phòng ban →
            </Link>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Identity & Personal Stats */}
        <div className="space-y-6 lg:col-span-5">
          <div className="card overflow-hidden">
            <div className="h-20 bg-gradient-to-r from-nevo-600 via-nevo-700 to-nevo-800" />
            <div className="px-6 pb-6">
              <div className="-mt-10 flex items-end justify-between">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-nevo-600 to-nevo-700 font-display text-3xl font-black text-white shadow-md">
                  {profile.avatarInitial || "N"}
                </div>
                <RoleBadge role={profile.role} />
              </div>

              <h2 className="mt-4 font-display text-xl font-black text-slate-900">
                {profile.displayName}
              </h2>

              <div className="mt-3 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 flex-shrink-0 text-nevo-600" />
                  <span className="truncate font-medium">{profile.email}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    <ShieldCheck className="h-3 w-3" />
                    Đã xác thực
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 flex-shrink-0 text-slate-400" />
                  <span className="font-semibold text-slate-800">
                    {profile.department}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 flex-shrink-0 text-slate-400" />
                  <span>
                    Mã NV:{" "}
                    <strong className="font-mono text-slate-800">
                      {profile.employeeCode}
                    </strong>{" "}
                    · Tham gia {formatRelativeDate(profile.createdAt)}
                  </span>
                </div>
              </div>

              {currentDepartmentRecord &&
                (currentDepartmentRecord.managerName ||
                  currentDepartmentRecord.managerEmail) && (
                  <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Đầu mối / Reviewer phòng ban
                    </p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {currentDepartmentRecord.managerName ||
                        "Quản lý bộ phận"}
                    </p>
                    {currentDepartmentRecord.managerEmail && (
                      <p className="text-[11px] text-slate-500">
                        {currentDepartmentRecord.managerEmail}
                      </p>
                    )}
                  </div>
                )}
            </div>
          </div>

          {/* 4 Personal Contribution Mini KPIs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Lightbulb className="h-4 w-4 text-nevo-600" />
                Sáng kiến
              </div>
              <p className="mt-2 font-display text-2xl font-black tabular-nums text-slate-900">
                {personalStats.total}
              </p>
            </div>

            <div className="card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Được duyệt
              </div>
              <p className="mt-2 font-display text-2xl font-black tabular-nums text-emerald-600">
                {personalStats.approved}
              </p>
            </div>

            <div className="card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Trophy className="h-4 w-4 text-amber-500" />
                Điểm TB
              </div>
              <p className="mt-2 font-display text-2xl font-black tabular-nums text-nevo-600">
                {personalStats.avgScore}
              </p>
            </div>

            <div className="card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Gift className="h-4 w-4 text-purple-600" />
                Tổng thưởng
              </div>
              <p className="mt-2 truncate font-display text-lg font-black tabular-nums text-slate-900">
                {formatCurrencyVnd(personalStats.rewardTotal)}
              </p>
            </div>
          </div>
        </div>

        {/* Right Edit Profile Card */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="card p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Cập nhật thông tin cá nhân
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Thông tin Họ tên, Mã nhân viên và Phòng ban sẽ hiển thị trên các
              sáng kiến, bảng xếp hạng và phiếu thưởng của bạn.
            </p>

            {successMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-600" />
                {successMsg}
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {errorMsg}
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Email đăng nhập (Google)</label>
                  <input
                    type="text"
                    value={profile.email}
                    disabled
                    className="input bg-slate-50 text-slate-500"
                  />
                </div>
                <div>
                  <label className="label">Vai trò hệ thống</label>
                  <div className="flex h-[42px] items-center rounded-[10px] border border-slate-200 bg-slate-50 px-3.5">
                    <RoleBadge role={profile.role} />
                    <span className="ml-2 text-xs text-slate-400">
                      (Cấp bởi Ban Tổ Chức)
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="label">Họ và tên hiển thị *</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Nhập đầy đủ họ và tên"
                  className="input"
                />
              </div>

              <div>
                <label className="label">Mã nhân viên *</label>
                <input
                  type="text"
                  required
                  maxLength={32}
                  value={employeeCode}
                  onChange={(e) => setEmployeeCode(e.target.value)}
                  placeholder="VD: YD0085"
                  className="input font-mono uppercase"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Dùng để ghi nhận đồng tác giả khi thành viên khác thêm mã của
                  bạn vào đội nhóm sáng kiến.
                </p>
              </div>

              <div>
                <label className="label">Phòng ban / Đơn vị trực thuộc *</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="input"
                >
                  {selectableDepartments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="text-xs text-slate-400">
                Cập nhật gần nhất: {formatRelativeDate(profile.updatedAt)}
              </span>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Lưu thông tin tài khoản
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
