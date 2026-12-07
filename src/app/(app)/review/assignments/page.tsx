"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import { LevelBadge } from "@/components/ui/Badges";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReviewScoreModal } from "@/components/review/ReviewScoreModal";
import { formatRelativeDate, innovationHref } from "@/lib/firestoreService";
import {
  REVIEW_ROUND_META,
  type AssignmentStatus,
  type ReviewAssignment,
  type ReviewRound,
} from "@/types/innovation";

const STATUS_FILTERS: Array<{ key: "ALL" | AssignmentStatus; label: string }> = [
  { key: "ALL", label: "Tất cả" },
  { key: "PENDING", label: "Chờ xử lý" },
  { key: "IN_PROGRESS", label: "Đang làm" },
  { key: "COMPLETED", label: "Hoàn thành" },
];

const ROUND_FILTERS: Array<{ key: "ALL" | ReviewRound; label: string }> = [
  { key: "ALL", label: "Tất cả vòng" },
  { key: "ROUND_1", label: "Vòng 1 — Cấp phòng ban" },
  { key: "ROUND_2", label: "Vòng 2" },
  { key: "DEFENSE", label: "Vòng bảo vệ" },
];

export default function ReviewAssignmentsPage() {
  const { profile } = useAuth();
  const { assignments, innovations, dataLoading } = usePortalData();
  const [statusFilter, setStatusFilter] = useState<"ALL" | AssignmentStatus>(
    "ALL"
  );
  const [roundFilter, setRoundFilter] = useState<"ALL" | ReviewRound>("ALL");
  const [activeAssignment, setActiveAssignment] =
    useState<ReviewAssignment | null>(null);

  const isElevated =
    profile?.role === "ADMIN" || profile?.role === "REVIEWER";

  const scoped = useMemo(() => {
    if (!profile) return [];
    if (isElevated) return assignments;
    return assignments.filter((a) => a.reviewerUid === profile.uid);
  }, [assignments, profile, isElevated]);

  const filtered = useMemo(() => {
    return scoped.filter((a) => {
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      if (roundFilter !== "ALL" && a.round !== roundFilter) return false;
      return true;
    });
  }, [scoped, statusFilter, roundFilter]);

  const innovationMap = useMemo(
    () => new Map(innovations.map((i) => [i.id, i])),
    [innovations]
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-black text-slate-900">
            Tất cả assignments
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-500">
          Lịch sử đầy đủ các sáng kiến được phân công chấm điểm cho bạn
        </p>
      </div>

      {/* Dual Filter Pill Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((sf) => (
          <button
            key={sf.key}
            type="button"
            onClick={() => setStatusFilter(sf.key)}
            className={`pill-filter ${statusFilter === sf.key ? "active" : ""}`}
          >
            {sf.label}
          </button>
        ))}

        <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:inline-block" />

        {ROUND_FILTERS.map((rf) => {
          const active = roundFilter === rf.key;
          return (
            <button
              key={rf.key}
              type="button"
              onClick={() => setRoundFilter(rf.key)}
              className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? "border-slate-800 bg-slate-800 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {rf.label}
            </button>
          );
        })}
      </div>

      {/* Results */}
      {dataLoading ? (
        <div className="card flex items-center justify-center py-16 text-sm text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
          Đang tải danh sách phiếu chấm...
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<ShieldCheck className="h-7 w-7" />}
            title="Không có assignment nào"
            description="Thử thay đổi bộ lọc trạng thái/vòng chấm hoặc chuyển sang vai trò Reviewer để xem các phiếu chấm mẫu."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => {
            const inv = innovationMap.get(a.innovationId);
            return (
              <div
                key={a.id}
                className="card-interactive flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-nevo-600">
                      {a.innovationCode}
                    </span>
                    <LevelBadge level={a.innovationLevel} />
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {REVIEW_ROUND_META[a.round]}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        a.status === "COMPLETED"
                          ? "bg-emerald-50 text-emerald-700"
                          : a.status === "IN_PROGRESS"
                            ? "bg-sky-50 text-sky-700"
                            : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {a.status === "COMPLETED"
                        ? "Hoàn thành"
                        : a.status === "IN_PROGRESS"
                          ? "Đang làm"
                          : "Chờ xử lý"}
                    </span>
                  </div>

                  <Link
                    href={innovationHref(a.innovationId)}
                    className="font-display text-base font-bold text-slate-900 hover:text-nevo-700"
                  >
                    {a.innovationTitle}
                  </Link>

                  <p className="mt-1 text-xs text-slate-400">
                    Tác giả: {a.authorName} · Reviewer: {a.reviewerName} · Phân
                    công {formatRelativeDate(a.assignedAt)}
                  </p>
                  {a.comment && (
                    <p className="mt-2 line-clamp-2 text-xs italic text-slate-500">
                      &ldquo;{a.comment}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex flex-shrink-0 items-center gap-3">
                  {typeof a.totalScore === "number" && (
                    <div className="rounded-xl border border-nevo-100 bg-nevo-50 px-3.5 py-2 text-center">
                      <p className="text-[10px] font-bold uppercase text-nevo-600">
                        Điểm chấm
                      </p>
                      <p className="font-display text-lg font-black tabular-nums text-nevo-700">
                        {a.totalScore.toFixed(1)}
                      </p>
                    </div>
                  )}

                  {a.status !== "COMPLETED" && inv && isElevated ? (
                    <button
                      type="button"
                      onClick={() => setActiveAssignment(a)}
                      className="btn-primary py-2 text-xs"
                    >
                      Chấm điểm
                    </button>
                  ) : (
                    <Link
                      href={innovationHref(a.innovationId)}
                      className="btn-secondary py-2 text-xs"
                    >
                      Xem chi tiết
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeAssignment && innovationMap.get(activeAssignment.innovationId) && (
        <ReviewScoreModal
          assignment={activeAssignment}
          innovation={innovationMap.get(activeAssignment.innovationId)!}
          onClose={() => setActiveAssignment(null)}
        />
      )}
    </div>
  );
}
