"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Loader2,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import { LevelBadge } from "@/components/ui/Badges";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReviewScoreModal } from "@/components/review/ReviewScoreModal";
import {
  formatRelativeDate,
  innovationHref,
  selectClaimPlan,
} from "@/lib/firestoreService";
import {
  REVIEW_ROUND_META,
  type ReviewAssignment,
} from "@/types/innovation";

export default function ReviewQueuePage() {
  const { profile } = useAuth();
  const { innovations, assignments, claimPlans, dataLoading } = usePortalData();

  const [scoringAssignment, setScoringAssignment] =
    useState<ReviewAssignment | null>(null);
  const [selectingPlanId, setSelectingPlanId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const isElevated =
    profile?.role === "ADMIN" || profile?.role === "REVIEWER";

  const pendingAssignments = useMemo(() => {
    if (!isElevated) return [];
    return assignments.filter(
      (a) => a.status === "PENDING" || a.status === "IN_PROGRESS"
    );
  }, [assignments, isElevated]);

  const pendingClaimPlans = useMemo(() => {
    if (!isElevated) return [];
    return claimPlans.filter((c) => c.status === "PENDING");
  }, [claimPlans, isElevated]);

  const innovationMap = useMemo(() => {
    const map = new Map(innovations.map((i) => [i.id, i]));
    return map;
  }, [innovations]);

  const totalPending = pendingAssignments.length + pendingClaimPlans.length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
            <ClipboardList className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-black text-slate-900">
            Việc cần làm
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-500">
          {totalPending > 0
            ? `Bạn có ${totalPending} đầu việc xét duyệt đang chờ xử lý`
            : "Bạn không còn việc nào đang chờ"}
        </p>
      </div>

      {toast && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {toast}
        </div>
      )}

      {dataLoading ? (
        <div className="card flex items-center justify-center py-16 text-sm text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
          Đang tải hàng đợi xét duyệt...
        </div>
      ) : totalPending === 0 ? (
        <div className="card">
          <EmptyState
            icon={<ClipboardList className="h-7 w-7" />}
            title="Không có việc nào ở mục này"
            description={
              isElevated
                ? "Tất cả phiếu chấm và kế hoạch triển khai đã được xử lý xong."
                : "Tài khoản Nhân viên hiện không có phiếu chấm phân công. Bạn có thể bấm 'Đổi vai trò' ở góc trái dưới sang Quản lý / Reviewer hoặc Ban Tổ Chức để trải nghiệm luồng chấm điểm."
            }
          />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pending Review Assignments */}
          {pendingAssignments.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-slate-500">
                Phiếu chấm điểm chờ xử lý ({pendingAssignments.length})
              </h2>
              <div className="space-y-3">
                {pendingAssignments.map((a) => {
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
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                            {REVIEW_ROUND_META[a.round]}
                          </span>
                        </div>
                        <Link
                          href={innovationHref(a.innovationId)}
                          className="font-display text-base font-bold text-slate-900 hover:text-nevo-700"
                        >
                          {a.innovationTitle}
                        </Link>
                        <p className="mt-1 text-xs text-slate-400">
                          Tác giả: {a.authorName} · {a.innovationDepartment} ·
                          Phân công {formatRelativeDate(a.assignedAt)}
                        </p>
                      </div>

                      <div className="flex flex-shrink-0 items-center gap-2">
                        <Link
                          href={innovationHref(a.innovationId)}
                          className="btn-secondary py-2 text-xs"
                        >
                          Chi tiết
                        </Link>
                        {inv && (
                          <button
                            type="button"
                            onClick={() => setScoringAssignment(a)}
                            className="btn-primary py-2 text-xs"
                          >
                            <ShieldCheck className="h-4 w-4" />
                            Chấm điểm ngay
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Pending Claim Plans from Knowledge Base */}
          {pendingClaimPlans.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-slate-500">
                Kế hoạch xin nhận triển khai chờ Ban Tổ Chức chọn (
                {pendingClaimPlans.length})
              </h2>
              <div className="space-y-3">
                {pendingClaimPlans.map((plan) => (
                  <div key={plan.id} className="card p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex flex-wrap items-center gap-2">
                          <Link
                            href={innovationHref(plan.innovationId)}
                            className="font-mono text-xs font-extrabold text-nevo-600 hover:underline"
                          >
                            {plan.innovationCode}
                          </Link>
                          <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                            Kho lưu trữ chung
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-slate-900">
                          {plan.innovationTitle}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Người đề xuất nhận:{" "}
                          <strong className="text-slate-800">
                            {plan.proposerName}
                          </strong>{" "}
                          ({plan.proposerCode}) · {plan.proposerDepartment}
                        </p>
                        <p className="mt-2.5 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                          {plan.planText}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={selectingPlanId === plan.id}
                        onClick={async () => {
                          if (!profile) return;
                          setSelectingPlanId(plan.id);
                          try {
                            const siblingPlans = claimPlans.filter(
                              (c) => c.innovationId === plan.innovationId
                            );
                            await selectClaimPlan(plan, siblingPlans, profile);
                            setToast(
                              `Đã chọn ${plan.proposerName} làm người triển khai cho ${plan.innovationCode}!`
                            );
                          } finally {
                            setSelectingPlanId(null);
                          }
                        }}
                        className="btn-primary flex-shrink-0 py-2 text-xs"
                      >
                        {selectingPlanId === plan.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Rocket className="h-3.5 w-3.5" />
                        )}
                        Chọn người thực hiện
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {scoringAssignment && innovationMap.get(scoringAssignment.innovationId) && (
        <ReviewScoreModal
          assignment={scoringAssignment}
          innovation={innovationMap.get(scoringAssignment.innovationId)!}
          onClose={() => setScoringAssignment(null)}
          onCompleted={() =>
            setToast(
              `Đã hoàn tất phiếu chấm cho ${scoringAssignment.innovationCode} và đồng bộ lên Cloud Firestore!`
            )
          }
        />
      )}
    </div>
  );
}
