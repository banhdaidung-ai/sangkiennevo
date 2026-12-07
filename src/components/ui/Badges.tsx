import React from "react";
import { Sparkles } from "lucide-react";
import {
  IMPACT_AREA_META,
  INNOVATION_STATUS_META,
  LEVEL_META,
  type ImpactArea,
  type InnovationLevel,
  type InnovationStatus,
  type UserRole,
} from "@/types/innovation";

export function LevelBadge({ level }: { level: InnovationLevel }) {
  const meta = LEVEL_META[level];
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide ${meta.badgeClass}`}
    >
      {level}
    </span>
  );
}

export function StatusBadge({ status }: { status: InnovationStatus }) {
  const meta = INNOVATION_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.shortLabel}
    </span>
  );
}

export function ImpactBadge({ impactArea }: { impactArea: ImpactArea }) {
  const meta = IMPACT_AREA_META[impactArea];
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
      <span>{meta.emoji}</span>
      <span>{meta.label}</span>
    </span>
  );
}

export function AiBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700">
      <Sparkles className="h-3 w-3" />
      AI
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const styles: Record<UserRole, { label: string; cls: string }> = {
    EMPLOYEE: {
      label: "Nhân viên",
      cls: "bg-slate-100 text-slate-700 border-slate-200",
    },
    REVIEWER: {
      label: "Quản lý / Reviewer",
      cls: "bg-amber-50 text-amber-700 border-amber-200",
    },
    ADMIN: {
      label: "Ban Tổ Chức",
      cls: "bg-nevo-50 text-nevo-700 border-nevo-200",
    },
  };
  const s = styles[role];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${s.cls}`}
    >
      {s.label}
    </span>
  );
}
