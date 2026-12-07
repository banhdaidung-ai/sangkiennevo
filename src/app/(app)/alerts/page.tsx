"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  TriangleAlert,
} from "lucide-react";
import { usePortalData } from "@/contexts/PortalDataContext";
import { LevelBadge, StatusBadge } from "@/components/ui/Badges";
import { innovationHref } from "@/lib/firestoreService";

export default function AlertsPage() {
  const { slaAlerts, slaSettings, dataLoading } = usePortalData();

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <TriangleAlert className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-black text-slate-900">
            Cảnh báo
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-500">
          Những chỗ sáng kiến của đội ngũ đang nằm im quá mốc SLA quy định
        </p>
      </div>

      {/* Main Alert List or Healthy Empty State */}
      {dataLoading ? (
        <div className="card flex items-center justify-center py-16 text-sm text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
          Đang kiểm tra trạng thái SLA...
        </div>
      ) : slaAlerts.length === 0 ? (
        <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Không có cảnh báo nào
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Mọi sáng kiến đều đang đi đúng tiến độ cam kết của NEVO
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {slaAlerts.map((alert) => (
            <Link
              key={alert.innovation.id}
              href={innovationHref(alert.innovation.id)}
              className="card-interactive flex flex-col justify-between gap-4 border-l-4 border-l-nevo-600 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-nevo-600">
                    {alert.innovation.code}
                  </span>
                  <LevelBadge level={alert.innovation.level} />
                  <StatusBadge status={alert.innovation.status} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                    <Clock className="h-3 w-3" />
                    Trễ +{alert.overdueDays} ngày (đã qua {alert.elapsedDays}/
                    {alert.thresholdDays} ngày)
                  </span>
                </div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {alert.innovation.title}
                </h2>
                <p className="mt-1 text-xs font-semibold text-amber-700">
                  {alert.breachLabel}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Tác giả: {alert.innovation.authorName} ·{" "}
                  {alert.innovation.department}
                  {alert.innovation.assignedReviewerName &&
                    ` · Reviewer: ${alert.innovation.assignedReviewerName}`}
                </p>
              </div>

              <span className="inline-flex flex-shrink-0 items-center gap-1 text-xs font-bold text-nevo-600">
                Xử lý ngay
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      )}

      {/* Exact SLA Footer */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
        <span>
          Mốc trễ đang áp dụng: chấm vòng 1{" "}
          <strong className="text-slate-600">
            {slaSettings.round1Days} ngày
          </strong>{" "}
          · quyết định triển khai{" "}
          <strong className="text-slate-600">
            {slaSettings.deployDecisionDays} ngày
          </strong>{" "}
          · ghi nhận tiến độ{" "}
          <strong className="text-slate-600">
            {slaSettings.progressReportDays} ngày
          </strong>
          .
        </span>
        <Link
          href="/admin/sla"
          className="font-bold text-nevo-600 transition-colors hover:text-nevo-700 hover:underline"
        >
          Sửa mốc
        </Link>
      </div>
    </div>
  );
}
