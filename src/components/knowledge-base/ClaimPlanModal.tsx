"use client";

import React, { useState } from "react";
import { Loader2, Send, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { submitClaimPlan } from "@/lib/firestoreService";
import type { Innovation } from "@/types/innovation";

interface ClaimPlanModalProps {
  innovation: Innovation;
  onClose: () => void;
  onSubmitted?: () => void;
}

const MIN_CHARS = 30;

export function ClaimPlanModal({
  innovation,
  onClose,
  onSubmitted,
}: ClaimPlanModalProps) {
  const { profile } = useAuth();
  const [planText, setPlanText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedLen = planText.trim().length;
  const isValid = trimmedLen >= MIN_CHARS;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !isValid) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitClaimPlan(innovation, planText, profile);
      onSubmitted?.();
      onClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể nộp kế hoạch triển khai. Vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="font-display text-lg font-black text-slate-900">
            Kế hoạch triển khai
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-4 rounded-xl border border-nevo-100 bg-nevo-50/60 px-4 py-3 text-xs">
            <span className="font-mono font-extrabold text-nevo-700">
              {innovation.code}
            </span>
            <span className="mx-1.5 text-slate-400">·</span>
            <span className="font-semibold text-slate-800">
              {innovation.title}
            </span>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="label">Bạn sẽ triển khai thế nào? *</label>
            <textarea
              rows={6}
              value={planText}
              onChange={(e) => setPlanText(e.target.value)}
              placeholder="Nêu rõ cách làm, phạm vi áp dụng, mốc thời gian và kết quả bạn cam kết đạt được. Ban tổ chức sẽ so sánh các kế hoạch để chọn một người thực hiện."
              className="input resize-y"
              autoFocus
            />
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span
                className={`font-semibold tabular-nums ${
                  isValid ? "text-emerald-600" : "text-slate-400"
                }`}
              >
                {trimmedLen}/{MIN_CHARS} ký tự tối thiểu
              </span>
              {isValid && (
                <span className="font-semibold text-emerald-600">
                  Đạt điều kiện nộp
                </span>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5">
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
              disabled={!isValid || submitting}
              className="btn-primary"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang nộp...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Nộp kế hoạch
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
