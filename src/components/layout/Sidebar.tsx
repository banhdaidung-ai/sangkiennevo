"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CirclePlus,
  ClipboardList,
  Gift,
  LayoutDashboard,
  Library,
  Lightbulb,
  LogOut,
  RefreshCw,
  Settings,
  ShieldCheck,
  TriangleAlert,
  Trophy,
  X,
} from "lucide-react";
import { BRAND, DEMO_PROFILES } from "@/config/brand";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import { RoleBadge } from "@/components/ui/Badges";

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, logout, signInDemoProfile } = useAuth();
  const {
    unreadNotificationsCount,
    pendingReviewCount,
    pendingClaimPlansCount,
    slaAlerts,
  } = usePortalData();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [switchingKey, setSwitchingKey] = useState<string | null>(null);

  const myNav = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      badge: 0,
    },
    {
      label: "Sáng kiến",
      href: "/innovations",
      icon: Lightbulb,
      badge: 0,
    },
    {
      label: "Gửi ý tưởng",
      href: "/innovations/new",
      icon: CirclePlus,
      badge: 0,
    },
    {
      label: "Kho lưu trữ chung",
      href: "/knowledge-base",
      icon: Library,
      badge: pendingClaimPlansCount,
    },
    {
      label: "Bảng xếp hạng",
      href: "/leaderboard",
      icon: Trophy,
      badge: 0,
    },
    {
      label: "Phần thưởng",
      href: "/rewards",
      icon: Gift,
      badge: 0,
    },
    {
      label: "Thông báo",
      href: "/notifications",
      icon: Bell,
      badge: unreadNotificationsCount,
    },
  ];

  const reviewNav = [
    {
      label: "Việc cần làm",
      href: "/review/queue",
      icon: ClipboardList,
      badge:
        profile?.role === "ADMIN"
          ? pendingReviewCount + pendingClaimPlansCount
          : profile?.role === "REVIEWER"
            ? pendingReviewCount
            : 0,
    },
    {
      label: "Cảnh báo",
      href: "/alerts",
      icon: TriangleAlert,
      badge: slaAlerts.length,
    },
    {
      label: "Phiếu chấm của tôi",
      href: "/review/assignments",
      icon: ShieldCheck,
      badge: 0,
    },
  ];

  const isActive = (href: string) => {
    if (href === "/innovations") {
      return (
        pathname === "/innovations" ||
        (pathname.startsWith("/innovations/") &&
          pathname !== "/innovations/new")
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const handleSwitchDemo = async (key: "employee" | "reviewer" | "admin") => {
    setSwitchingKey(key);
    try {
      await signInDemoProfile(key);
      setSwitcherOpen(false);
    } finally {
      setSwitchingKey(null);
    }
  };

  const sidebarContent = (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200/80 bg-white">
      {/* NEVO Brand Header */}
      <div className="relative overflow-hidden border-b border-slate-100 px-5 py-5">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            onClick={onCloseMobile}
            className="group flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-nevo-600 to-nevo-700 font-display text-lg font-black tracking-tighter text-white shadow-nevo-glow transition-transform duration-200 group-hover:scale-105">
              N
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-black tracking-tight text-slate-900">
                  {BRAND.name}
                </span>
                <span className="rounded-md bg-nevo-600 px-1.5 py-0.5 font-display text-[10px] font-extrabold uppercase tracking-wider text-white">
                  EVO
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400">
                {BRAND.tagline}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            aria-label="Đóng menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Của tôi
        </p>
        <div className="space-y-0.5">
          {myNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={`sidebar-link ${active ? "active" : ""}`}
              >
                <Icon
                  className={`h-[18px] w-[18px] flex-shrink-0 ${
                    active ? "text-nevo-600" : "text-slate-400"
                  }`}
                />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active
                        ? "bg-nevo-600 text-white"
                        : "bg-nevo-50 text-nevo-700"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <p className="px-3 pb-2 pt-5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Xét duyệt
        </p>
        <div className="space-y-0.5">
          {reviewNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={`sidebar-link ${active ? "active" : ""}`}
              >
                <Icon
                  className={`h-[18px] w-[18px] flex-shrink-0 ${
                    active ? "text-nevo-600" : "text-slate-400"
                  }`}
                />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      item.href === "/alerts"
                        ? "bg-amber-100 text-amber-800"
                        : active
                          ? "bg-nevo-600 text-white"
                          : "bg-nevo-50 text-nevo-700"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {profile?.role === "ADMIN" && (
            <Link
              href="/admin/sla"
              onClick={onCloseMobile}
              className={`sidebar-link ${isActive("/admin/sla") ? "active" : ""}`}
            >
              <Settings
                className={`h-[18px] w-[18px] flex-shrink-0 ${
                  isActive("/admin/sla") ? "text-nevo-600" : "text-slate-400"
                }`}
              />
              <span className="flex-1 truncate">Cấu hình SLA & Admin</span>
            </Link>
          )}
        </div>
      </nav>

      {/* Bottom User Card + Quick Role Switcher */}
      <div className="border-t border-slate-100 bg-slate-50/70 p-3.5">
        {switcherOpen && (
          <div className="mb-3 rounded-xl border border-slate-200 bg-white p-2 shadow-card-hover">
            <p className="px-2 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Chuyển nhanh tài khoản demo
            </p>
            <div className="space-y-1">
              {DEMO_PROFILES.map((dp) => {
                const isCurrent =
                  profile?.email.toLowerCase() === dp.email.toLowerCase();
                return (
                  <button
                    key={dp.key}
                    type="button"
                    disabled={switchingKey !== null}
                    onClick={() => handleSwitchDemo(dp.key)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      isCurrent
                        ? "bg-nevo-50 font-semibold text-nevo-700"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{dp.displayName}</p>
                      <p className="truncate text-[10px] text-slate-400">
                        {dp.roleLabel} · {dp.employeeCode}
                      </p>
                    </div>
                    {switchingKey === dp.key && (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-nevo-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-nevo-600 to-nevo-700 font-display text-sm font-extrabold text-white shadow-sm">
            {profile?.avatarInitial || "N"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-900">
              {profile?.displayName || "Thành viên NEVO"}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="font-mono text-[11px] font-medium text-slate-400">
                {profile?.employeeCode || "NV0000"}
              </span>
              {profile && <RoleBadge role={profile.role} />}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSwitcherOpen((v) => !v)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-nevo-200 hover:text-nevo-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Đổi vai trò
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            title="Đăng xuất"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <div className="hidden h-screen flex-shrink-0 lg:sticky lg:top-0 lg:block">
        {sidebarContent}
      </div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
