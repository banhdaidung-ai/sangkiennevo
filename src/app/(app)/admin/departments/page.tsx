"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  CirclePlus,
  Database,
  Lightbulb,
  Loader2,
  Lock,
  PauseCircle,
  Pencil,
  PlayCircle,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePortalData } from "@/contexts/PortalDataContext";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  createDepartment,
  deleteDepartment,
  seedDefaultDepartments,
  updateDepartment,
} from "@/lib/firestoreService";
import type { DepartmentRecord } from "@/types/innovation";

export default function AdminDepartmentsPage() {
  const { profile } = useAuth();
  const { departments, users, innovations, dataLoading } = usePortalData();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">(
    "ALL"
  );
  const [seedingDepts, setSeedingDepts] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Create / Edit modal state
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingDept, setEditingDept] = useState<DepartmentRecord | null>(null);
  const [formCode, setFormCode] = useState("");
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formManagerName, setFormManagerName] = useState("");
  const [formManagerEmail, setFormManagerEmail] = useState("");
  const [formOrder, setFormOrder] = useState<number>(1);
  const [formActive, setFormActive] = useState(true);
  const [syncUsersOnRename, setSyncUsersOnRename] = useState(true);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete modal state
  const [deletingDept, setDeletingDept] = useState<DepartmentRecord | null>(
    null
  );
  const [deleteBusy, setDeleteBusy] = useState(false);

  const isAdmin = profile?.role === "ADMIN";

  const countsByDeptName = useMemo(() => {
    const memberMap = new Map<string, number>();
    const innovationMap = new Map<string, number>();

    for (const u of users) {
      if (u.department) {
        memberMap.set(u.department, (memberMap.get(u.department) || 0) + 1);
      }
    }
    for (const i of innovations) {
      if (i.department) {
        innovationMap.set(
          i.department,
          (innovationMap.get(i.department) || 0) + 1
        );
      }
    }
    return { memberMap, innovationMap };
  }, [users, innovations]);

  const stats = useMemo(() => {
    const active = departments.filter((d) => d.isActive).length;
    const inactive = departments.length - active;
    return {
      total: departments.length,
      active,
      inactive,
      assignedUsers: users.length,
    };
  }, [departments, users.length]);

  const filteredDepartments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return departments.filter((d) => {
      if (statusFilter === "ACTIVE" && !d.isActive) return false;
      if (statusFilter === "INACTIVE" && d.isActive) return false;
      if (
        q &&
        !d.name.toLowerCase().includes(q) &&
        !d.code.toLowerCase().includes(q) &&
        !d.managerName.toLowerCase().includes(q) &&
        !d.managerEmail.toLowerCase().includes(q) &&
        !d.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [departments, statusFilter, searchTerm]);

  const reviewerCandidates = useMemo(() => {
    return [...users].sort((a, b) => {
      const rank = (r: string) => (r === "REVIEWER" ? 0 : r === "ADMIN" ? 1 : 2);
      if (rank(a.role) !== rank(b.role)) return rank(a.role) - rank(b.role);
      return a.displayName.localeCompare(b.displayName, "vi");
    });
  }, [users]);

  const handleSeedDefaults = async () => {
    setSeedingDepts(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const count = await seedDefaultDepartments();
      setStatusMsg(
        `Đã khởi tạo thành công ${count} phòng ban chuẩn NEVO lên Cloud Firestore!`
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Không thể khởi tạo danh mục phòng ban."
      );
    } finally {
      setSeedingDepts(false);
    }
  };

  const openCreateModal = () => {
    setModalMode("create");
    setEditingDept(null);
    setFormCode("");
    setFormName("");
    setFormDesc("");
    setFormManagerName("");
    setFormManagerEmail("");
    setFormOrder(departments.length + 1);
    setFormActive(true);
    setSyncUsersOnRename(true);
    setFormError(null);
  };

  const openEditModal = (dept: DepartmentRecord) => {
    setModalMode("edit");
    setEditingDept(dept);
    setFormCode(dept.code);
    setFormName(dept.name);
    setFormDesc(dept.description);
    setFormManagerName(dept.managerName);
    setFormManagerEmail(dept.managerEmail);
    setFormOrder(dept.order);
    setFormActive(dept.isActive);
    setSyncUsersOnRename(true);
    setFormError(null);
  };

  const closeFormModal = () => {
    setModalMode(null);
    setEditingDept(null);
    setFormError(null);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSaving(true);
    setFormError(null);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      if (modalMode === "create") {
        await createDepartment({
          code: formCode,
          name: formName,
          description: formDesc,
          managerName: formManagerName,
          managerEmail: formManagerEmail,
          isActive: formActive,
          order: formOrder,
        });
        setStatusMsg(`Đã thêm phòng ban "${formName.trim()}" thành công!`);
      } else if (modalMode === "edit" && editingDept) {
        const synced = await updateDepartment(
          editingDept.id,
          {
            code: formCode,
            name: formName,
            description: formDesc,
            managerName: formManagerName,
            managerEmail: formManagerEmail,
            isActive: formActive,
            order: formOrder,
          },
          {
            previousName: editingDept.name,
            syncUsers: syncUsersOnRename,
          }
        );
        setStatusMsg(
          synced > 0
            ? `Đã cập nhật phòng ban "${formName.trim()}" và đồng bộ sang ${synced} hồ sơ nhân sự!`
            : `Đã cập nhật thông tin phòng ban "${formName.trim()}"!`
        );
      }
      closeFormModal();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Không thể lưu thông tin phòng ban."
      );
    } finally {
      setFormSaving(false);
    }
  };

  const handleToggleActive = async (dept: DepartmentRecord) => {
    setTogglingId(dept.id);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await updateDepartment(dept.id, {
        code: dept.code,
        name: dept.name,
        description: dept.description,
        managerName: dept.managerName,
        managerEmail: dept.managerEmail,
        isActive: !dept.isActive,
        order: dept.order,
      });
      setStatusMsg(
        !dept.isActive
          ? `Đã kích hoạt lại phòng ban "${dept.name}".`
          : `Đã tạm ngưng chọn mới đối với phòng ban "${dept.name}".`
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể đổi trạng thái phòng ban."
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingDept) return;
    setDeleteBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await deleteDepartment(deletingDept.id);
      setStatusMsg(`Đã xóa phòng ban "${deletingDept.name}" khỏi danh mục.`);
      setDeletingDept(null);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể xóa phòng ban."
      );
      setDeletingDept(null);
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
            lý danh mục phòng ban. Vui lòng liên hệ Ban Tổ Chức (
            <strong>dungnt@yody.vn</strong>) nếu cần hỗ trợ.
          </p>
        </div>
      </div>
    );
  }

  const editingMemberCount = editingDept
    ? countsByDeptName.memberMap.get(editingDept.name) || 0
    : 0;
  const deletingMemberCount = deletingDept
    ? countsByDeptName.memberMap.get(deletingDept.name) || 0
    : 0;
  const deletingInnovationCount = deletingDept
    ? countsByDeptName.innovationMap.get(deletingDept.name) || 0
    : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nevo-50 text-nevo-600">
              <Building2 className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-black text-slate-900">
              Quản lý phòng ban
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">
            Thiết lập danh mục phòng ban, gán Trưởng bộ phận / Reviewer Vòng 1
            và theo dõi quy mô sáng kiến từng đơn vị
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/accounts" className="btn-secondary text-xs">
            <Users className="h-4 w-4" />
            Quản lý tài khoản
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-primary"
          >
            <CirclePlus className="h-4 w-4" />
            Thêm phòng ban
          </button>
        </div>
      </div>

      {/* Onboarding Seed Banner when Firestore collection is empty */}
      {!dataLoading && departments.length === 0 && (
        <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-nevo-200 bg-nevo-50/70 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-nevo-600 text-white shadow-sm">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                Danh mục phòng ban chưa lưu trên Cloud Firestore
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Hệ thống đang hiển thị tạm 9 phòng ban mặc định. Bấm khởi tạo để
                lưu chính thức lên Firestore và tự do thêm, sửa, đổi tên, phân
                công Reviewer đầu mối cho từng phòng ban.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={seedingDepts}
            onClick={handleSeedDefaults}
            className="btn-primary whitespace-nowrap"
          >
            {seedingDepts ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang khởi tạo...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Khởi tạo 9 phòng ban chuẩn
              </>
            )}
          </button>
        </div>
      )}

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
          <span className="text-xs font-semibold text-slate-500">
            Tổng phòng ban
          </span>
          <p className="mt-2 font-display text-2xl font-black tabular-nums text-slate-900">
            {stats.total}
          </p>
        </div>

        <div className="card border-l-4 border-l-emerald-500 p-4">
          <span className="text-xs font-semibold text-slate-500">
            Đang hoạt động
          </span>
          <p className="mt-2 font-display text-2xl font-black tabular-nums text-emerald-600">
            {stats.active}
          </p>
        </div>

        <div className="card border-l-4 border-l-slate-400 p-4">
          <span className="text-xs font-semibold text-slate-500">
            Tạm ngưng
          </span>
          <p className="mt-2 font-display text-2xl font-black tabular-nums text-slate-600">
            {stats.inactive}
          </p>
        </div>

        <div className="card border-l-4 border-l-amber-400 p-4">
          <span className="text-xs font-semibold text-slate-500">
            Nhân sự toàn hệ thống
          </span>
          <p className="mt-2 font-display text-2xl font-black tabular-nums text-slate-900">
            {stats.assignedUsers}
          </p>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="card mb-5 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo mã, tên phòng ban hoặc trưởng bộ phận..."
              className="input pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "ALL", label: "Tất cả" },
                { key: "ACTIVE", label: "Đang hoạt động" },
                { key: "INACTIVE", label: "Tạm ngưng" },
              ] as const
            ).map((pill) => (
              <button
                key={pill.key}
                type="button"
                onClick={() => setStatusFilter(pill.key)}
                className={`pill-filter ${
                  statusFilter === pill.key ? "active" : ""
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Departments Table */}
      <div className="card overflow-hidden">
        {dataLoading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-nevo-600" />
            Đang tải danh mục phòng ban...
          </div>
        ) : filteredDepartments.length === 0 ? (
          <EmptyState
            icon={<Building2 className="h-7 w-7" />}
            title={
              departments.length === 0
                ? "Chưa có phòng ban nào trên Cloud Firestore"
                : "Không tìm thấy phòng ban phù hợp"
            }
            description={
              departments.length === 0
                ? "Bấm 'Khởi tạo 9 phòng ban chuẩn' ở trên hoặc tạo phòng ban mới ngay."
                : "Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."
            }
            ctaLabel="Thêm phòng ban mới"
            ctaAction={openCreateModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-bold text-slate-500">
                <tr>
                  <th className="w-12 px-4 py-3.5 text-center">TT</th>
                  <th className="px-3 py-3.5">Mã</th>
                  <th className="px-4 py-3.5">Tên phòng ban & Mô tả</th>
                  <th className="px-4 py-3.5">Đầu mối / Reviewer Vòng 1</th>
                  <th className="px-3 py-3.5 text-center">Nhân sự</th>
                  <th className="px-3 py-3.5 text-center">Sáng kiến</th>
                  <th className="px-3 py-3.5 text-center">Trạng thái</th>
                  <th className="px-4 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDepartments.map((dept) => {
                  const memberCount =
                    countsByDeptName.memberMap.get(dept.name) || 0;
                  const innovationCount =
                    countsByDeptName.innovationMap.get(dept.name) || 0;

                  return (
                    <tr
                      key={dept.id}
                      className="transition-colors hover:bg-nevo-50/25"
                    >
                      <td className="px-4 py-3.5 text-center font-mono text-xs text-slate-400">
                        {dept.order}
                      </td>

                      <td className="px-3 py-3.5">
                        <span className="rounded-md bg-nevo-50 px-2 py-1 font-mono text-xs font-extrabold text-nevo-700">
                          {dept.code}
                        </span>
                      </td>

                      <td className="max-w-xs px-4 py-3.5">
                        <p className="font-bold text-slate-900">{dept.name}</p>
                        {dept.description && (
                          <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">
                            {dept.description}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-xs">
                        {dept.managerName || dept.managerEmail ? (
                          <div>
                            <p className="font-semibold text-slate-800">
                              {dept.managerName || "—"}
                            </p>
                            {dept.managerEmail && (
                              <p className="text-[11px] text-slate-400">
                                {dept.managerEmail}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="italic text-slate-400">
                            Chưa gán đầu mối
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3.5 text-center">
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold tabular-nums text-slate-700">
                          <Users className="h-3 w-3 text-slate-500" />
                          {memberCount}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 text-center">
                        <span className="inline-flex items-center gap-1 rounded-full bg-nevo-50 px-2.5 py-0.5 text-xs font-bold tabular-nums text-nevo-700">
                          <Lightbulb className="h-3 w-3" />
                          {innovationCount}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            dept.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              dept.isActive ? "bg-emerald-500" : "bg-slate-400"
                            }`}
                          />
                          {dept.isActive ? "Hoạt động" : "Tạm ngưng"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(dept)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-nevo-200 hover:text-nevo-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Sửa
                          </button>

                          <button
                            type="button"
                            disabled={togglingId === dept.id}
                            onClick={() => handleToggleActive(dept)}
                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                            title={
                              dept.isActive
                                ? "Tạm ngưng phòng ban"
                                : "Kích hoạt lại phòng ban"
                            }
                          >
                            {togglingId === dept.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : dept.isActive ? (
                              <PauseCircle className="h-3.5 w-3.5" />
                            ) : (
                              <PlayCircle className="h-3.5 w-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingDept(dept)}
                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            title="Xóa phòng ban"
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

      {/* Create / Edit Department Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="font-display text-lg font-black text-slate-900">
                {modalMode === "create"
                  ? "Thêm phòng ban mới"
                  : "Chỉnh sửa phòng ban"}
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

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="label">Mã phòng ban *</label>
                  <input
                    type="text"
                    required
                    maxLength={32}
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="VD: TECH"
                    className="input font-mono uppercase"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="label">Tên phòng ban / Đơn vị *</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="VD: NEVO Công nghệ & Sản phẩm"
                    className="input"
                  />
                </div>
              </div>

              {modalMode === "edit" &&
                editingDept &&
                formName.trim() &&
                formName.trim() !== editingDept.name &&
                editingMemberCount > 0 && (
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
                    <input
                      type="checkbox"
                      checked={syncUsersOnRename}
                      onChange={(e) => setSyncUsersOnRename(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded accent-nevo-600"
                    />
                    <span>
                      Đồng bộ đổi tên phòng ban mới cho{" "}
                      <strong>{editingMemberCount} tài khoản nhân sự</strong>{" "}
                      đang thuộc &ldquo;{editingDept.name}&rdquo;.
                    </span>
                  </label>
                )}

              <div>
                <label className="label">Mô tả chức năng</label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Mô tả ngắn phạm vi chuyên môn hoặc khu vực phụ trách..."
                  className="input resize-y"
                />
              </div>

              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    Trưởng bộ phận / Reviewer Vòng 1 (tùy chọn)
                  </span>
                  {reviewerCandidates.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => {
                        const chosen = reviewerCandidates.find(
                          (u) => u.uid === e.target.value
                        );
                        if (chosen) {
                          setFormManagerName(chosen.displayName);
                          setFormManagerEmail(chosen.email);
                        }
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600"
                    >
                      <option value="">Chọn nhanh từ danh bạ...</option>
                      {reviewerCandidates.map((u) => (
                        <option key={u.uid} value={u.uid}>
                          {u.displayName} ({u.role})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <input
                      type="text"
                      maxLength={120}
                      value={formManagerName}
                      onChange={(e) => setFormManagerName(e.target.value)}
                      placeholder="Họ tên người phụ trách"
                      className="input bg-white text-xs"
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      maxLength={254}
                      value={formManagerEmail}
                      onChange={(e) => setFormManagerEmail(e.target.value)}
                      placeholder="email@yody.vn"
                      className="input bg-white text-xs"
                    />
                  </div>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Nếu email này có vai trò Reviewer/Admin, sáng kiến mới của
                  phòng ban sẽ ưu tiên phân công Vòng 1 cho người này.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-center">
                <div>
                  <label className="label">Thứ tự hiển thị</label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={formOrder}
                    onChange={(e) => setFormOrder(Number(e.target.value))}
                    className="input font-mono"
                  />
                </div>

                <label className="mt-5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={formActive}
                    onChange={(e) => setFormActive(e.target.checked)}
                    className="h-4 w-4 rounded accent-nevo-600"
                  />
                  Cho phép chọn (Đang hoạt động)
                </label>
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
                    "Tạo phòng ban"
                  ) : (
                    "Lưu thay đổi"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Safe Delete Confirm Modal */}
      {deletingDept && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h2 className="font-display text-lg font-black text-slate-900">
              Xóa phòng ban &ldquo;{deletingDept.name}&rdquo;?
            </h2>

            {deletingMemberCount > 0 || deletingInnovationCount > 0 ? (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                Phòng ban này đang gắn với{" "}
                <strong>{deletingMemberCount} nhân sự</strong> và{" "}
                <strong>{deletingInnovationCount} sáng kiến</strong>. Bạn nên
                chọn <strong>Tạm ngưng</strong> để ẩn khỏi danh sách chọn mới mà
                vẫn giữ trọn vẹn lịch sử báo cáo.
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Phòng ban này hiện chưa có nhân sự hay sáng kiến nào gắn kèm.
                Bạn có chắc chắn muốn xóa khỏi danh mục?
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={deleteBusy}
                onClick={() => setDeletingDept(null)}
                className="btn-secondary"
              >
                Hủy
              </button>

              {deletingDept.isActive &&
                (deletingMemberCount > 0 || deletingInnovationCount > 0) && (
                  <button
                    type="button"
                    disabled={deleteBusy}
                    onClick={async () => {
                      const target = deletingDept;
                      setDeletingDept(null);
                      await handleToggleActive(target);
                    }}
                    className="btn-secondary border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                  >
                    <PauseCircle className="h-4 w-4" />
                    Chuyển sang Tạm ngưng
                  </button>
                )}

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
                Vẫn xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
