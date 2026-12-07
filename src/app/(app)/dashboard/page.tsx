"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CirclePlus,
  Clock,
  Database,
  Library,
  Lightbulb,
  Loader2,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import {
  AiBadge,
  ImpactBadge,
  LevelBadge,
  StatusBadge,
} from "@/components/ui/Badges";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatRelativeDate, innovationHref } from "@/lib/firestoreService";
import { INNOVATION_STATUS_META, type InnovationStatus } from "@/types/innovation";

const PIPELINE_GROUPS: Array<{
  label: string;
  statuses: InnovationStatus[];
  barClass: string;
  dotClass: string;
}> = [
  {
    label: "Chờ chấm / Đang duyệt",
    statuses: ["SUBMITTED", "ROUND_1", "ROUND_2"],
    barClass: "bg-amber-400",
    dotClass: "bg-amber-400",
  },
  {
    label: "Good Job / Kho lưu trữ",
    statuses: ["GOOD_JOB", "KNOWLEDGE_BASE"],
    barClass: "bg-purple-500",
    dotClass: "bg-purple-500",
  },
  {
    label: "Được duyệt / Triển khai",
    statuses: ["APPROVED", "IN_PROGRESS", "COMPLETED"],
    barClass: "bg-emerald-500",
    dotClass: "bg-emerald-500",
  },
  {
    label: "Nháp",
    statuses: ["DRAFT"],
    barClass: "bg-slate-300",
    dotClass: "bg-slate-300",
  },
];

export default function DashboardPage() {
  const { profile } = useAuth();
  const {
    innovations,
    leaderboardAll,
    slaAlerts,
    dataLoading,
    seeding,
    firestoreError,
    triggerSeedDemoData,
  } = usePortalData();
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  const firstName = useMemo(() => {
    const parts = (profile?.displayName || "bạn").trim().split(/\s+/);
    return parts[parts.length - 1];
  }, [profile]);

  const myInnovations = useMemo(() => {
    if (!profile) return [];
    if (profile.role === "ADMIN" || profile.role === "REVIEWER") {
      return innovations;
    }
    return innovations.filter(
      (i) =>
        i.authorUid === profile.uid ||
        i.authorCode === profile.employeeCode ||
        i.teamMembers.includes(profile.employeeCode)
    );
  }, [innovations, profile]);

  const kpis = useMemo(() => {
    const total = myInnovations.length;
    const reviewing = myInnovations.filter((i) =>
      ["SUBMITTED", "ROUND_1", "ROUND_2"].includes(i.status)
    ).length;
    const approved = myInnovations.filter((i) =>
      ["APPROVED", "IN_PROGRESS", "COMPLETED"].includes(i.status)
    ).length;
    const scored = myInnovations.filter(
      (i) => typeof i.averageScore === "number"
    );
    const avgScore =
      scored.length > 0
        ? (
            scored.reduce((acc, cur) => acc + (cur.averageScore ?? 0), 0) /
            scored.length
          ).toFixed(1)
        : "—";

    return { total, reviewing, approved, avgScore };
  }, [myInnovations]);

  const knowledgeBaseCount = useMemo(
    () =>
      innovations.filter(
        (i) => i.status === "KNOWLEDGE_BASE" || i.status === "GOOD_JOB"
      ).length,
    [innovations]
  );

  const recentInnovations = useMemo(
    () => myInnovations.slice(0, 6),
    [myInnovations]
  );

  const handleSeed = async () => {
    setSeedMessage(null);
    try {
      const count = await triggerSeedDemoData();
      setSeedMessage(
        `Đã đồng bộ thành công ${count} sáng kiến mẫu NEVO lên Cloud Firestore!`
      );
    } catch {
      setSeedMessage(
        "Cần quyền Ban Tổ Chức (Admin) để nạp bộ dữ liệu mẫu toàn công ty. Anh có thể bấm 'Đổi vai trò' ở góc trái dưới sang Ban Tổ Chức."
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Executive NEVO Red Hero Welcome Banner */}
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-nevo-600 via-nevo-700 to-nevo-800 p-6 text-white shadow-nevo-glow sm:p-7">
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white/95 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {profile?.department || "NEVO Innovation Portal"}
            </div>
            <h1 className="font-display text-2xl font-black tracking-tight text-white sm:text-3xl">
              Xin chào, {firstName} 👋
            </h1>
            <p className="mt-1.5 text-sm text-white/80">
              {profile?.role === "ADMIN" || profile?.role === "REVIEWER"
                ? "Tổng quan hành trình sáng kiến toàn công ty và tiến độ xét duyệt NEVO."
                : "Theo dõi hành trình sáng kiến, điểm thẩm định và phần thưởng của bạn tại đây."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/innovations/new"
              className="inline-flex items-center gap-2 rounded-[10px] bg-white px-4 py-2.5 text-sm font-bold text-nevo-700 shadow-sm transition-all hover:bg-nevo-50"
            >
              <CirclePlus className="h-4 w-4" />
              Gửi sáng kiến mới
            </Link>
            <Link
              href="/knowledge-base"
              className="inline-flex items-center gap-2 rounded-[10px] border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
            >
              <Library className="h-4 w-4" />
              Kho lưu trữ ({knowledgeBaseCount})
            </Link>
          </div>
        </div>
      </div>

      {/* First-time Firestore Empty Banner for Seeding */}
      {!dataLoading && innovations.length === 0 && (
        <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-nevo-200 bg-nevo-50/70 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-nevo-600 text-white shadow-sm">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                Cloud Firestore chưa có dữ liệu mẫu NEVO
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Khởi tạo ngay bộ 10 sáng kiến thực tế (đủ cấp độ L1–L3, AI, Kho lưu
                trữ chung, Bảng xếp hạng, SLA & Thưởng) để trải nghiệm đầy đủ các
                tính năng.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="btn-primary whitespace-nowrap"
          >
            {seeding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang nạp dữ liệu...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Nạp dữ liệu mẫu NEVO
              </>
            )}
          </button>
        </div>
      )}

      {seedMessage && (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {seedMessage}
        </div>
      )}

      {firestoreError && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          Lưu ý kết nối Firestore: {firestoreError}
        </div>
      )}

      {/* 4 Elevated KPI Cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card relative overflow-hidden border-l-4 border-l-nevo-600 p-5">
          <div className="flex items-start justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
              <Lightbulb className="h-5 w-5" />
            </div>
            <span className="font-display text-3xl font-black tabular-nums text-slate-900">
              {kpis.total}
            </span>
          </div>
          <p className="mt-3 text-xs font-semibold text-slate-500">
            Tổng sáng kiến
          </p>
        </div>

        <div className="card relative overflow-hidden border-l-4 border-l-amber-400 p-5">
          <div className="flex items-start justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
            <span className="font-display text-3xl font-black tabular-nums text-slate-900">
              {kpis.reviewing}
            </span>
          </div>
          <p className="mt-3 text-xs font-semibold text-slate-500">
            Đang xem xét
          </p>
        </div>

        <div className="card relative overflow-hidden border-l-4 border-l-emerald-500 p-5">
          <div className="flex items-start justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <span className="font-display text-3xl font-black tabular-nums text-slate-900">
              {kpis.approved}
            </span>
          </div>
          <p className="mt-3 text-xs font-semibold text-slate-500">
            Được duyệt
          </p>
        </div>

        <div className="card relative overflow-hidden border-l-4 border-l-amber-500 p-5">
          <div className="flex items-start justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
              <Trophy className="h-5 w-5" />
            </div>
            <span className="font-display text-3xl font-black tabular-nums text-nevo-600">
              {kpis.avgScore}
            </span>
          </div>
          <p className="mt-3 text-xs font-semibold text-slate-500">
            Điểm TB (thang 10)
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Cols: Pipeline + Recent Innovations */}
        <div className="space-y-6 lg:col-span-8">
          {/* Pipeline Distribution Bar */}
          {myInnovations.length > 0 && (
            <div className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-800">
                  Phân bổ tiến độ sáng kiến
                </h2>
                <span className="text-xs font-medium text-slate-400">
                  {myInnovations.length} sáng kiến
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                {PIPELINE_GROUPS.map((group) => {
                  const count = myInnovations.filter((i) =>
                    group.statuses.includes(i.status)
                  ).length;
                  if (count === 0) return null;
                  const pct = (count / myInnovations.length) * 100;
                  return (
                    <div
                      key={group.label}
                      style={{ width: `${pct}%` }}
                      className={`${group.barClass} transition-all duration-300`}
                      title={`${group.label}: ${count}`}
                    />
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
                {PIPELINE_GROUPS.map((group) => {
                  const count = myInnovations.filter((i) =>
                    group.statuses.includes(i.status)
                  ).length;
                  return (
                    <div
                      key={group.label}
                      className="flex items-center gap-1.5 text-xs text-slate-600"
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${group.dotClass}`}
                      />
                      <span>{group.label}:</span>
                      <span className="font-bold text-slate-900">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent Innovations Card */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Sáng kiến gần đây
                </h2>
                <p className="text-xs text-slate-400">
                  Nhấp vào sáng kiến để xem chi tiết điểm chấm và lịch sử duyệt
                </p>
              </div>
              <Link
                href="/innovations"
                className="inline-flex items-center gap-1 text-sm font-bold text-nevo-600 transition-colors hover:text-nevo-700"
              >
                Xem tất cả
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {dataLoading ? (
              <div className="flex items-center justify-center py-14 text-sm text-slate-400">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-nevo-600" />
                Đang tải dữ liệu từ Firestore...
              </div>
            ) : recentInnovations.length === 0 ? (
              <EmptyState
                icon={<Lightbulb className="h-7 w-7" />}
                title="Chưa có sáng kiến nào"
                description="Bắt đầu hành trình đổi mới tại NEVO bằng việc chia sẻ ý tưởng cải tiến đầu tiên của bạn."
                ctaLabel="Gửi ý tưởng đầu tiên"
                ctaHref="/innovations/new"
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {recentInnovations.map((item) => (
                  <Link
                    key={item.id}
                    href={innovationHref(item.id)}
                    className="group flex flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-nevo-50/40 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-nevo-600">
                          {item.code}
                        </span>
                        <LevelBadge level={item.level} />
                        <ImpactBadge impactArea={item.impactArea} />
                        {item.usesAi && <AiBadge />}
                      </div>
                      <h3 className="truncate font-display text-sm font-bold text-slate-900 group-hover:text-nevo-700">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {item.authorName} · {item.department} ·{" "}
                        {formatRelativeDate(item.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-3">
                      {typeof item.averageScore === "number" && (
                        <div className="text-right">
                          <span className="font-display text-sm font-black tabular-nums text-nevo-600">
                            {item.averageScore.toFixed(1)}
                          </span>
                          <span className="text-[10px] font-medium text-slate-400">
                            /10
                          </span>
                        </div>
                      )}
                      <StatusBadge status={item.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 4 Cols: Top Leaderboard Spotlight & SLA Watch */}
        <div className="space-y-6 lg:col-span-4">
          {/* Top 3 Leaderboard Mini Card */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Top đóng góp nổi bật
                </h2>
              </div>
              <Link
                href="/leaderboard"
                className="text-xs font-bold text-nevo-600 hover:text-nevo-700"
              >
                Chi tiết →
              </Link>
            </div>
            <div className="divide-y divide-slate-100 p-2">
              {leaderboardAll.slice(0, 4).map((entry, idx) => (
                <div
                  key={entry.key}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-50"
                >
                  <span className="w-6 text-center text-sm font-black">
                    {idx === 0
                      ? "🥇"
                      : idx === 1
                        ? "🥈"
                        : idx === 2
                          ? "🥉"
                          : idx + 1}
                  </span>
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-nevo-50 font-display text-xs font-black text-nevo-700">
                    {entry.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {entry.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {entry.department}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-emerald-600">
                      {entry.approvedCount} duyệt
                    </p>
                    <p className="text-[10px] font-semibold text-slate-400">
                      TB {entry.averageScore ?? "—"}
                    </p>
                  </div>
                </div>
              ))}
              {leaderboardAll.length === 0 && (
                <p className="px-3 py-6 text-center text-xs text-slate-400">
                  Chưa có dữ liệu xếp hạng
                </p>
              )}
            </div>
          </div>

          {/* SLA Quick Health Card */}
          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className={`h-4 w-4 ${
                    slaAlerts.length > 0 ? "text-amber-500" : "text-emerald-500"
                  }`}
                />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Giám sát SLA tiến độ
                </h2>
              </div>
              <Link
                href="/alerts"
                className="text-xs font-bold text-nevo-600 hover:text-nevo-700"
              >
                Xem cảnh báo
              </Link>
            </div>
            {slaAlerts.length === 0 ? (
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5 text-xs text-emerald-800">
                Mọi sáng kiến đang bám sát tiến độ SLA cam kết của NEVO.
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs font-semibold text-amber-800">
                  Hiện có <strong>{slaAlerts.length}</strong> sáng kiến vượt mốc
                  SLA cần ưu tiên xử lý.
                </div>
                {slaAlerts.slice(0, 2).map((alert) => (
                  <Link
                    key={alert.innovation.id}
                    href={innovationHref(alert.innovation.id)}
                    className="block rounded-xl border border-slate-100 p-3 transition-colors hover:border-nevo-200 hover:bg-nevo-50/30"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold text-nevo-600">
                        {alert.innovation.code}
                      </span>
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        Trễ +{alert.overdueDays} ngày
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs font-semibold text-slate-800">
                      {alert.innovation.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {alert.breachLabel} ·{" "}
                      {INNOVATION_STATUS_META[alert.innovation.status].shortLabel}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
