"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  Library,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { usePortalData } from "@/contexts/PortalDataContext";
import { AiBadge, ImpactBadge, LevelBadge } from "@/components/ui/Badges";
import { EmptyState } from "@/components/ui/EmptyState";
import { ClaimPlanModal } from "@/components/knowledge-base/ClaimPlanModal";
import { innovationHref } from "@/lib/firestoreService";
import type { Innovation, InnovationLevel } from "@/types/innovation";

export default function KnowledgeBasePage() {
  const { innovations, claimPlans, dataLoading } = usePortalData();
  const [searchTerm, setSearchTerm] = useState("");
  const [levelFilter, setLevelFilter] = useState<"ALL" | InnovationLevel>("ALL");
  const [aiOnly, setAiOnly] = useState(false);
  const [activeInnovation, setActiveInnovation] = useState<Innovation | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);

  const pendingPlansByInnovation = useMemo(() => {
    const map = new Map<string, number>();
    for (const plan of claimPlans) {
      if (plan.status === "PENDING") {
        map.set(plan.innovationId, (map.get(plan.innovationId) || 0) + 1);
      }
    }
    return map;
  }, [claimPlans]);

  const kbInnovations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return innovations.filter((item) => {
      if (item.status !== "KNOWLEDGE_BASE" && item.status !== "GOOD_JOB") {
        return false;
      }
      if (levelFilter !== "ALL" && item.level !== levelFilter) return false;
      if (aiOnly && !item.usesAi) return false;
      if (
        q &&
        !item.code.toLowerCase().includes(q) &&
        !item.title.toLowerCase().includes(q) &&
        !item.department.toLowerCase().includes(q) &&
        !item.authorName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [innovations, searchTerm, levelFilter, aiOnly]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
            <Library className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-black text-slate-900">
            Kho lưu trữ chung
          </h1>
        </div>
        <p className="mt-2 max-w-3xl text-sm text-slate-500">
          Sáng kiến đạt Good Job nhưng chưa được triển khai ở cấp phòng/vùng.
          Muốn nhận thì viết kế hoạch triển khai; ban tổ chức đọc các kế hoạch
          rồi chọn một người thực hiện.
        </p>
      </div>

      {toast && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {toast}
        </div>
      )}

      {/* Search & Filters Card */}
      <div className="card mb-6 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo mã hoặc tiêu đề sáng kiến..."
              className="input pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "L1", "L2", "L3"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                  levelFilter === lvl
                    ? "border-nevo-600 bg-nevo-50 text-nevo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {lvl === "ALL" ? "Tất cả cấp" : lvl}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setAiOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                aiOnly
                  ? "border-violet-500 bg-violet-50 text-violet-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI
            </button>
          </div>
        </div>
      </div>

      {/* Cards List */}
      {dataLoading ? (
        <div className="card flex items-center justify-center py-16 text-sm text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
          Đang tải Kho lưu trữ chung...
        </div>
      ) : kbInnovations.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Library className="h-7 w-7" />}
            title="Chưa có sáng kiến nào trong Kho lưu trữ chung"
            description="Thử xóa bộ lọc tìm kiếm hoặc kiểm tra lại sau khi Ban tổ chức chuyển các sáng kiến Good Job vào kho."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {kbInnovations.map((item) => {
            const pendingCount = pendingPlansByInnovation.get(item.id) || 0;
            return (
              <article key={item.id} className="card-interactive p-6">
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
                  <div className="min-w-0 flex-1">
                    {/* Metadata badges */}
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-extrabold text-nevo-600">
                        {item.code}
                      </span>
                      <LevelBadge level={item.level} />
                      <ImpactBadge impactArea={item.impactArea} />
                      {item.usesAi && <AiBadge />}
                      {pendingCount > 0 && (
                        <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                          {pendingCount} kế hoạch chờ chọn
                        </span>
                      )}
                    </div>

                    <Link
                      href={innovationHref(item.id)}
                      className="font-display text-base font-black leading-snug text-slate-900 transition-colors hover:text-nevo-700"
                    >
                      {item.title}
                    </Link>

                    <p className="mt-1 text-xs font-medium text-slate-400">
                      Tác giả: {item.authorName} · {item.department}
                    </p>

                    <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-600">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                          Vấn đề hiện tại
                        </p>
                        <p className="mt-0.5 line-clamp-2">
                          {item.currentProblem}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                          Giải pháp đề xuất
                        </p>
                        <p className="mt-0.5 line-clamp-2">
                          {item.proposedSolution}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                          Hiệu quả dự kiến
                        </p>
                        <p className="mt-0.5 line-clamp-2">
                          {item.expectedOutcome}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-shrink-0 flex-col items-stretch gap-2 sm:flex-row md:flex-col">
                    <button
                      type="button"
                      onClick={() => setActiveInnovation(item)}
                      className="btn-primary whitespace-nowrap"
                    >
                      <ClipboardCheck className="h-4 w-4" />
                      Xin nhận triển khai
                    </button>
                    <Link
                      href={innovationHref(item.id)}
                      className="btn-secondary justify-center text-xs"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeInnovation && (
        <ClaimPlanModal
          innovation={activeInnovation}
          onClose={() => setActiveInnovation(null)}
          onSubmitted={() => {
            setToast(
              `Đã nộp kế hoạch triển khai cho ${activeInnovation.code} lên Cloud Firestore!`
            );
          }}
        />
      )}
    </div>
  );
}
