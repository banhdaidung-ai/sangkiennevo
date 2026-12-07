"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Rocket,
  Send,
  Trash2,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import {
  AiBadge,
  ImpactBadge,
  LevelBadge,
  StatusBadge,
} from "@/components/ui/Badges";
import { ClaimPlanModal } from "@/components/knowledge-base/ClaimPlanModal";
import {
  deleteDraftInnovation,
  formatRelativeDate,
  selectClaimPlan,
  submitDraftInnovation,
  subscribeInnovationById,
  updateInnovationStatus,
} from "@/lib/firestoreService";
import {
  REVIEW_ROUND_META,
  TEST_STATUS_META,
  type Innovation,
  type InnovationStatus,
} from "@/types/innovation";

const WORKFLOW_STEPS: Array<{ key: InnovationStatus; label: string }> = [
  { key: "DRAFT", label: "Nháp" },
  { key: "ROUND_1", label: "Vòng 1" },
  { key: "ROUND_2", label: "Vòng 2" },
  { key: "APPROVED", label: "Được duyệt" },
  { key: "IN_PROGRESS", label: "Triển khai" },
  { key: "COMPLETED", label: "Hoàn thành" },
];

function getStepIndex(status: InnovationStatus): number {
  if (status === "DRAFT") return 0;
  if (status === "SUBMITTED" || status === "ROUND_1") return 1;
  if (status === "ROUND_2" || status === "GOOD_JOB" || status === "KNOWLEDGE_BASE")
    return 2;
  if (status === "APPROVED") return 3;
  if (status === "IN_PROGRESS") return 4;
  if (status === "COMPLETED") return 5;
  return 1;
}

function InnovationDetailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { profile } = useAuth();
  const { assignments, claimPlans } = usePortalData();

  const innovationId = searchParams.get("id") ?? "";
  const [innovation, setInnovation] = useState<Innovation | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [claimModalOpen, setClaimModalOpen] = useState(false);

  useEffect(() => {
    if (!innovationId) return;
    setLoading(true);
    const unsub = subscribeInnovationById(innovationId, (item) => {
      setInnovation(item);
      setLoading(false);
    });
    return () => unsub();
  }, [innovationId]);

  const relatedAssignments = useMemo(
    () => assignments.filter((a) => a.innovationId === innovationId),
    [assignments, innovationId]
  );

  const relatedClaimPlans = useMemo(
    () => claimPlans.filter((c) => c.innovationId === innovationId),
    [claimPlans, innovationId]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-sm text-slate-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
        Đang tải chi tiết sáng kiến...
      </div>
    );
  }

  if (!innovation) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="font-display text-xl font-black text-slate-900">
          Không tìm thấy sáng kiến
        </h1>
        <Link href="/innovations" className="btn-primary mt-4">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  const currentStep = getStepIndex(innovation.status);
  const isAuthor = profile?.uid === innovation.authorUid;
  const isElevated =
    profile?.role === "ADMIN" || profile?.role === "REVIEWER";

  const handleSubmitDraft = async () => {
    if (!profile) return;
    setBusy(true);
    try {
      await submitDraftInnovation(innovation, profile);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDraft = async () => {
    setBusy(true);
    try {
      await deleteDraftInnovation(innovation.id);
      router.replace("/innovations");
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (next: InnovationStatus) => {
    setBusy(true);
    try {
      await updateInnovationStatus(innovation.id, next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-5 flex items-center justify-between">
        <Link
          href="/innovations"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition-colors hover:text-nevo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách sáng kiến
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {innovation.status === "DRAFT" && isAuthor && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={handleDeleteDraft}
                className="btn-secondary border-rose-200 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
                Xóa nháp
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleSubmitDraft}
                className="btn-primary"
              >
                <Send className="h-4 w-4" />
                Nộp chính thức
              </button>
            </>
          )}

          {(innovation.status === "KNOWLEDGE_BASE" ||
            innovation.status === "GOOD_JOB") && (
            <button
              type="button"
              onClick={() => setClaimModalOpen(true)}
              className="btn-primary"
            >
              <Rocket className="h-4 w-4" />
              Xin nhận triển khai
            </button>
          )}

          {isElevated && innovation.status === "APPROVED" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleStatusChange("IN_PROGRESS")}
              className="btn-primary"
            >
              <Rocket className="h-4 w-4" />
              Chuyển Đang triển khai
            </button>
          )}

          {isElevated && innovation.status === "IN_PROGRESS" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleStatusChange("COMPLETED")}
              className="btn-primary bg-emerald-600 hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              Đánh dấu Hoàn thành
            </button>
          )}
        </div>
      </div>

      {/* Header Card */}
      <div className="card mb-6 p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-nevo-50 px-2.5 py-1 font-mono text-xs font-extrabold text-nevo-700">
                {innovation.code}
              </span>
              <LevelBadge level={innovation.level} />
              <ImpactBadge impactArea={innovation.impactArea} />
              {innovation.usesAi && <AiBadge />}
              <StatusBadge status={innovation.status} />
            </div>

            <h1 className="font-display text-xl font-black leading-snug text-slate-900 sm:text-2xl">
              {innovation.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500">
              <span>
                Tác giả:{" "}
                <strong className="text-slate-800">
                  {innovation.authorName}
                </strong>{" "}
                ({innovation.authorCode})
              </span>
              <span>Phòng ban: {innovation.department}</span>
              <span>Thử nghiệm: {TEST_STATUS_META[innovation.testStatus]}</span>
              <span>Ngày tạo: {formatRelativeDate(innovation.createdAt)}</span>
            </div>
          </div>

          {typeof innovation.averageScore === "number" && (
            <div className="flex-shrink-0 rounded-2xl border border-nevo-200 bg-nevo-50 px-5 py-3 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-nevo-600">
                Điểm trung bình
              </p>
              <p className="font-display text-3xl font-black tabular-nums text-nevo-700">
                {innovation.averageScore.toFixed(1)}
                <span className="text-sm font-semibold text-nevo-400">/10</span>
              </p>
              <p className="text-[11px] text-nevo-600/80">
                {innovation.reviewCount} lượt chấm
              </p>
            </div>
          )}
        </div>

        {/* Visual Progress Stepper */}
        {innovation.status !== "REJECTED" && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {WORKFLOW_STEPS.map((step, idx) => {
                const done = idx <= currentStep;
                return (
                  <div key={step.key} className="flex flex-col items-center">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                        done
                          ? "bg-nevo-600 text-white shadow-sm"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`mt-1.5 text-center text-[11px] font-semibold ${
                        done ? "text-nevo-700" : "text-slate-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Content Sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <div className="card p-6">
            <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-nevo-600">
              Vấn đề hiện tại
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {innovation.currentProblem}
            </p>

            <hr className="my-5 border-slate-100" />

            <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-nevo-600">
              Giải pháp đề xuất
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {innovation.proposedSolution}
            </p>

            <hr className="my-5 border-slate-100" />

            <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-nevo-600">
              Hiệu quả dự kiến
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {innovation.expectedOutcome}
            </p>

            {innovation.resourcesNeeded && (
              <>
                <hr className="my-5 border-slate-100" />
                <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Nguồn lực cần thiết
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {innovation.resourcesNeeded}
                </p>
              </>
            )}
          </div>

          {/* Claim Plans Section if any */}
          {relatedClaimPlans.length > 0 && (
            <div className="card p-6">
              <h2 className="mb-4 font-display text-base font-bold text-slate-900">
                Kế hoạch đăng ký triển khai ({relatedClaimPlans.length})
              </h2>
              <div className="space-y-3">
                {relatedClaimPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-slate-900">
                          {plan.proposerName}
                        </span>{" "}
                        <span className="font-mono text-xs text-slate-400">
                          ({plan.proposerCode})
                        </span>
                        <span className="ml-2 text-xs text-slate-500">
                          · {plan.proposerDepartment}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          plan.status === "SELECTED"
                            ? "bg-emerald-100 text-emerald-700"
                            : plan.status === "REJECTED"
                              ? "bg-slate-200 text-slate-600"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {plan.status === "SELECTED"
                          ? "Đã được chọn"
                          : plan.status === "REJECTED"
                            ? "Không được chọn"
                            : "Chờ Ban tổ chức chọn"}
                      </span>
                    </div>
                    <p className="whitespace-pre-line text-xs leading-relaxed text-slate-700">
                      {plan.planText}
                    </p>
                    {isElevated && plan.status === "PENDING" && profile && (
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true);
                            try {
                              await selectClaimPlan(
                                plan,
                                relatedClaimPlans,
                                profile
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className="btn-primary py-1.5 text-xs"
                        >
                          Chọn người triển khai này
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Team & Reviews */}
        <div className="space-y-5 lg:col-span-4">
          <div className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-slate-900">
              <Users className="h-4 w-4 text-nevo-600" />
              Đội nhóm & Phụ trách
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <p className="text-slate-400">Tác giả chính</p>
                <p className="mt-0.5 font-bold text-slate-800">
                  {innovation.authorName} ({innovation.authorCode})
                </p>
              </div>
              {innovation.teamMembers.length > 0 && (
                <div>
                  <p className="text-slate-400">Thành viên đồng tác giả</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {innovation.teamMembers.map((m) => (
                      <span
                        key={m}
                        className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {innovation.assignedReviewerName && (
                <div>
                  <p className="text-slate-400">Reviewer phụ trách</p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {innovation.assignedReviewerName}
                  </p>
                </div>
              )}
              {innovation.assignedImplementerName && (
                <div>
                  <p className="text-slate-400">Người nhận triển khai</p>
                  <p className="mt-0.5 font-semibold text-emerald-700">
                    {innovation.assignedImplementerName}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-slate-900">
              <ClipboardCheck className="h-4 w-4 text-nevo-600" />
              Lịch sử phiếu chấm ({relatedAssignments.length})
            </h2>

            {relatedAssignments.length === 0 ? (
              <p className="text-xs text-slate-400">
                Chưa có phiếu chấm điểm nào cho sáng kiến này.
              </p>
            ) : (
              <div className="space-y-3">
                {relatedAssignments.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">
                        {REVIEW_ROUND_META[a.round]}
                      </span>
                      {typeof a.totalScore === "number" ? (
                        <span className="rounded-md bg-nevo-50 px-2 py-0.5 font-display font-black text-nevo-700">
                          {a.totalScore.toFixed(1)}/10
                        </span>
                      ) : (
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                          Đang chờ chấm
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Reviewer: {a.reviewerName}
                    </p>
                    {a.scores && (
                      <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                        <span>Tính mới: {a.scores.novelty}</span>
                        <span>Khả thi: {a.scores.feasibility}</span>
                        <span>Hiệu quả: {a.scores.impact}</span>
                        <span>Nhân rộng: {a.scores.scalability}</span>
                      </div>
                    )}
                    {a.comment && (
                      <p className="mt-2 rounded-lg bg-white p-2.5 text-[11px] italic text-slate-600">
                        &ldquo;{a.comment}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {claimModalOpen && (
        <ClaimPlanModal
          innovation={innovation}
          onClose={() => setClaimModalOpen(false)}
        />
      )}
    </div>
  );
}

export default function InnovationDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24 text-sm text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
          Đang tải chi tiết sáng kiến...
        </div>
      }
    >
      <InnovationDetailContent />
    </Suspense>
  );
}
