"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Database,
  Loader2,
  Lock,
  Save,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import { BOOTSTRAP_ADMIN_EMAILS } from "@/config/brand";
import {
  formatRelativeDate,
  saveSlaSettings,
  updateUserRole,
} from "@/lib/firestoreService";
import type { UserRole } from "@/types/innovation";

export default function AdminSlaPage() {
  const { profile } = useAuth();
  const {
    slaSettings,
    innovations,
    claimPlans,
    assignments,
    rewards,
    users,
    departments,
    seeding,
    triggerSeedDemoData,
  } = usePortalData();

  const [round1Days, setRound1Days] = useState(slaSettings.round1Days);
  const [deployDecisionDays, setDeployDecisionDays] = useState(
    slaSettings.deployDecisionDays
  );
  const [progressReportDays, setProgressReportDays] = useState(
    slaSettings.progressReportDays
  );
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    setRound1Days(slaSettings.round1Days);
    setDeployDecisionDays(slaSettings.deployDecisionDays);
    setProgressReportDays(slaSettings.progressReportDays);
  }, [slaSettings]);

  const isAdmin = profile?.role === "ADMIN";
  const [roleUpdatingUid, setRoleUpdatingUid] = useState<string | null>(null);

  const handleRoleChange = async (
    targetUid: string,
    targetName: string,
    role: UserRole
  ) => {
    setRoleUpdatingUid(targetUid);
    setStatusMsg(null);
    try {
      await updateUserRole(targetUid, role);
      setStatusMsg(`Đã cập nhật quyền của ${targetName} thành công!`);
    } catch (err: unknown) {
      setStatusMsg(
        err instanceof Error ? err.message : "Không thể cập nhật quyền."
      );
    } finally {
      setRoleUpdatingUid(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !isAdmin) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      await saveSlaSettings(
        { round1Days, deployDecisionDays, progressReportDays },
        profile
      );
      setStatusMsg(
        "Đã cập nhật mốc SLA lên Cloud Firestore và tự động tính lại toàn bộ cảnh báo!"
      );
    } catch (err: unknown) {
      setStatusMsg(
        err instanceof Error ? err.message : "Không thể cập nhật cấu hình SLA."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="card flex flex-col items-center p-10 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-nevo-50 text-nevo-600">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="font-display text-xl font-black text-slate-900">
            Khu vực dành riêng cho Ban Tổ Chức (Admin)
          </h1>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            Firestore Security Rules chỉ cho phép tài khoản có vai trò{" "}
            <strong>ADMIN</strong> cập nhật mốc SLA và quản trị hệ thống. Vui
            lòng liên hệ Ban Tổ Chức (<strong>dungnt@yody.vn</strong>) để được
            cấp quyền.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
            <Settings className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-black text-slate-900">
            Cấu hình mốc SLA & Quản trị NEVO
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-500">
          Điều chỉnh ngưỡng cảnh báo tiến độ và quản trị dữ liệu Cloud Firestore
        </p>
      </div>

      {statusMsg && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* SLA Settings Form */}
        <form onSubmit={handleSave} className="card p-6 lg:col-span-7">
          <h2 className="font-display text-base font-bold text-slate-900">
            Mốc trễ SLA áp dụng toàn hệ thống
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Cập nhật lần cuối bởi {slaSettings.updatedByName} vào{" "}
            {formatRelativeDate(slaSettings.updatedAt)}
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="label">Mốc chấm điểm Vòng 1 (ngày)</label>
              <input
                type="number"
                min={1}
                max={365}
                value={round1Days}
                onChange={(e) => setRound1Days(Number(e.target.value))}
                className="input font-mono font-bold"
              />
              <p className="mt-1 text-xs text-slate-400">
                Cảnh báo nếu sáng kiến ở trạng thái Đã nộp / Vòng 1 vượt quá số
                ngày này.
              </p>
            </div>

            <div>
              <label className="label">Mốc quyết định triển khai (ngày)</label>
              <input
                type="number"
                min={1}
                max={365}
                value={deployDecisionDays}
                onChange={(e) => setDeployDecisionDays(Number(e.target.value))}
                className="input font-mono font-bold"
              />
              <p className="mt-1 text-xs text-slate-400">
                Cảnh báo khi sáng kiến đạt Good Job hoặc Được duyệt chưa chuyển
                sang triển khai.
              </p>
            </div>

            <div>
              <label className="label">Mốc ghi nhận tiến độ (ngày)</label>
              <input
                type="number"
                min={1}
                max={365}
                value={progressReportDays}
                onChange={(e) => setProgressReportDays(Number(e.target.value))}
                className="input font-mono font-bold"
              />
              <p className="mt-1 text-xs text-slate-400">
                Cảnh báo nếu sáng kiến Đang triển khai chưa cập nhật tiến độ mới.
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Lưu cấu hình SLA
            </button>
          </div>
        </form>

        {/* Firestore Data Health */}
        <div className="space-y-6 lg:col-span-5">
          <div className="card p-6">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-nevo-600" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Trạng thái Cloud Firestore
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Project: <span className="font-mono font-semibold">sangkien-nevo</span>{" "}
              (asia-southeast1)
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-400">Sáng kiến</p>
                <p className="mt-1 font-display text-xl font-black text-slate-900">
                  {innovations.length}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-400">Phiếu chấm</p>
                <p className="mt-1 font-display text-xl font-black text-slate-900">
                  {assignments.length}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-400">Kế hoạch nhận</p>
                <p className="mt-1 font-display text-xl font-black text-slate-900">
                  {claimPlans.length}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-400">Khoản thưởng</p>
                <p className="mt-1 font-display text-xl font-black text-slate-900">
                  {rewards.length}
                </p>
              </div>
            </div>

            {innovations.length === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={async () => {
                  setStatusMsg(null);
                  try {
                    const n = await triggerSeedDemoData();
                    setStatusMsg(
                      `Đã khởi tạo thành công ${n} sáng kiến mẫu NEVO lên Firestore!`
                    );
                  } catch (err: unknown) {
                    setStatusMsg(
                      err instanceof Error
                        ? err.message
                        : "Không thể khởi tạo dữ liệu mẫu NEVO."
                    );
                  }
                }}
                className="btn-primary mt-4 w-full"
              >
                {seeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Nạp bộ dữ liệu mẫu NEVO
              </button>
            )}
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-nevo-600" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Danh mục phòng ban ({departments.length})
                </h2>
              </div>
              <Link
                href="/admin/departments"
                className="inline-flex items-center gap-1 text-xs font-bold text-nevo-600 hover:text-nevo-700"
              >
                Quản lý
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Thêm/sửa phòng ban, gán Trưởng bộ phận và cấu hình Reviewer Vòng 1.
            </p>
          </div>

          <div className="card p-6">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-nevo-600" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Danh bạ tài khoản ({users.length})
                </h2>
              </div>
              <Link
                href="/admin/accounts"
                className="inline-flex items-center gap-1 text-xs font-bold text-nevo-600 hover:text-nevo-700"
              >
                Mở đầy đủ
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {users.map((u) => {
                const isBootstrap = BOOTSTRAP_ADMIN_EMAILS.includes(
                  u.email.toLowerCase()
                );
                return (
                  <div
                    key={u.uid}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-800">
                        {u.displayName}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {u.email}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {u.employeeCode} · {u.department}
                      </p>
                    </div>
                    <select
                      value={u.role}
                      disabled={isBootstrap || roleUpdatingUid === u.uid}
                      title={
                        isBootstrap
                          ? "Quản trị viên chính, không thể hạ quyền"
                          : "Phân quyền vai trò"
                      }
                      onChange={(e) =>
                        handleRoleChange(
                          u.uid,
                          u.displayName,
                          e.target.value as UserRole
                        )
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 focus:border-nevo-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
                    >
                      <option value="EMPLOYEE">Nhân viên</option>
                      <option value="REVIEWER">Reviewer</option>
                      <option value="ADMIN">Ban Tổ Chức</option>
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
