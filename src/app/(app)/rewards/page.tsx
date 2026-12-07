"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Gift, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import { LevelBadge } from "@/components/ui/Badges";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  formatCurrencyVnd,
  formatRelativeDate,
  innovationHref,
  markRewardAsPaid,
} from "@/lib/firestoreService";

export default function RewardsPage() {
  const { profile } = useAuth();
  const { rewards, dataLoading } = usePortalData();
  const [payingId, setPayingId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const paidList = rewards.filter((r) => r.status === "PAID");
    const pendingList = rewards.filter((r) => r.status === "PENDING");
    return {
      paidTotal: paidList.reduce((acc, r) => acc + r.amount, 0),
      paidCount: paidList.length,
      pendingTotal: pendingList.reduce((acc, r) => acc + r.amount, 0),
      pendingCount: pendingList.length,
    };
  }, [rewards]);

  const handleMarkPaid = async (id: string) => {
    setPayingId(id);
    try {
      await markRewardAsPaid(id);
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
            <Gift className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-black text-slate-900">
            {profile?.role === "ADMIN"
              ? "Quản lý phần thưởng NEVO"
              : "Phần thưởng của tôi"}
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-500">
          Tổng hợp thưởng từ các sáng kiến được Hội đồng phê duyệt & triển khai
        </p>
      </div>

      {/* 2 Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card border-l-4 border-l-emerald-500 p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
            Đã nhận
          </div>
          <p className="mt-2 font-display text-3xl font-black tabular-nums text-slate-900">
            {formatCurrencyVnd(summary.paidTotal)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {summary.paidCount} lần chi trả
          </p>
        </div>

        <div className="card border-l-4 border-l-amber-500 p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-600">
            <Clock className="h-4 w-4" />
            Chờ chi trả
          </div>
          <p className="mt-2 font-display text-3xl font-black tabular-nums text-slate-900">
            {formatCurrencyVnd(summary.pendingTotal)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {summary.pendingCount} khoản đang chờ
          </p>
        </div>
      </div>

      {/* Rewards List */}
      <div className="card overflow-hidden">
        {dataLoading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
            Đang tải lịch sử phần thưởng...
          </div>
        ) : rewards.length === 0 ? (
          <EmptyState
            icon={<Gift className="h-7 w-7" />}
            title="Chưa có phần thưởng nào"
            description="Gửi sáng kiến và được Hội đồng phê duyệt để nhận thưởng xứng đáng từ NEVO."
            ctaLabel="Gửi ý tưởng ngay"
            ctaHref="/innovations/new"
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {rewards.map((rw) => (
              <div
                key={rw.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <Link
                      href={innovationHref(rw.innovationId)}
                      className="font-mono text-xs font-extrabold text-nevo-600 hover:underline"
                    >
                      {rw.innovationCode}
                    </Link>
                    <LevelBadge level={rw.level} />
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        rw.status === "PAID"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {rw.status === "PAID" ? "Đã chi trả" : "Chờ chi trả"}
                    </span>
                  </div>
                  <Link
                    href={innovationHref(rw.innovationId)}
                    className="font-display text-sm font-bold text-slate-900 hover:text-nevo-700"
                  >
                    {rw.innovationTitle}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">{rw.reason}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Người nhận: {rw.userName} ({rw.userCode}) · Ngày duyệt{" "}
                    {formatRelativeDate(rw.awardedAt)}
                    {rw.paidAt && ` · Chi trả ${formatRelativeDate(rw.paidAt)}`}
                  </p>
                </div>

                <div className="flex flex-shrink-0 items-center gap-3">
                  <span className="font-display text-lg font-black tabular-nums text-nevo-700">
                    {formatCurrencyVnd(rw.amount)}
                  </span>
                  {profile?.role === "ADMIN" && rw.status === "PENDING" && (
                    <button
                      type="button"
                      disabled={payingId === rw.id}
                      onClick={() => handleMarkPaid(rw.id)}
                      className="btn-primary py-1.5 text-xs"
                    >
                      {payingId === rw.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      Xác nhận chi trả
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
