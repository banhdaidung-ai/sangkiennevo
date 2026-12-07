"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Info,
  Loader2,
  Save,
  Send,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { createInnovation, innovationHref } from "@/lib/firestoreService";
import {
  IMPACT_AREA_META,
  LEVEL_META,
  TEST_STATUS_META,
  type ImpactArea,
  type InnovationLevel,
  type TestStatus,
} from "@/types/innovation";

export default function NewInnovationPage() {
  const router = useRouter();
  const { profile } = useAuth();

  const [level, setLevel] = useState<InnovationLevel>("L1");
  const [impactArea, setImpactArea] = useState<ImpactArea>("PRODUCTIVITY");
  const [testStatus, setTestStatus] = useState<TestStatus>("NOT_TESTED");
  const [usesAi, setUsesAi] = useState(false);

  const [title, setTitle] = useState("");
  const [currentProblem, setCurrentProblem] = useState("");
  const [proposedSolution, setProposedSolution] = useState("");
  const [expectedOutcome, setExpectedOutcome] = useState("");
  const [resourcesNeeded, setResourcesNeeded] = useState("");

  const [memberInput, setMemberInput] = useState("");
  const [teamMembers, setTeamMembers] = useState<string[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [submittingMode, setSubmittingMode] = useState<
    "draft" | "submit" | null
  >(null);

  const handleAddMember = () => {
    const clean = memberInput.trim().toUpperCase();
    if (!clean) return;
    if (!teamMembers.includes(clean)) {
      setTeamMembers((prev) => [...prev, clean]);
    }
    setMemberInput("");
  };

  const handleRemoveMember = (code: string) => {
    setTeamMembers((prev) => prev.filter((c) => c !== code));
  };

  const handleSave = async (submitImmediately: boolean) => {
    if (!profile) return;
    setError(null);

    if (!title.trim()) {
      setError("Vui lòng nhập Tiêu đề sáng kiến.");
      return;
    }
    if (submitImmediately) {
      if (!currentProblem.trim() || !proposedSolution.trim() || !expectedOutcome.trim()) {
        setError(
          "Vui lòng điền đầy đủ Vấn đề hiện tại, Giải pháp đề xuất và Hiệu quả dự kiến trước khi nộp chính thức."
        );
        return;
      }
    }

    setSubmittingMode(submitImmediately ? "submit" : "draft");
    try {
      const id = await createInnovation(
        {
          title,
          level,
          impactArea,
          testStatus,
          usesAi,
          currentProblem: currentProblem || "Đang cập nhật mô tả vấn đề...",
          proposedSolution: proposedSolution || "Đang cập nhật giải pháp...",
          expectedOutcome: expectedOutcome || "Đang cập nhật hiệu quả dự kiến...",
          resourcesNeeded,
          teamMembers,
          submitImmediately,
        },
        profile
      );
      router.push(innovationHref(id));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể lưu sáng kiến. Vui lòng thử lại."
      );
    } finally {
      setSubmittingMode(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 pb-28 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-900">
          Gửi sáng kiến mới
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Chia sẻ ý tưởng cải tiến của bạn với NEVO — điền lần lượt từ trên xuống
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Step 1: Phân loại sáng kiến */}
        <section className="card p-6">
          <div className="mb-5 flex items-center gap-3.5">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-nevo-600 font-display text-sm font-black text-white shadow-sm">
              1
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Phân loại sáng kiến
              </h2>
              <p className="text-xs text-slate-500">
                Chọn cấp độ và lĩnh vực tác động
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Level Cards */}
            <div>
              <label className="label">Cấp độ sáng kiến *</label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(["L1", "L2", "L3"] as InnovationLevel[]).map((lvl) => {
                  const meta = LEVEL_META[lvl];
                  const selected = level === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`rounded-xl border p-3.5 text-left transition-all ${
                        selected
                          ? meta.selectedCardClass
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <p className="font-display text-sm font-bold text-slate-900">
                        {meta.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {meta.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Impact Areas */}
            <div>
              <label className="label">Lĩnh vực tác động *</label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(
                  ["COST_SAVING", "PRODUCTIVITY", "CX", "OTHER"] as ImpactArea[]
                ).map((area) => {
                  const meta = IMPACT_AREA_META[area];
                  const selected = impactArea === area;
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setImpactArea(area)}
                      className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all ${
                        selected
                          ? "border-nevo-600 bg-nevo-50 text-nevo-800 ring-2 ring-nevo-600/15"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span className="text-base">{meta.emoji}</span>
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Test Status */}
            <div>
              <label className="label">Trạng thái thử nghiệm</label>
              <select
                value={testStatus}
                onChange={(e) => setTestStatus(e.target.value as TestStatus)}
                className="input"
              >
                {(Object.keys(TEST_STATUS_META) as TestStatus[]).map((key) => (
                  <option key={key} value={key}>
                    {TEST_STATUS_META[key]}
                  </option>
                ))}
              </select>
            </div>

            {/* Uses AI Toggle Card */}
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
                usesAi
                  ? "border-violet-400 bg-violet-50/70 ring-2 ring-violet-400/15"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <input
                type="checkbox"
                checked={usesAi}
                onChange={(e) => setUsesAi(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 accent-nevo-600"
              />
              <div>
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Sparkles className="h-4 w-4 text-violet-600" />
                  Sáng kiến có ứng dụng AI
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Đánh dấu nếu giải pháp sử dụng trí tuệ nhân tạo — sẽ được xét
                  vinh danh theo nhóm riêng
                </p>
              </div>
            </label>
          </div>
        </section>

        {/* Step 2: Nội dung sáng kiến */}
        <section className="card p-6">
          <div className="mb-5 flex items-center gap-3.5">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-nevo-600 font-display text-sm font-black text-white shadow-sm">
              2
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Nội dung sáng kiến
              </h2>
              <p className="text-xs text-slate-500">
                Mô tả rõ vấn đề thực tế và giải pháp đề xuất của bạn
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label">Tiêu đề sáng kiến *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Tóm tắt ngắn gọn ý tưởng của bạn"
                className="input"
              />
            </div>

            <div>
              <label className="label">Vấn đề hiện tại *</label>
              <textarea
                rows={4}
                value={currentProblem}
                onChange={(e) => setCurrentProblem(e.target.value)}
                placeholder="Mô tả vấn đề, bất cập, điểm đau bạn nhận ra trong công việc hoặc vận hành..."
                className="input min-h-28 resize-y"
              />
            </div>

            <div>
              <label className="label">Giải pháp đề xuất *</label>
              <textarea
                rows={4}
                value={proposedSolution}
                onChange={(e) => setProposedSolution(e.target.value)}
                placeholder="Mô tả chi tiết cách thức giải quyết, quy trình mới hoặc công cụ áp dụng..."
                className="input min-h-28 resize-y"
              />
            </div>
          </div>
        </section>

        {/* Step 3: Hiệu quả & nguồn lực */}
        <section className="card p-6">
          <div className="mb-5 flex items-center gap-3.5">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-nevo-600 font-display text-sm font-black text-white shadow-sm">
              3
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Hiệu quả & nguồn lực
              </h2>
              <p className="text-xs text-slate-500">
                Lợi ích mang lại và những gì cần chuẩn bị để triển khai
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label">Hiệu quả dự kiến *</label>
              <textarea
                rows={3}
                value={expectedOutcome}
                onChange={(e) => setExpectedOutcome(e.target.value)}
                placeholder="Ước lượng thời gian/chi phí tiết kiệm, doanh thu tăng thêm hoặc cải thiện trải nghiệm khách hàng..."
                className="input min-h-24 resize-y"
              />
            </div>

            <div>
              <label className="label">Nguồn lực cần thiết</label>
              <textarea
                rows={3}
                value={resourcesNeeded}
                onChange={(e) => setResourcesNeeded(e.target.value)}
                placeholder="Ngân sách, nhân sự phối hợp, hệ thống kỹ thuật hoặc thiết bị cần hỗ trợ (nếu có)..."
                className="input min-h-20 resize-y"
              />
            </div>
          </div>
        </section>

        {/* Step 4: Thành viên đội nhóm */}
        <section className="card p-6">
          <div className="mb-5 flex items-center gap-3.5">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-nevo-600 font-display text-sm font-black text-white shadow-sm">
              4
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Thành viên đội nhóm
              </h2>
              <p className="text-xs text-slate-500">
                Thêm đồng tác giả cùng thực hiện sáng kiến (nếu có)
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={memberInput}
              onChange={(e) => setMemberInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddMember();
                }
              }}
              placeholder="Nhập mã nhân viên (VD: NV01234)"
              className="input font-mono uppercase"
            />
            <button
              type="button"
              disabled={!memberInput.trim()}
              onClick={handleAddMember}
              className="btn-secondary whitespace-nowrap"
            >
              <UserPlus className="h-4 w-4" />
              Thêm
            </button>
          </div>

          {teamMembers.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {teamMembers.map((code) => (
                <span
                  key={code}
                  className="inline-flex items-center gap-1.5 rounded-full border border-nevo-200 bg-nevo-50 px-3 py-1 font-mono text-xs font-bold text-nevo-700"
                >
                  {code}
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(code)}
                    className="rounded-full p-0.5 hover:bg-nevo-100"
                    aria-label={`Xóa ${code}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Notice Banner */}
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
          <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
          <p>
            Sau khi nộp chính thức, hệ thống sẽ tự động phân công reviewer phù
            hợp cho <strong>Vòng 1 — Cấp phòng ban</strong>. Bạn sẽ nhận thông
            báo ngay khi có kết quả chấm điểm hoặc cập nhật trạng thái.
          </p>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-4 z-20 mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-5 py-3.5 shadow-card-hover backdrop-blur-md sm:flex-row">
        <p className="text-xs font-medium text-slate-500">
          Kiểm tra kỹ nội dung trước khi nộp chính thức
        </p>
        <div className="flex w-full items-center gap-2.5 sm:w-auto">
          <button
            type="button"
            disabled={submittingMode !== null}
            onClick={() => handleSave(false)}
            className="btn-secondary flex-1 sm:flex-initial"
          >
            {submittingMode === "draft" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Lưu nháp
          </button>
          <button
            type="button"
            disabled={submittingMode !== null}
            onClick={() => handleSave(true)}
            className="btn-primary flex-1 sm:flex-initial"
          >
            {submittingMode === "submit" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Nộp chính thức
          </button>
        </div>
      </div>
    </div>
  );
}
