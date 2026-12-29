"use client";

import React, { useState } from "react";
import { Loader2, X } from "lucide-react";
import { NEVO_DEPARTMENTS } from "@/config/brand";
import { updateOwnProfile } from "@/lib/firestoreService";
import type { UserProfile } from "@/types/innovation";

interface ProfileModalProps {
  profile: UserProfile;
  onClose: () => void;
}

export function ProfileModal({ profile, onClose }: ProfileModalProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [employeeCode, setEmployeeCode] = useState(profile.employeeCode);
  const [department, setDepartment] = useState(profile.department);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const departmentOptions: string[] = NEVO_DEPARTMENTS.includes(
    department as (typeof NEVO_DEPARTMENTS)[number]
  )
    ? [...NEVO_DEPARTMENTS]
    : [department, ...NEVO_DEPARTMENTS];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await updateOwnProfile(profile.uid, {
        displayName,
        employeeCode,
        department,
      });
      onClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Không thể cập nhật hồ sơ."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="font-display text-lg font-black text-slate-900">
            Hồ sơ của tôi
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

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="label">Email (Google)</label>
            <input
              type="text"
              value={profile.email}
              disabled
              className="input bg-slate-50 text-slate-500"
            />
          </div>

          <div>
            <label className="label">Họ và tên *</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="input"
            />
          </div>

          <div>
            <label className="label">Mã nhân viên *</label>
            <input
              type="text"
              required
              value={employeeCode}
              onChange={(e) => setEmployeeCode(e.target.value)}
              placeholder="VD: YD0085"
              className="input font-mono uppercase"
            />
          </div>

          <div>
            <label className="label">Phòng ban *</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="input"
            >
              {departmentOptions.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="btn-secondary"
            >
              Hủy
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang lưu...
                </>
              ) : (
                "Lưu hồ sơ"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
