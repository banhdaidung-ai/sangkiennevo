"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Loader2,
  Lock,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  ALLOWED_GOOGLE_DOMAIN,
  BOOTSTRAP_ADMIN_EMAILS,
} from "@/config/brand";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  adminCreateUserProfile,
  adminDeleteUserProfile,
  adminUpdateUserProfile,
  formatRelativeDate,
  updateUserRole,
} from "@/lib/firestoreService";
import type { UserProfile, UserRole } from "@/types/innovation";

export default function AdminAccountsPage() {
  const { profile } = useAuth();
  const {
    users,
    innovations,
    departmentOptions,
    allDepartmentNames,
    dataLoading,
  } = usePortalData();

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");
  const [deptFilter, setDeptFilter] = useState<string>("ALL");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [roleUpdatingUid, setRoleUpdatingUid] = useState<string | null>(null);

  // Modal states (create or edit)
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formCode, setFormCode] = useState("");
  const [formDept, setFormDept] = useState("");
  const [formRole, setFormRole] = useState<UserRole>("EMPLOYEE");
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete confirm modal
  const [deletingUser, setDeletingUser] = useState<UserProfile | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const isAdmin = profile?.role === "ADMIN";

  const innovationCountByAuthor = useMemo(() => {
    const byUid = new Map<string, number>();
    const byCode = new Map<string, number>();
    for (const item of innovations) {
      if (item.authorUid) {
        byUid.set(item.authorUid, (byUid.get(item.authorUid) || 0) + 1);
      }
      if (item.authorCode) {
        byCode.set(item.authorCode, (byCode.get(item.authorCode) || 0) + 1);
      }
    }
    return { byUid, byCode };
  }, [innovations]);

  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      const rankRole = (r: UserRole) =>
        r === "ADMIN" ? 0 : r === "REVIEWER" ? 1 : 2;
      if (rankRole(a.role) !== rankRole(b.role)) {
        return rankRole(a.role) - rankRole(b.role);
      }
      return a.displayName.localeCompare(b.displayName, "vi");
    });
  }, [users]);

  const stats = useMemo(() => {
    return {
      total: users.length,
      admins: users.filter((u) => u.role === "ADMIN").length,
      reviewers: users.filter((u) => u.role === "REVIEWER").length,
      employees: users.filter((u) => u.role === "EMPLOYEE").length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sortedUsers.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (deptFilter !== "ALL" && u.department !== deptFilter) return false;
      if (
        q &&
        !u.displayName.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.employeeCode.toLowerCase().includes(q) &&
        !u.department.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [sortedUsers, roleFilter, deptFilter, searchTerm]);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingUser(null);
    setFormName("");
    setFormEmail("");
    setFormCode("");
    setFormDept(departmentOptions[0] || "NEVO Công nghệ & Sản phẩm");
    setFormRole("EMPLOYEE");
    setFormError(null);
  };

  const openEditModal = (u: UserProfile) => {
    setModalMode("edit");
    setEditingUser(u);
    setFormName(u.displayName);
    setFormEmail(u.email);
    setFormCode(u.employeeCode);
    setFormDept(u.department);
    setFormRole(u.role);
    setFormError(null);
  };

  const closeFormModal = () => {
    setModalMode(null);
    setEditingUser(null);
    setFormError(null);
  };

  const handleQuickRoleChange = async (u: UserProfile, nextRole: UserRole) => {
    setRoleUpdatingUid(u.uid);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await updateUserRole(u.uid, nextRole);
      setStatusMsg(`Đã cập nhật vai trò của "${u.displayName}" thành công!`);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể cập nhật vai trò."
      );
    } finally {
      setRoleUpdatingUid(null);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSaving(true);
    setFormError(null);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      if (modalMode === "create") {
        await adminCreateUserProfile({
          displayName: formName,
          email: formEmail,
          employeeCode: formCode,
          department: formDept,
          role: formRole,
        });
        setStatusMsg(
          `Đã tạo hồ sơ nhân sự cho "${formName.trim()}" (${formEmail
            .trim()
            .toLowerCase()})!`
        );
      } else if (modalMode === "edit" && editingUser) {
        const isBootstrap = BOOTSTRAP_ADMIN_EMAILS.includes(
          editingUser.email.toLowerCase()
        );
        await adminUpdateUserProfile(editingUser.uid, {
          displayName: formName,
          employeeCode: formCode,
          department: formDept,
          role: isBootstrap ? "ADMIN" : formRole,
        });
        setStatusMsg(
          `Đã cập nhật thông tin tài khoản của "${formName.trim()}"!`
        );
      }
      closeFormModal();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Không thể lưu thông tin tài khoản."
      );
    } finally {
      setFormSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setDeleteBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await adminDeleteUserProfile(deletingUser.uid, deletingUser.email);
      setStatusMsg(`Đã xóa hồ sơ tài khoản "${deletingUser.displayName}".`);
      setDeletingUser(null);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể xóa hồ sơ tài khoản."
      );
      setDeletingUser(null);
    } finally {
      setDeleteBusy(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="card flex flex-col items-center p-10 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-nevo-50 text-nevo-600">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="font-display text-xl font-black text-slate-900">
            Khu vực dành riêng cho Ban Tổ Chức (Admin)
          </h1>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            Chỉ tài khoản mang vai trò <strong>ADMIN</strong> mới được phép quản
            lý danh bạ tài khoản toàn công ty. Vui lòng liên hệ Ban Tổ Chức (
            <strong>dungnt@yody.vn</strong>) nếu cần hỗ trợ.
          </p>
        </div>
      </div>
    );
  }

  const modalDepartmentList =
    formDept && !departmentOptions.includes(formDept)
      ? [formDept, ...departmentOptions]
      : departmentOptions;

  const isEditingBootstrap =
    editingUser !== null &&
    BOOTSTRAP_ADMIN_EMAILS.includes(editingUser.email.toLowerCase());

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
              <Users className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-black text-slate-900">
              Quản lý thông tin tài khoản
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">
            Quản trị danh bạ nhân sự, cập nhật mã nhân viên, điều chuyển phòng
            ban và phân quyền xét duyệt
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/departments" className="btn-secondary text-xs">
            <Building2 className="h-4 w-4" />
            Quản lý phòng ban
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-primary"
          >
            <UserPlus className="h-4 w-4" />
            Thêm hồ sơ nhân sự
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-600" />
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card border-l-4 border-l-nevo-600 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Tổng tài khoản
            </span>
            <Users className="h-4 w-4 text-nevo-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-black tabular-nums text-slate-900">
            {stats.total}
          </p>
        </div>

        <div className="card border-l-4 border-l-rose-500 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Ban Tổ Chức (Admin)
            </span>
            <ShieldCheck className="h-4 w-4 text-nevo-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-black tabular-nums text-nevo-700">
            {stats.admins}
          </p>
        </div>

        <div className="card border-l-4 border-l-amber-400 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Quản lý / Reviewer
            </span>
            <UserCheck className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-black tabular-nums text-amber-700">
            {stats.reviewers}
          </p>
        </div>

        <div className="card border-l-4 border-l-slate-400 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Nhân viên
            </span>
            <Users className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-black tabular-nums text-slate-900">
            {stats.employees}
          </p>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card mb-5 p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm họ tên, email hoặc mã nhân viên..."
              className="input pl-10"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="input"
            >
              <option value="ALL">Tất cả phòng ban</option>
              {allDepartmentNames.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as "ALL" | UserRole)
              }
              className="input"
            >
              <option value="ALL">Tất cả vai trò</option>
              <option value="ADMIN">Ban Tổ Chức (Admin)</option>
              <option value="REVIEWER">Quản lý / Reviewer</option>
              <option value="EMPLOYEE">Nhân viên</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden">
        {dataLoading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
            Đang tải danh sách tài khoản...
          </div>
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            icon={<Users className="h-7 w-7" />}
            title="Không tìm thấy tài khoản phù hợp"
            description="Thử thay đổi từ khóa tìm kiếm, bộ lọc phòng ban hoặc thêm hồ sơ nhân sự mới."
            ctaLabel="Thêm hồ sơ nhân sự"
            ctaAction={openCreateModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-bold text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Thành viên</th>
                  <th className="px-3 py-3.5">Mã NV</th>
                  <th className="px-4 py-3.5">Phòng ban</th>
                  <th className="px-3 py-3.5 text-center">Sáng kiến</th>
                  <th className="px-4 py-3.5">Vai trò</th>
                  <th className="px-3 py-3.5">Ngày tạo</th>
                  <th className="px-4 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => {
                  const isBootstrap = BOOTSTRAP_ADMIN_EMAILS.includes(
                    u.email.toLowerCase()
                  );
                  const isSelf = u.uid === profile?.uid;
                  const isPreProvisioned =
                    u.uid.startsWith("staff-") || u.uid.startsWith("seed-");
                  const skCount =
                    innovationCountByAuthor.byUid.get(u.uid) ||
                    innovationCountByAuthor.byCode.get(u.employeeCode) ||
                    0;

                  return (
                    <tr
                      key={u.uid}
                      className="transition-colors hover:bg-nevo-50/25"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-nevo-50 font-display text-xs font-black text-nevo-700">
                            {u.avatarInitial ||
                              u.displayName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-slate-900">
                                {u.displayName}
                              </span>
                              {isBootstrap && (
                                <span className="rounded-full bg-nevo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                  Admin gốc
                                </span>
                              )}
                              {isSelf && !isBootstrap && (
                                <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700">
                                  Bạn
                                </span>
                              )}
                              {isPreProvisioned && (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                  Danh bạ
                                </span>
                              )}
                              {u.profileCompleted === false && (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                  Chờ khai báo
                                </span>
                              )}
                            </div>
                            <p className="truncate text-xs text-slate-400">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 font-mono text-xs font-bold text-slate-700">
                        {u.employeeCode || "—"}
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {u.department || "Chưa chọn phòng ban"}
                      </td>

                      <td className="px-3 py-3.5 text-center font-bold tabular-nums text-slate-800">
                        {skCount}
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          value={u.role}
                          disabled={isBootstrap || roleUpdatingUid === u.uid}
                          title={
                            isBootstrap
                              ? "Quản trị viên chính, không thể hạ quyền"
                              : "Phân quyền vai trò"
                          }
                          onChange={(e) =>
                            handleQuickRoleChange(
                              u,
                              e.target.value as UserRole
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-nevo-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
                        >
                          <option value="EMPLOYEE">Nhân viên</option>
                          <option value="REVIEWER">Reviewer</option>
                          <option value="ADMIN">Ban Tổ Chức</option>
                        </select>
                      </td>

                      <td className="px-3 py-3.5 text-xs text-slate-400">
                        {formatRelativeDate(u.createdAt)}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-nevo-200 hover:text-nevo-700"
                            title="Chỉnh sửa hồ sơ"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Sửa
                          </button>

                          <button
                            type="button"
                            disabled={isBootstrap || isSelf}
                            onClick={() => setDeletingUser(u)}
                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:pointer-events-none disabled:opacity-35"
                            title={
                              isBootstrap || isSelf
                                ? "Không thể xóa tài khoản này"
                                : "Xóa hồ sơ tài khoản"
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Account Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="font-display text-lg font-black text-slate-900">
                {modalMode === "create"
                  ? "Thêm hồ sơ nhân sự mới"
                  : "Chỉnh sửa thông tin tài khoản"}
              </h2>
              <button
                type="button"
                onClick={closeFormModal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 p-6">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="label">
                  Email công ty (@{ALLOWED_GOOGLE_DOMAIN}) *
                </label>
                <input
                  type="email"
                  required
                  disabled={modalMode === "edit"}
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder={`ten.nv@${ALLOWED_GOOGLE_DOMAIN}`}
                  className={`input ${
                    modalMode === "edit" ? "bg-slate-50 text-slate-500" : ""
                  }`}
                />
                {modalMode === "create" && (
                  <p className="mt-1 text-[11px] text-slate-400">
                    Khi nhân sự đăng nhập Google bằng email này lần đầu, hệ
                    thống sẽ tự kế thừa Họ tên, Mã NV và Phòng ban đã khai báo.
                  </p>
                )}
              </div>

              <div>
                <label className="label">Họ và tên *</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="input"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Mã nhân viên *</label>
                  <input
                    type="text"
                    required
                    maxLength={32}
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="VD: YD0085"
                    className="input font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="label">Vai trò *</label>
                  <select
                    value={isEditingBootstrap ? "ADMIN" : formRole}
                    disabled={isEditingBootstrap}
                    onChange={(e) => setFormRole(e.target.value as UserRole)}
                    className="input disabled:bg-slate-50 disabled:text-slate-500"
                  >
                    <option value="EMPLOYEE">Nhân viên</option>
                    <option value="REVIEWER">Quản lý / Reviewer</option>
                    <option value="ADMIN">Ban Tổ Chức (Admin)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Phòng ban / Đơn vị *</label>
                <select
                  value={formDept}
                  onChange={(e) => setFormDept(e.target.value)}
                  className="input"
                >
                  {modalDepartmentList.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeFormModal}
                  disabled={formSaving}
                  className="btn-secondary"
                >
                  Hủy
                </button>
                <button type="submit" disabled={formSaving} className="btn-primary">
                  {formSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Đang lưu...
                    </>
                  ) : modalMode === "create" ? (
                    "Tạo hồ sơ"
                  ) : (
                    "Lưu thay đổi"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deletingUser && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h2 className="font-display text-lg font-black text-slate-900">
              Xóa hồ sơ tài khoản?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Bạn sắp xóa hồ sơ của{" "}
              <strong>{deletingUser.displayName}</strong> ({deletingUser.email} ·{" "}
              {deletingUser.employeeCode}) khỏi danh bạ. Các sáng kiến lịch sử
              đã nộp của thành viên này vẫn được giữ nguyên.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleteBusy}
                onClick={() => setDeletingUser(null)}
                className="btn-secondary"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={deleteBusy}
                onClick={handleConfirmDelete}
                className="btn-primary bg-rose-600 hover:bg-rose-700"
              >
                {deleteBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
