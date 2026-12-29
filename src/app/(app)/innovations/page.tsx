"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CirclePlus,
  Lightbulb,
  Loader2,
  Search,
  Send,
  Sparkles,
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
import {
  formatRelativeDate,
  innovationHref,
  submitDraftInnovation,
} from "@/lib/firestoreService";
import type { InnovationLevel, InnovationStatus } from "@/types/innovation";

const STATUS_PILLS: Array<{ key: "ALL" | InnovationStatus; label: string }> = [
  { key: "ALL", label: "Tất cả" },
  { key: "DRAFT", label: "Nháp" },
  { key: "SUBMITTED", label: "Đã nộp" },
  { key: "ROUND_1", label: "Vòng 1 — Cấp phòng ban" },
  { key: "ROUND_2", label: "Vòng 2" },
  { key: "GOOD_JOB", label: "Good Job" },
  { key: "IN_PROGRESS", label: "Đang triển khai" },
  { key: "KNOWLEDGE_BASE", label: "Kho lưu trữ chung" },
  { key: "APPROVED", label: "Được duyệt" },
  { key: "REJECTED", label: "Từ chối" },
  { key: "COMPLETED", label: "Hoàn thành" },
];

export default function InnovationsPage() {
  const { profile } = useAuth();
  const { innovations, allDepartmentNames, dataLoading } = usePortalData();

  const [selectedStatus, setSelectedStatus] = useState<"ALL" | InnovationStatus>(
    "ALL"
  );
  const [selectedLevel, setSelectedLevel] = useState<"ALL" | InnovationLevel>(
    "ALL"
  );
  const [selectedDepartment, setSelectedDepartment] = useState<string>("ALL");
  const [aiOnly, setAiOnly] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const scopedInnovations = useMemo(() => {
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

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return scopedInnovations.filter((item) => {
      if (selectedStatus !== "ALL" && item.status !== selectedStatus) {
        return false;
      }
      if (selectedLevel !== "ALL" && item.level !== selectedLevel) {
        return false;
      }
      if (
        selectedDepartment !== "ALL" &&
        item.department !== selectedDepartment
      ) {
        return false;
      }
      if (aiOnly && !item.usesAi) {
        return false;
      }
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.code.toLowerCase().includes(q) &&
        !item.authorName.toLowerCase().includes(q) &&
        !item.department.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    scopedInnovations,
    selectedStatus,
    selectedLevel,
    selectedDepartment,
    aiOnly,
    searchTerm,
  ]);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = { ALL: scopedInnovations.length };
    for (const item of scopedInnovations) {
      map[item.status] = (map[item.status] || 0) + 1;
    }
    return map;
  }, [scopedInnovations]);

  const handleQuickSubmitDraft = async (
    e: React.MouseEvent,
    id: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!profile) return;
    const item = scopedInnovations.find((x) => x.id === id);
    if (!item) return;
    setSubmittingId(id);
    try {
      await submitDraftInnovation(item, profile);
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-black text-slate-900">
            Sáng kiến của tôi và nhân viên
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sáng kiến bạn đã gửi, cùng sáng kiến của đội ngũ bạn phụ trách tại NEVO
          </p>
        </div>
        <Link href="/innovations/new" className="btn-primary self-start sm:self-auto">
          <CirclePlus className="h-4 w-4" />
          Gửi ý tưởng mới
        </Link>
      </div>

      {/* Search + Secondary Filters */}
      <div className="card mb-4 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo mã SK, tiêu đề, tác giả hoặc phòng ban..."
              className="input pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-nevo-500 focus:outline-none"
            >
              <option value="ALL">Tất cả phòng ban</option>
              {allDepartmentNames.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            {(["ALL", "L1", "L2", "L3"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                  selectedLevel === lvl
                    ? "border-nevo-600 bg-nevo-50 text-nevo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {lvl === "ALL" ? "Mọi cấp độ" : lvl}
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
              Ứng dụng AI
            </button>
          </div>
        </div>
      </div>

      {/* 11 Status Filter Pills */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUS_PILLS.map((pill) => {
          const count = statusCounts[pill.key] || 0;
          const active = selectedStatus === pill.key;
          return (
            <button
              key={pill.key}
              type="button"
              onClick={() => setSelectedStatus(pill.key)}
              className={`pill-filter ${active ? "active" : ""}`}
            >
              <span>{pill.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results List */}
      {dataLoading ? (
        <div className="card flex items-center justify-center py-16 text-sm text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
          Đang tải danh sách sáng kiến...
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Lightbulb className="h-7 w-7" />}
            title="Chưa có sáng kiến nào phù hợp"
            description="Thử thay đổi bộ lọc trạng thái hoặc gửi ngay một ý tưởng cải tiến mới."
            ctaLabel="Gửi ý tưởng đầu tiên"
            ctaHref="/innovations/new"
          />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Link
              key={item.id}
              href={innovationHref(item.id)}
              className="card-interactive block p-5"
            >
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-nevo-600">
                      {item.code}
                    </span>
                    <LevelBadge level={item.level} />
                    <ImpactBadge impactArea={item.impactArea} />
                    {item.usesAi && <AiBadge />}
                    <StatusBadge status={item.status} />
                  </div>

                  <h2 className="font-display text-base font-bold text-slate-900">
                    {item.title}
                  </h2>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {item.proposedSolution}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                    <span>
                      Tác giả:{" "}
                      <strong className="font-semibold text-slate-600">
                        {item.authorName}
                      </strong>{" "}
                      ({item.authorCode})
                    </span>
                    <span>· {item.department}</span>
                    <span>· Cập nhật {formatRelativeDate(item.updatedAt)}</span>
                  </div>
                </div>

                <div className="flex flex-shrink-0 items-center gap-3 self-end md:self-center">
                  {typeof item.averageScore === "number" && (
                    <div className="rounded-xl border border-nevo-100 bg-nevo-50/70 px-3.5 py-2 text-center">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-nevo-600">
                        Điểm TB
                      </p>
                      <p className="font-display text-lg font-black tabular-nums text-nevo-700">
                        {item.averageScore.toFixed(1)}
                      </p>
                    </div>
                  )}

                  {item.status === "DRAFT" && item.authorUid === profile?.uid && (
                    <button
                      type="button"
                      disabled={submittingId === item.id}
                      onClick={(e) => handleQuickSubmitDraft(e, item.id)}
                      className="btn-primary py-2 text-xs"
                    >
                      {submittingId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      Nộp chính thức
                    </button>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
