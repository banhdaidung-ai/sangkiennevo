export type UserRole = "EMPLOYEE" | "REVIEWER" | "ADMIN";

export type InnovationLevel = "L1" | "L2" | "L3";

export type ImpactArea = "COST_SAVING" | "PRODUCTIVITY" | "CX" | "OTHER";

export type TestStatus =
  | "NOT_TESTED"
  | "TESTED_SMALL"
  | "TESTED_WITH_RESULTS";

export type InnovationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "ROUND_1"
  | "ROUND_2"
  | "GOOD_JOB"
  | "IN_PROGRESS"
  | "KNOWLEDGE_BASE"
  | "APPROVED"
  | "REJECTED"
  | "COMPLETED";

export type ReviewRound = "ROUND_1" | "ROUND_2" | "DEFENSE";

export type AssignmentStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export type ReviewDecision =
  | "ADVANCE"
  | "GOOD_JOB"
  | "KNOWLEDGE_BASE"
  | "APPROVE"
  | "REJECT";

export interface UserProfile {
  uid: string;
  employeeCode: string;
  displayName: string;
  email: string;
  department: string;
  role: UserRole;
  avatarInitial: string;
  profileCompleted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Innovation {
  id: string;
  code: string;
  title: string;
  level: InnovationLevel;
  impactArea: ImpactArea;
  testStatus: TestStatus;
  usesAi: boolean;
  currentProblem: string;
  proposedSolution: string;
  expectedOutcome: string;
  resourcesNeeded: string;
  teamMembers: string[];
  status: InnovationStatus;
  authorUid: string;
  authorName: string;
  authorCode: string;
  department: string;
  averageScore: number | null;
  reviewCount: number;
  enteredCouncil: boolean;
  assignedImplementerUid: string | null;
  assignedImplementerName: string | null;
  assignedReviewerUid: string | null;
  assignedReviewerName: string | null;
  claimPlanCount: number;
  stageEnteredAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClaimPlan {
  id: string;
  innovationId: string;
  innovationCode: string;
  innovationTitle: string;
  proposerUid: string;
  proposerName: string;
  proposerCode: string;
  proposerDepartment: string;
  planText: string;
  status: "PENDING" | "SELECTED" | "REJECTED";
  createdAt: string;
  decidedAt: string | null;
}

export interface ReviewScores {
  novelty: number;
  feasibility: number;
  impact: number;
  scalability: number;
}

export interface ReviewAssignment {
  id: string;
  innovationId: string;
  innovationCode: string;
  innovationTitle: string;
  innovationLevel: InnovationLevel;
  innovationDepartment: string;
  authorName: string;
  reviewerUid: string;
  reviewerName: string;
  round: ReviewRound;
  status: AssignmentStatus;
  scores: ReviewScores | null;
  totalScore: number | null;
  decision: ReviewDecision | null;
  comment: string;
  assignedAt: string;
  completedAt: string | null;
}

export interface RewardRecord {
  id: string;
  userUid: string;
  userName: string;
  userCode: string;
  innovationId: string;
  innovationCode: string;
  innovationTitle: string;
  level: InnovationLevel;
  amount: number;
  reason: string;
  status: "PENDING" | "PAID";
  awardedAt: string;
  paidAt: string | null;
}

export interface AppNotification {
  id: string;
  userUid: string;
  title: string;
  message: string;
  type: "INNOVATION" | "REVIEW" | "REWARD" | "CLAIM" | "SLA";
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface SlaSettings {
  round1Days: number;
  deployDecisionDays: number;
  progressReportDays: number;
  updatedAt: string;
  updatedByName: string;
}

export interface DepartmentRecord {
  id: string;
  code: string;
  name: string;
  description: string;
  managerName: string;
  managerEmail: string;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardEntry {
  key: string;
  name: string;
  employeeCode: string;
  department: string;
  submittedCount: number;
  approvedCount: number;
  averageScore: number | null;
  councilCount: number;
  implementingCount: number;
}

export interface SlaAlertItem {
  innovation: Innovation;
  breachType: "ROUND_1" | "DEPLOY_DECISION" | "PROGRESS_REPORT";
  breachLabel: string;
  thresholdDays: number;
  elapsedDays: number;
  overdueDays: number;
}

export const INNOVATION_STATUS_META: Record<
  InnovationStatus,
  { label: string; shortLabel: string; badgeClass: string; dotClass: string }
> = {
  DRAFT: {
    label: "Nháp",
    shortLabel: "Nháp",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-400",
  },
  SUBMITTED: {
    label: "Đã nộp",
    shortLabel: "Đã nộp",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-500",
  },
  ROUND_1: {
    label: "Vòng 1 — Cấp phòng ban",
    shortLabel: "Vòng 1",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-500",
  },
  ROUND_2: {
    label: "Vòng 2",
    shortLabel: "Vòng 2",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dotClass: "bg-indigo-500",
  },
  GOOD_JOB: {
    label: "Good Job",
    shortLabel: "Good Job",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
    dotClass: "bg-teal-500",
  },
  IN_PROGRESS: {
    label: "Đang triển khai",
    shortLabel: "Đang triển khai",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    dotClass: "bg-orange-500",
  },
  KNOWLEDGE_BASE: {
    label: "Kho lưu trữ chung",
    shortLabel: "Kho lưu trữ",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    dotClass: "bg-purple-500",
  },
  APPROVED: {
    label: "Được duyệt",
    shortLabel: "Được duyệt",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
  },
  REJECTED: {
    label: "Từ chối",
    shortLabel: "Từ chối",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    dotClass: "bg-rose-500",
  },
  COMPLETED: {
    label: "Hoàn thành",
    shortLabel: "Hoàn thành",
    badgeClass: "bg-green-100 text-green-800 border-green-300",
    dotClass: "bg-green-600",
  },
};

export const LEVEL_META: Record<
  InnovationLevel,
  {
    code: InnovationLevel;
    title: string;
    subtitle: string;
    badgeClass: string;
    selectedCardClass: string;
    rewardVnd: number;
  }
> = {
  L1: {
    code: "L1",
    title: "L1 — Cá nhân",
    subtitle: "Cải tiến thao tác cá nhân",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    selectedCardClass: "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/15",
    rewardVnd: 1000000,
  },
  L2: {
    code: "L2",
    title: "L2 — Nhóm/Bộ phận",
    subtitle: "Cải tiến nhóm/phòng ban",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    selectedCardClass: "border-sky-500 bg-sky-50/70 ring-2 ring-sky-500/15",
    rewardVnd: 3000000,
  },
  L3: {
    code: "L3",
    title: "L3 — Chiến lược",
    subtitle: "Tác động toàn công ty",
    badgeClass: "bg-nevo-50 text-nevo-700 border-nevo-200",
    selectedCardClass: "border-nevo-600 bg-nevo-50/80 ring-2 ring-nevo-600/15",
    rewardVnd: 8000000,
  },
};

export const IMPACT_AREA_META: Record<
  ImpactArea,
  { label: string; emoji: string }
> = {
  COST_SAVING: { label: "Tiết kiệm chi phí", emoji: "💰" },
  PRODUCTIVITY: { label: "Tăng năng suất", emoji: "⚡" },
  CX: { label: "Cải thiện CX", emoji: "😊" },
  OTHER: { label: "Khác", emoji: "✨" },
};

export const TEST_STATUS_META: Record<TestStatus, string> = {
  NOT_TESTED: "Chưa thử",
  TESTED_SMALL: "Đã thử ở bộ phận nhỏ",
  TESTED_WITH_RESULTS: "Đã thử và có kết quả",
};

export const REVIEW_ROUND_META: Record<ReviewRound, string> = {
  ROUND_1: "Vòng 1 — Cấp phòng ban",
  ROUND_2: "Vòng 2",
  DEFENSE: "Vòng bảo vệ",
};
