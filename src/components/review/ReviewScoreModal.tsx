"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { submitReviewEvaluation } from "@/lib/firestoreService";
import { LevelBadge } from "@/components/ui/Badges";
import {
  REVIEW_ROUND_META,
  type Innovation,
  type ReviewAssignment,
  type ReviewDecision,
  type ReviewScores,
} from "@/types/innovation";

interface ReviewScoreModalProps {
  assignment: ReviewAssignment;
  innovation: Innovation;
  onClose: () => void;
  onCompleted?: () => void;
}

const CRITERIA: Array<{
  key: keyof ReviewScores;
  label: string;
  hint: string;
}> = [
  {
    key: "novelty",
    label: "Tính mới & Sáng tạo",
    hint: "Mức độ đột phá so với cách làm hiện tại",
  },
  {
    key: "feasibility",
    label: "Tính khả thi",
    hint: "Mức độ sẵn sàng về nguồn lực & kỹ thuật triển khai",
  },
  {
    key: "impact",
    label: "Hiệu quả mang lại",
    hint: "Giá trị tiết kiệm chi phí, năng suất hoặc CX",
  },
  {
    key: "scalability",
    label: "Khả năng nhân rộng",
    hint: "Tiềm năng áp dụng cho nhiều bộ phận / chi nhánh NEVO",
  },
];

const DECISIONS: Array<{
  value: ReviewDecision;
  label: string;
  desc: string;
  activeClass: string;
}> = [
  {
    value: "ADVANCE",
    label: "Chuyển vòng tiếp theo",
    desc: "Đủ điều kiện bước vào Vòng 2 / Hội đồng",
    activeClass: "border-indigo-500 bg-indigo-50 text-indigo-800",
  },
  {
    value: "GOOD_JOB",
    label: "Đạt Good Job",
    desc: "Ghi nhận sáng kiến tốt, chờ quyết định triển khai",
    activeClass: "border-teal-500 bg-teal-50 text-teal-800",
  },
  {
    value: "KNOWLEDGE_BASE",
    label: "Đưa vào Kho lưu trữ chung",
    desc: "Mở cho đơn vị khác đăng ký kế hoạch nhận triển khai",
    activeClass: "border-purple-500 bg-purple-50 text-purple-800",
  },
  {
    value: "APPROVE",
    label: "Phê duyệt triển khai & Thưởng",
    desc: "Duyệt chính thức và tự động tạo khoản thưởng tương ứng",
    activeClass: "border-emerald-500 bg-emerald-50 text-emerald-800",
  },
  {
    value: "REJECT",
    label: "Chưa đạt (Từ chối)",
    desc: "Gửi phản hồi góp ý để tác giả hoàn thiện lại",
    activeClass: "border-rose-500 bg-rose-50 text-rose-800",
  },
];

export function ReviewScoreModal({
  assignment,
  innovation,
  onClose,
  onCompleted,
}: ReviewScoreModalProps) {
  const { profile } = useAuth();
  const [scores, setScores] = useState<ReviewScores>({
    novelty: 8.5,
    feasibility: 8.5,
    impact: 8.5,
    scalability: 8.0,
  });
  const [decision, setDecision] = useState<ReviewDecision>(
    assignment.round === "ROUND_1" ? "ADVANCE" : "APPROVE"
  );
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const avgScore = useMemo(() => {
    const sum =
      scores.novelty + scores.feasibility + scores.impact + scores.scalability;
    return (sum / 4).toFixed(1);
  }, [scores]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitReviewEvaluation({
        assignment,
        innovation,
        scores,
        decision,
        comment,
        reviewer: profile,
      });
      onCompleted?.();
      onClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể lưu phiếu chấm điểm. Vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-black text-slate-900">
                Phiếu chấm điểm — {REVIEW_ROUND_META[assignment.round]}
              </h2>
              <p className="text-xs text-slate-500">
                {innovation.code} · Tác giả: {innovation.authorName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          {/* Innovation Summary */}
          <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="font-mono text-xs font-extrabold text-nevo-600">
                {innovation.code}
              </span>
              <LevelBadge level={innovation.level} />
              <span className="text-xs text-slate-500">
                {innovation.department}
              </span>
            </div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              {innovation.title}
            </h3>
            <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
              <strong>Giải pháp:</strong> {innovation.proposedSolution}
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* 4 Criteria Sliders */}
          <div className="mb-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Chấm điểm theo tiêu chí (thang 10)
              </h3>
              <div className="rounded-xl bg-nevo-50 px-3 py-1 text-xs font-bold text-nevo-700">
                Điểm TB:{" "}
                <span className="font-display text-base font-black">
                  {avgScore}
                </span>
                /10
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CRITERIA.map((c) => (
                <div
                  key={c.key}
                  className="rounded-xl border border-slate-200 bg-white p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800">
                      {c.label}
                    </label>
                    <span className="font-display text-sm font-black tabular-nums text-nevo-600">
                      {scores[c.key].toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{c.hint}</p>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={scores[c.key]}
                    onChange={(e) =>
                      setScores((prev) => ({
                        ...prev,
                        [c.key]: Number(e.target.value),
                      }))
                    }
                    className="mt-2.5 w-full accent-nevo-600"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Decision */}
          <div className="mb-5">
            <label className="label">Quyết định vòng chấm *</label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DECISIONS.map((d) => {
                const selected = decision === d.value;
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setDecision(d.value)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      selected
                        ? `${d.activeClass} ring-2 ring-current/15`
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <p className="text-xs font-bold">{d.label}</p>
                    <p className="mt-0.5 text-[11px] opacity-80">{d.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comment */}
          <div>
            <label className="label">Nhận xét & Góp ý của Reviewer</label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ghi nhận điểm mạnh, rủi ro cần lưu ý hoặc đề xuất điều chỉnh..."
              className="input resize-y"
            />
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-secondary"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang lưu kết quả...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Hoàn tất phiếu chấm ({avgScore}/10)
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
