"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Compass,
  Loader2,
  Rocket,
  Send,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { NEVO_DEPARTMENTS } from "@/config/brand";
import { usePortalData } from "@/contexts/PortalDataContext";
import { computeLeaderboard } from "@/lib/firestoreService";
import { EmptyState } from "@/components/ui/EmptyState";

export default function LeaderboardPage() {
  const { innovations, dataLoading } = usePortalData();
  const [scope, setScope] = useState<"company" | "department">("company");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");

  const availableDepartments = useMemo(() => {
    const set = new Set<string>(NEVO_DEPARTMENTS);
    innovations.forEach((i) => {
      if (i.department) set.add(i.department);
    });
    return Array.from(set).sort();
  }, [innovations]);

  const entries = useMemo(() => {
    if (scope === "department" && selectedDepartment) {
      return computeLeaderboard(innovations, selectedDepartment);
    }
    return computeLeaderboard(innovations);
  }, [innovations, scope, selectedDepartment]);

  const top1 = entries[0];
  const top2 = entries[1];
  const top3 = entries[2];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
            <Trophy className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-black text-slate-900">
            Bảng xếp hạng
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-500">
          Top nhân viên có đóng góp sáng kiến nổi bật trên toàn hệ thống NEVO
        </p>
      </div>

      {/* Scope Tabs + Department Selector */}
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setScope("company")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              scope === "company"
                ? "bg-nevo-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Toàn công ty
          </button>
          <button
            type="button"
            onClick={() => setScope("department")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              scope === "department"
                ? "bg-nevo-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            Theo phòng ban
          </button>
        </div>

        {scope === "department" && (
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="input w-72 py-2.5 text-xs font-semibold"
          >
            <option value="">-- Chọn phòng ban --</option>
            {availableDepartments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        )}
      </div>

      {dataLoading ? (
        <div className="card flex items-center justify-center py-16 text-sm text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
          Đang tổng hợp Bảng xếp hạng...
        </div>
      ) : entries.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Trophy className="h-7 w-7" />}
            title="Chưa có dữ liệu xếp hạng"
            description="Khi có sáng kiến được nộp chính thức, bảng xếp hạng sẽ tự động cập nhật theo thời gian thực."
          />
        </div>
      ) : (
        <>
          {/* Elevated Top 3 Podium */}
          <div className="mb-8 grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
            {/* #2 Silver */}
            <div className="order-2 flex flex-col items-center sm:order-1">
              {top2 && (
                <>
                  <span className="mb-2 text-2xl">🥈</span>
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-slate-300 bg-slate-100 font-display text-lg font-black text-slate-700 shadow-sm">
                    {top2.name.charAt(0).toUpperCase()}
                  </div>
                  <p className="mt-2 text-center text-sm font-bold text-slate-900">
                    {top2.name}
                  </p>
                  <p className="max-w-[180px] truncate text-center text-[11px] text-slate-400">
                    {top2.department}
                  </p>
                  <div className="mt-3 flex h-24 w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
                    <span className="font-display text-2xl font-black text-slate-800">
                      {top2.approvedCount}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      duyệt · TB {top2.averageScore ?? "—"}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* #1 Crowned NEVO Crimson & Gold */}
            <div className="order-1 flex flex-col items-center sm:order-2">
              {top1 && (
                <>
                  <span className="mb-2 text-3xl">🥇</span>
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-amber-400 bg-gradient-to-br from-nevo-600 to-nevo-700 font-display text-2xl font-black text-white shadow-nevo-glow">
                    {top1.name.charAt(0).toUpperCase()}
                  </div>
                  <p className="mt-2.5 text-center font-display text-base font-black text-slate-900">
                    {top1.name}
                  </p>
                  <p className="max-w-[200px] truncate text-center text-xs text-slate-500">
                    {top1.department}
                  </p>
                  <div className="mt-3 flex h-36 w-full flex-col items-center justify-center rounded-2xl border-2 border-nevo-500 bg-gradient-to-b from-nevo-50 to-amber-50/70 shadow-card-hover">
                    <span className="font-display text-3xl font-black text-nevo-700">
                      {top1.approvedCount}
                    </span>
                    <span className="text-xs font-bold text-nevo-600">
                      duyệt · Điểm TB {top1.averageScore ?? "—"}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* #3 Bronze */}
            <div className="order-3 flex flex-col items-center">
              {top3 && (
                <>
                  <span className="mb-2 text-2xl">🥉</span>
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-amber-300 bg-amber-50 font-display text-lg font-black text-amber-800 shadow-sm">
                    {top3.name.charAt(0).toUpperCase()}
                  </div>
                  <p className="mt-2 text-center text-sm font-bold text-slate-900">
                    {top3.name}
                  </p>
                  <p className="max-w-[180px] truncate text-center text-[11px] text-slate-400">
                    {top3.department}
                  </p>
                  <div className="mt-3 flex h-20 w-full flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/60 shadow-sm">
                    <span className="font-display text-xl font-black text-amber-900">
                      {top3.approvedCount}
                    </span>
                    <span className="text-xs font-semibold text-amber-700">
                      duyệt · TB {top3.averageScore ?? "—"}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Detailed Ranking Table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-bold text-slate-500">
                  <tr>
                    <th className="w-12 px-4 py-3.5 text-center">#</th>
                    <th className="px-4 py-3.5">Nhân viên</th>
                    <th className="px-4 py-3.5">Phòng ban</th>
                    <th className="px-3 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1">
                        <Send className="h-3 w-3" /> Đã gửi
                      </span>
                    </th>
                    <th className="px-3 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-emerald-500" />{" "}
                        Được duyệt
                      </span>
                    </th>
                    <th className="px-3 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 text-purple-500" /> Điểm TB
                      </span>
                    </th>
                    <th className="px-3 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1">
                        <Compass className="h-3 w-3 text-sky-500" /> Vòng trong
                      </span>
                    </th>
                    <th className="px-3 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1">
                        <Rocket className="h-3 w-3 text-orange-500" /> Triển
                        khai
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {entries.map((row, idx) => (
                    <tr
                      key={row.key}
                      className="transition-colors hover:bg-nevo-50/30"
                    >
                      <td className="px-4 py-3.5 text-center font-bold text-slate-500">
                        {idx === 0
                          ? "🥇"
                          : idx === 1
                            ? "🥈"
                            : idx === 2
                              ? "🥉"
                              : idx + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-nevo-50 font-display text-xs font-black text-nevo-700">
                            {row.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {row.name}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              {row.employeeCode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {row.department}
                      </td>
                      <td className="px-3 py-3.5 text-center font-bold tabular-nums text-slate-800">
                        {row.submittedCount}
                      </td>
                      <td className="px-3 py-3.5 text-center font-bold tabular-nums text-emerald-600">
                        {row.approvedCount}
                      </td>
                      <td className="px-3 py-3.5 text-center font-bold tabular-nums text-purple-600">
                        {row.averageScore ?? "—"}
                      </td>
                      <td className="px-3 py-3.5 text-center font-bold tabular-nums text-sky-600">
                        {row.councilCount}
                      </td>
                      <td className="px-3 py-3.5 text-center font-bold tabular-nums text-orange-600">
                        {row.implementingCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            Đã gửi: tổng SK đã nộp (không kể nháp) · Được duyệt: APPROVED +
            IN_PROGRESS + COMPLETED · Vòng trong: lọt vào giai đoạn COUNCIL trở
            lên · Triển khai: đang hoặc đã hoàn thành triển khai
          </p>
        </>
      )}
    </div>
  );
}
