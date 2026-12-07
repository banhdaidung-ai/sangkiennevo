"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  ClipboardCheck,
  Gift,
  Lightbulb,
  Loader2,
  Rocket,
  TriangleAlert,
} from "lucide-react";
import { usePortalData } from "@/contexts/PortalDataContext";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  formatRelativeDate,
  normalizeAppLink,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/firestoreService";
import type { AppNotification } from "@/types/innovation";

function getNotificationIcon(type: AppNotification["type"]) {
  switch (type) {
    case "REWARD":
      return <Gift className="h-4 w-4 text-emerald-600" />;
    case "REVIEW":
      return <ClipboardCheck className="h-4 w-4 text-nevo-600" />;
    case "CLAIM":
      return <Rocket className="h-4 w-4 text-purple-600" />;
    case "SLA":
      return <TriangleAlert className="h-4 w-4 text-amber-600" />;
    default:
      return <Lightbulb className="h-4 w-4 text-sky-600" />;
  }
}

export default function NotificationsPage() {
  const router = useRouter();
  const { notifications, unreadNotificationsCount, dataLoading } =
    usePortalData();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [markingAll, setMarkingAll] = useState(false);

  const visible = useMemo(() => {
    if (tab === "unread") {
      return notifications.filter((n) => !n.isRead);
    }
    return notifications;
  }, [notifications, tab]);

  const handleOpen = async (item: AppNotification) => {
    if (!item.isRead) {
      await markNotificationRead(item.id);
    }
    if (item.link) {
      router.push(normalizeAppLink(item.link));
    }
  };

  const handleMarkAll = async () => {
    setMarkingAll(true);
    try {
      await markAllNotificationsRead(notifications);
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
              <Bell className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-black text-slate-900">
              Thông báo
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">
            Cập nhật về sáng kiến, phần thưởng và công việc chấm điểm của bạn
          </p>
        </div>

        {unreadNotificationsCount > 0 && (
          <button
            type="button"
            disabled={markingAll}
            onClick={handleMarkAll}
            className="btn-secondary self-start text-xs sm:self-auto"
          >
            {markingAll ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCheck className="h-4 w-4 text-nevo-600" />
            )}
            Đánh dấu tất cả đã đọc ({unreadNotificationsCount})
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="mb-5 flex gap-2">
        <button
          type="button"
          onClick={() => setTab("all")}
          className={`pill-filter ${tab === "all" ? "active" : ""}`}
        >
          Tất cả ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("unread")}
          className={`pill-filter ${tab === "unread" ? "active" : ""}`}
        >
          Chưa đọc ({unreadNotificationsCount})
        </button>
      </div>

      {/* List */}
      <div className="card overflow-hidden">
        {dataLoading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
            Đang tải thông báo...
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-7 w-7" />}
            title={
              tab === "unread"
                ? "Bạn đã đọc tất cả thông báo"
                : "Chưa có thông báo nào"
            }
            description="Mọi cập nhật về trạng thái duyệt sáng kiến hoặc phiếu chấm sẽ xuất hiện tại đây."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {visible.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpen(item)}
                className={`flex w-full items-start gap-4 p-5 text-left transition-colors hover:bg-slate-50 ${
                  !item.isRead ? "bg-nevo-50/40" : "bg-white"
                }`}
              >
                <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-xs">
                  {getNotificationIcon(item.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-bold text-slate-900">
                      {item.title}
                    </h2>
                    <span className="flex-shrink-0 text-[11px] text-slate-400">
                      {formatRelativeDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.message}
                  </p>
                </div>
                {!item.isRead && (
                  <span className="mt-2 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-nevo-600" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
