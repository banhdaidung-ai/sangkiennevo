"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { isUserProfileComplete, useAuth } from "@/contexts/AuthContext";
import { PortalDataProvider } from "@/contexts/PortalDataContext";
import { OnboardingProfileModal } from "@/components/layout/OnboardingProfileModal";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopHeader } from "@/components/layout/TopHeader";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { firebaseUser, profile, loading } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !firebaseUser) {
      router.replace("/login");
    }
  }, [loading, firebaseUser, router]);

  if (loading || !firebaseUser || !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC]">
        <Image
          src="/nevo-logo.png"
          alt="NEVO"
          width={240}
          height={91}
          priority
          className="h-11 w-auto object-contain"
        />
        <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-nevo-600" />
          Đang kết nối cổng NEVO...
        </div>
      </div>
    );
  }

  const requiresOnboarding = !isUserProfileComplete(profile);

  return (
    <PortalDataProvider>
      {requiresOnboarding && <OnboardingProfileModal profile={profile} />}

      <div
        aria-hidden={requiresOnboarding}
        className={`flex min-h-screen bg-[#F8FAFC] ${
          requiresOnboarding
            ? "pointer-events-none select-none blur-[2px]"
            : ""
        }`}
      >
        <Sidebar
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopHeader onOpenMobile={() => setMobileOpen(true)} />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-slate-200/80 bg-white px-4 py-4 text-center text-xs text-slate-500 sm:px-6">
            © 2026 NEVO — Sáng kiến hiệu suất cao · Website được phát triển bởi{" "}
            <span className="font-bold text-nevo-600">BÀNH ĐẠI DŨNG</span>
          </footer>
        </div>
      </div>
    </PortalDataProvider>
  );
}
