"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CirclePlus, Menu, Sparkles } from "lucide-react";
import { usePortalData } from "@/contexts/PortalDataContext";

const PAGE_BREADCRUMBS: Array<{ prefix: string; group: string; label: string }> = [
  { prefix: "/dashboard", group: "Của tôi", label: "Dashboard tổng quan" },
  { prefix: "/innovations/new", group: "Của tôi", label: "Gửi sáng kiến mới" },
  { prefix: "/innovations", group: "Của tôi", label: "Quản lý sáng kiến" },
  { prefix: "/knowledge-base", group: "Của tôi", label: "Kho lưu trữ chung" },
  { prefix: "/leaderboard", group: "Của tôi", label: "Bảng xếp hạng" },
  { prefix: "/rewards", group: "Của tôi", label: "Phần thưởng của tôi" },
  { prefix: "/notifications", group: "Của tôi", label: "Thông báo" },
  { prefix: "/account", group: "Của tôi", label: "Tài khoản của tôi" },
  { prefix: "/review/queue", group: "Xét duyệt", label: "Việc cần làm" },
  { prefix: "/review/assignments", group: "Xét duyệt", label: "Phiếu chấm của tôi" },
  { prefix: "/alerts", group: "Xét duyệt", label: "Cảnh báo tiến độ SLA" },
  { prefix: "/admin/accounts", group: "Quản trị", label: "Quản lý tài khoản" },
  { prefix: "/admin/departments", group: "Quản trị", label: "Quản lý phòng ban" },
  { prefix: "/admin/sla", group: "Quản trị", label: "Cấu hình SLA & Dữ liệu" },
];

export function TopHeader({ onOpenMobile }: { onOpenMobile: () => void }) {
  const pathname = usePathname();
  const { unreadNotificationsCount } = usePortalData();

  const currentCrumb =
    PAGE_BREADCRUMBS.find(
      (b) => pathname === b.prefix || pathname.startsWith(`${b.prefix}/`)
    ) ?? { group: "NEVO", label: "Cổng Sáng Kiến" };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Mở menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
          <span className="hidden sm:inline">{currentCrumb.group}</span>
          <span className="hidden sm:inline">/</span>
          <span className="font-semibold text-slate-800">
            {currentCrumb.label}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 md:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Firebase Live
        </span>

        <Link
          href="/notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-slate-200 bg-white text-slate-600 transition-colors hover:border-nevo-200 hover:bg-nevo-50 hover:text-nevo-700"
          aria-label="Thông báo"
        >
          <Bell className="h-4 w-4" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-nevo-600 px-1 text-[10px] font-bold text-white shadow-sm">
              {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
            </span>
          )}
        </Link>

        {pathname !== "/innovations/new" && (
          <Link href="/innovations/new" className="btn-primary py-2 text-xs sm:text-sm">
            <CirclePlus className="h-4 w-4" />
            <span className="hidden sm:inline">Gửi sáng kiến</span>
            <span className="sm:hidden">Gửi mới</span>
          </Link>
        )}

        {pathname === "/innovations/new" && (
          <span className="hidden items-center gap-1.5 rounded-lg bg-nevo-50 px-3 py-1.5 text-xs font-semibold text-nevo-700 sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5" />
            Biểu mẫu đề xuất NEVO
          </span>
        )}
      </div>
    </header>
  );
}
