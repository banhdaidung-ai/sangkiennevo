import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ALLOWED_GOOGLE_DOMAIN, BOOTSTRAP_ADMIN_EMAILS } from "@/config/brand";
import {
  buildSeedDataset,
  DEFAULT_SLA_SETTINGS,
  SEED_DEPARTMENTS,
  SEED_STAFF,
} from "@/lib/seedData";
import {
  LEVEL_META,
  type AppNotification,
  type ClaimPlan,
  type DepartmentRecord,
  type ImpactArea,
  type Innovation,
  type InnovationLevel,
  type InnovationStatus,
  type LeaderboardEntry,
  type ReviewAssignment,
  type ReviewDecision,
  type ReviewRound,
  type ReviewScores,
  type RewardRecord,
  type SlaAlertItem,
  type SlaSettings,
  type TestStatus,
  type UserProfile,
  type UserRole,
} from "@/types/innovation";

const APPROVED_STATUSES: InnovationStatus[] = [
  "APPROVED",
  "IN_PROGRESS",
  "COMPLETED",
];

const IMPLEMENTING_STATUSES: InnovationStatus[] = [
  "IN_PROGRESS",
  "COMPLETED",
];

export function generateInnovationCode(): string {
  const num = Math.floor(260320 + Math.random() * 650);
  return `SK${num}`;
}

export function subscribeInnovations(
  callback: (items: Innovation[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(collection(db, "innovations"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Innovation[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Innovation, "id">),
      }));
      callback(items);
    },
    (err) => onError?.(err)
  );
}

export function subscribeInnovationById(
  id: string,
  callback: (item: Innovation | null) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, "innovations", id),
    (snap) => {
      if (!snap.exists()) {
        callback(null);
        return;
      }
      callback({ id: snap.id, ...(snap.data() as Omit<Innovation, "id">) });
    },
    (err) => onError?.(err)
  );
}

export function subscribeClaimPlans(
  callback: (items: ClaimPlan[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(collection(db, "claimPlans"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      callback(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ClaimPlan, "id">),
        }))
      );
    },
    (err) => onError?.(err)
  );
}

export function subscribeReviewAssignments(
  callback: (items: ReviewAssignment[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "reviewAssignments"),
    orderBy("assignedAt", "desc")
  );
  return onSnapshot(
    q,
    (snapshot) => {
      callback(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ReviewAssignment, "id">),
        }))
      );
    },
    (err) => onError?.(err)
  );
}

export function subscribeRewards(
  userUid: string,
  isElevated: boolean,
  callback: (items: RewardRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = isElevated
    ? query(collection(db, "rewards"), orderBy("awardedAt", "desc"))
    : query(collection(db, "rewards"), where("userUid", "==", userUid));

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<RewardRecord, "id">),
        }))
        .sort((a, b) => b.awardedAt.localeCompare(a.awardedAt));
      callback(list);
    },
    (err) => onError?.(err)
  );
}

export function subscribeNotifications(
  userUid: string,
  callback: (items: AppNotification[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "notifications"),
    where("userUid", "==", userUid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AppNotification, "id">),
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      callback(list);
    },
    (err) => onError?.(err)
  );
}

export function subscribeSlaSettings(
  callback: (settings: SlaSettings) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, "settings", "sla"),
    (snap) => {
      if (!snap.exists()) {
        callback(DEFAULT_SLA_SETTINGS);
        return;
      }
      callback(snap.data() as SlaSettings);
    },
    (err) => onError?.(err)
  );
}

export function subscribeUsers(
  callback: (users: UserProfile[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, "users"),
    (snapshot) => {
      callback(
        snapshot.docs.map((d) => d.data() as UserProfile)
      );
    },
    (err) => onError?.(err)
  );
}

export function subscribeDepartments(
  callback: (items: DepartmentRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, "departments"),
    (snapshot) => {
      const list: DepartmentRecord[] = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DepartmentRecord, "id">),
        }))
        .sort((a, b) => {
          if (a.order !== b.order) return a.order - b.order;
          return a.name.localeCompare(b.name, "vi");
        });
      callback(list);
    },
    (err) => onError?.(err)
  );
}

export interface CreateInnovationInput {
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
  submitImmediately: boolean;
}

async function findDefaultReviewer(
  departmentName?: string
): Promise<{ uid: string; name: string }> {
  if (departmentName) {
    try {
      const deptSnap = await getDocs(
        query(collection(db, "departments"), where("name", "==", departmentName))
      );
      if (!deptSnap.empty) {
        const dept = deptSnap.docs[0].data() as Omit<DepartmentRecord, "id">;
        const managerEmail = (dept.managerEmail || "").trim().toLowerCase();
        if (dept.isActive && managerEmail) {
          const mgrSnap = await getDocs(
            query(collection(db, "users"), where("email", "==", managerEmail))
          );
          const matchedMgr = mgrSnap.docs
            .map((d) => d.data() as UserProfile)
            .find((u) => u.role === "REVIEWER" || u.role === "ADMIN");
          if (matchedMgr) {
            return { uid: matchedMgr.uid, name: matchedMgr.displayName };
          }
        }
      }
    } catch {
      // Fallback sang Reviewer mặc định nếu không tìm thấy theo phòng ban
    }
  }

  const snap = await getDocs(
    query(collection(db, "users"), where("role", "==", "REVIEWER"))
  );
  if (!snap.empty) {
    const reviewer = snap.docs[0].data() as UserProfile;
    return { uid: reviewer.uid, name: reviewer.displayName };
  }

  const adminSnap = await getDocs(
    query(collection(db, "users"), where("role", "==", "ADMIN"))
  );
  if (!adminSnap.empty) {
    const admin = adminSnap.docs[0].data() as UserProfile;
    return { uid: admin.uid, name: admin.displayName };
  }

  return { uid: "pending-reviewer", name: "Ban Tổ Chức NEVO" };
}

export async function createInnovation(
  input: CreateInnovationInput,
  author: UserProfile
): Promise<string> {
  const now = new Date().toISOString();
  const code = generateInnovationCode();
  const status: InnovationStatus = input.submitImmediately ? "ROUND_1" : "DRAFT";
  const reviewer = input.submitImmediately
    ? await findDefaultReviewer(author.department)
    : null;

  const payload: Omit<Innovation, "id"> = {
    code,
    title: input.title.trim(),
    level: input.level,
    impactArea: input.impactArea,
    testStatus: input.testStatus,
    usesAi: input.usesAi,
    currentProblem: input.currentProblem.trim(),
    proposedSolution: input.proposedSolution.trim(),
    expectedOutcome: input.expectedOutcome.trim(),
    resourcesNeeded: input.resourcesNeeded.trim(),
    teamMembers: input.teamMembers,
    status,
    authorUid: author.uid,
    authorName: author.displayName,
    authorCode: author.employeeCode,
    department: author.department,
    averageScore: null,
    reviewCount: 0,
    enteredCouncil: false,
    assignedImplementerUid: null,
    assignedImplementerName: null,
    assignedReviewerUid: reviewer ? reviewer.uid : null,
    assignedReviewerName: reviewer ? reviewer.name : null,
    claimPlanCount: 0,
    stageEnteredAt: now,
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await addDoc(collection(db, "innovations"), payload);

  if (input.submitImmediately && reviewer) {
    const assignmentPayload: Omit<ReviewAssignment, "id"> = {
      innovationId: docRef.id,
      innovationCode: code,
      innovationTitle: payload.title,
      innovationLevel: payload.level,
      innovationDepartment: payload.department,
      authorName: author.displayName,
      reviewerUid: reviewer.uid,
      reviewerName: reviewer.name,
      round: "ROUND_1",
      status: "PENDING",
      scores: null,
      totalScore: null,
      decision: null,
      comment: "",
      assignedAt: now,
      completedAt: null,
    };
    await addDoc(collection(db, "reviewAssignments"), assignmentPayload);

    await addDoc(collection(db, "notifications"), {
      userUid: author.uid,
      title: `Đã nộp sáng kiến ${code}`,
      message: `Hệ thống đã tự động phân công ${reviewer.name} thẩm định Vòng 1 cho sáng kiến "${payload.title}".`,
      type: "INNOVATION",
      link: innovationHref(docRef.id),
      isRead: false,
      createdAt: now,
    });

    if (reviewer.uid !== "pending-reviewer" && reviewer.uid !== author.uid) {
      await addDoc(collection(db, "notifications"), {
        userUid: reviewer.uid,
        title: `Phân công chấm Vòng 1: ${code}`,
        message: `${author.displayName} vừa nộp sáng kiến "${payload.title}" (${payload.level}).`,
        type: "REVIEW",
        link: "/review/queue",
        isRead: false,
        createdAt: now,
      });
    }
  }

  return docRef.id;
}

export async function submitDraftInnovation(
  innovation: Innovation,
  author: UserProfile
): Promise<void> {
  const now = new Date().toISOString();
  const reviewer = await findDefaultReviewer(innovation.department);

  await updateDoc(doc(db, "innovations", innovation.id), {
    status: "ROUND_1",
    assignedReviewerUid: reviewer.uid,
    assignedReviewerName: reviewer.name,
    stageEnteredAt: now,
    updatedAt: now,
  });

  await addDoc(collection(db, "reviewAssignments"), {
    innovationId: innovation.id,
    innovationCode: innovation.code,
    innovationTitle: innovation.title,
    innovationLevel: innovation.level,
    innovationDepartment: innovation.department,
    authorName: author.displayName,
    reviewerUid: reviewer.uid,
    reviewerName: reviewer.name,
    round: "ROUND_1" as ReviewRound,
    status: "PENDING",
    scores: null,
    totalScore: null,
    decision: null,
    comment: "",
    assignedAt: now,
    completedAt: null,
  });

  await addDoc(collection(db, "notifications"), {
    userUid: author.uid,
    title: `Đã nộp chính thức ${innovation.code}`,
    message: `Sáng kiến "${innovation.title}" đã được chuyển sang Vòng 1 — Cấp phòng ban.`,
    type: "INNOVATION",
    link: innovationHref(innovation.id),
    isRead: false,
    createdAt: now,
  });
}

export async function deleteDraftInnovation(id: string): Promise<void> {
  await deleteDoc(doc(db, "innovations", id));
}

export async function submitClaimPlan(
  innovation: Innovation,
  planText: string,
  proposer: UserProfile
): Promise<void> {
  const trimmed = planText.trim();
  if (trimmed.length < 30) {
    throw new Error("Kế hoạch triển khai cần tối thiểu 30 ký tự.");
  }
  const now = new Date().toISOString();
  await addDoc(collection(db, "claimPlans"), {
    innovationId: innovation.id,
    innovationCode: innovation.code,
    innovationTitle: innovation.title,
    proposerUid: proposer.uid,
    proposerName: proposer.displayName,
    proposerCode: proposer.employeeCode,
    proposerDepartment: proposer.department,
    planText: trimmed,
    status: "PENDING",
    createdAt: now,
    decidedAt: null,
  });

  await addDoc(collection(db, "notifications"), {
    userUid: proposer.uid,
    title: `Đã gửi kế hoạch triển khai ${innovation.code}`,
    message: `Ban tổ chức sẽ xem xét kế hoạch của bạn cho sáng kiến "${innovation.title}".`,
    type: "CLAIM",
    link: "/knowledge-base",
    isRead: false,
    createdAt: now,
  });
}

export async function selectClaimPlan(
  plan: ClaimPlan,
  allPlansForInnovation: ClaimPlan[],
  decider: UserProfile
): Promise<void> {
  const now = new Date().toISOString();
  const batch = writeBatch(db);

  for (const p of allPlansForInnovation) {
    const ref = doc(db, "claimPlans", p.id);
    batch.update(ref, {
      status: p.id === plan.id ? "SELECTED" : "REJECTED",
      decidedAt: now,
    });
  }

  batch.update(doc(db, "innovations", plan.innovationId), {
    status: "IN_PROGRESS",
    assignedImplementerUid: plan.proposerUid,
    assignedImplementerName: plan.proposerName,
    stageEnteredAt: now,
    updatedAt: now,
  });

  await batch.commit();

  await addDoc(collection(db, "notifications"), {
    userUid: plan.proposerUid,
    title: `Bạn được chọn triển khai ${plan.innovationCode}!`,
    message: `${decider.displayName} đã chọn kế hoạch triển khai của bạn cho sáng kiến "${plan.innovationTitle}".`,
    type: "CLAIM",
    link: innovationHref(plan.innovationId),
    isRead: false,
    createdAt: now,
  });
}

export async function submitReviewEvaluation(params: {
  assignment: ReviewAssignment;
  innovation: Innovation;
  scores: ReviewScores;
  decision: ReviewDecision;
  comment: string;
  reviewer: UserProfile;
}): Promise<void> {
  const { assignment, innovation, scores, decision, comment, reviewer } = params;
  const now = new Date().toISOString();
  const totalScore = Number(
    (
      (scores.novelty +
        scores.feasibility +
        scores.impact +
        scores.scalability) /
      4
    ).toFixed(1)
  );

  await updateDoc(doc(db, "reviewAssignments", assignment.id), {
    status: "COMPLETED",
    scores,
    totalScore,
    decision,
    comment: comment.trim(),
    reviewerUid: reviewer.uid,
    reviewerName: reviewer.displayName,
    completedAt: now,
  });

  let nextStatus: InnovationStatus = innovation.status;
  let enteredCouncil = innovation.enteredCouncil;

  if (decision === "ADVANCE") {
    if (assignment.round === "ROUND_1") {
      nextStatus = "ROUND_2";
      enteredCouncil = true;
    } else {
      nextStatus = "APPROVED";
      enteredCouncil = true;
    }
  } else if (decision === "GOOD_JOB") {
    nextStatus = "GOOD_JOB";
  } else if (decision === "KNOWLEDGE_BASE") {
    nextStatus = "KNOWLEDGE_BASE";
  } else if (decision === "APPROVE") {
    nextStatus = "APPROVED";
    enteredCouncil = true;
  } else if (decision === "REJECT") {
    nextStatus = "REJECTED";
  }

  const prevCount = innovation.reviewCount || 0;
  const prevAvg = innovation.averageScore ?? 0;
  const newCount = prevCount + 1;
  const newAvg = Number(
    ((prevAvg * prevCount + totalScore) / newCount).toFixed(1)
  );

  await updateDoc(doc(db, "innovations", innovation.id), {
    status: nextStatus,
    averageScore: newAvg,
    reviewCount: newCount,
    enteredCouncil,
    stageEnteredAt: now,
    updatedAt: now,
  });

  // Create Round 2 assignment when advancing from Round 1
  if (decision === "ADVANCE" && assignment.round === "ROUND_1") {
    await addDoc(collection(db, "reviewAssignments"), {
      innovationId: innovation.id,
      innovationCode: innovation.code,
      innovationTitle: innovation.title,
      innovationLevel: innovation.level,
      innovationDepartment: innovation.department,
      authorName: innovation.authorName,
      reviewerUid: reviewer.uid,
      reviewerName: reviewer.displayName,
      round: "ROUND_2" as ReviewRound,
      status: "PENDING",
      scores: null,
      totalScore: null,
      decision: null,
      comment: "",
      assignedAt: now,
      completedAt: null,
    });
  }

  // Create reward automatically when approved
  if (nextStatus === "APPROVED") {
    const rewardAmount = LEVEL_META[innovation.level].rewardVnd;
    await addDoc(collection(db, "rewards"), {
      userUid: innovation.authorUid,
      userName: innovation.authorName,
      userCode: innovation.authorCode,
      innovationId: innovation.id,
      innovationCode: innovation.code,
      innovationTitle: innovation.title,
      level: innovation.level,
      amount: rewardAmount,
      reason: `Sáng kiến ${innovation.level} đạt điểm ${totalScore}/10 và được phê duyệt`,
      status: "PENDING",
      awardedAt: now,
      paidAt: null,
    });
  }

  await addDoc(collection(db, "notifications"), {
    userUid: innovation.authorUid,
    title: `Có kết quả chấm điểm ${innovation.code} (${totalScore}/10)`,
    message: `${reviewer.displayName} đã hoàn tất phiếu chấm cho "${innovation.title}".`,
    type: nextStatus === "APPROVED" ? "REWARD" : "REVIEW",
    link: innovationHref(innovation.id),
    isRead: false,
    createdAt: now,
  });
}

export async function updateInnovationStatus(
  innovationId: string,
  status: InnovationStatus
): Promise<void> {
  const now = new Date().toISOString();
  await updateDoc(doc(db, "innovations", innovationId), {
    status,
    stageEnteredAt: now,
    updatedAt: now,
  });
}

export async function markRewardAsPaid(rewardId: string): Promise<void> {
  const now = new Date().toISOString();
  await updateDoc(doc(db, "rewards", rewardId), {
    status: "PAID",
    paidAt: now,
  });
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  await updateDoc(doc(db, "notifications", notificationId), {
    isRead: true,
  });
}

export async function markAllNotificationsRead(
  items: AppNotification[]
): Promise<void> {
  const unread = items.filter((n) => !n.isRead);
  if (unread.length === 0) return;
  const batch = writeBatch(db);
  for (const item of unread) {
    batch.update(doc(db, "notifications", item.id), { isRead: true });
  }
  await batch.commit();
}

export async function saveSlaSettings(
  settings: Omit<SlaSettings, "updatedAt" | "updatedByName">,
  admin: UserProfile
): Promise<void> {
  await setDoc(doc(db, "settings", "sla"), {
    round1Days: Math.max(1, Math.min(365, Math.round(settings.round1Days))),
    deployDecisionDays: Math.max(
      1,
      Math.min(365, Math.round(settings.deployDecisionDays))
    ),
    progressReportDays: Math.max(
      1,
      Math.min(365, Math.round(settings.progressReportDays))
    ),
    updatedAt: new Date().toISOString(),
    updatedByName: admin.displayName,
  });
}

export async function seedDemoWorkspaceData(
  currentUser: UserProfile
): Promise<number> {
  const existing = await getDocs(collection(db, "innovations"));
  if (!existing.empty) {
    return existing.size;
  }

  // Gán sáng kiến mẫu cho các tài khoản thật đã đăng nhập (theo vai trò)
  const usersSnap = await getDocs(collection(db, "users"));
  const usersList = usersSnap.docs.map((d) => d.data() as UserProfile);

  const employeeUser =
    usersList.find((u) => u.role === "EMPLOYEE") ??
    (currentUser.role === "EMPLOYEE" ? currentUser : null);
  const reviewerUser =
    usersList.find((u) => u.role === "REVIEWER") ??
    (currentUser.role === "REVIEWER" ? currentUser : null);
  const adminUser =
    usersList.find((u) => u.role === "ADMIN") ?? currentUser;

  const dataset = buildSeedDataset({
    employeeUid: employeeUser?.uid ?? currentUser.uid,
    reviewerUid: reviewerUser?.uid ?? currentUser.uid,
    adminUid: adminUser.uid,
  });

  const batch = writeBatch(db);
  const now = new Date().toISOString();

  const existingUserIds = new Set(usersList.map((u) => u.uid));

  for (const staff of SEED_STAFF) {
    if (existingUserIds.has(staff.uid)) continue;
    batch.set(doc(db, "users", staff.uid), {
      ...staff,
      avatarInitial: staff.displayName.trim().charAt(0).toUpperCase(),
      createdAt: now,
      updatedAt: now,
    });
  }

  const existingDepts = await getDocs(collection(db, "departments"));
  if (existingDepts.empty) {
    for (const { id, ...deptData } of SEED_DEPARTMENTS) {
      batch.set(doc(db, "departments", id), {
        ...deptData,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  for (const { id, ...data } of dataset.innovations) {
    batch.set(doc(db, "innovations", id), data);
  }
  for (const { id, ...data } of dataset.claimPlans) {
    batch.set(doc(db, "claimPlans", id), data);
  }
  for (const { id, ...data } of dataset.assignments) {
    batch.set(doc(db, "reviewAssignments", id), data);
  }
  for (const { id, ...data } of dataset.rewards) {
    batch.set(doc(db, "rewards", id), data);
  }
  for (const { id, ...data } of dataset.notifications) {
    batch.set(doc(db, "notifications", id), data);
  }
  batch.set(doc(db, "settings", "sla"), dataset.sla);

  await batch.commit();
  return dataset.innovations.length;
}

export async function checkHasSeedData(): Promise<boolean> {
  const snap = await getDoc(doc(db, "settings", "sla"));
  return snap.exists();
}

export function computeLeaderboard(
  innovations: Innovation[],
  departmentFilter?: string
): LeaderboardEntry[] {
  const map = new Map<
    string,
    {
      key: string;
      name: string;
      employeeCode: string;
      department: string;
      submittedCount: number;
      approvedCount: number;
      scoreSum: number;
      scoreCount: number;
      councilCount: number;
      implementingCount: number;
    }
  >();

  for (const item of innovations) {
    if (item.status === "DRAFT") continue;
    if (departmentFilter && item.department !== departmentFilter) continue;

    const key = item.authorCode || item.authorUid;
    const existing = map.get(key) ?? {
      key,
      name: item.authorName,
      employeeCode: item.authorCode,
      department: item.department,
      submittedCount: 0,
      approvedCount: 0,
      scoreSum: 0,
      scoreCount: 0,
      councilCount: 0,
      implementingCount: 0,
    };

    existing.submittedCount += 1;
    if (APPROVED_STATUSES.includes(item.status)) {
      existing.approvedCount += 1;
    }
    if (typeof item.averageScore === "number") {
      existing.scoreSum += item.averageScore;
      existing.scoreCount += 1;
    }
    if (item.enteredCouncil) {
      existing.councilCount += 1;
    }
    if (IMPLEMENTING_STATUSES.includes(item.status)) {
      existing.implementingCount += 1;
    }

    map.set(key, existing);
  }

  return Array.from(map.values())
    .map((entry) => ({
      key: entry.key,
      name: entry.name,
      employeeCode: entry.employeeCode,
      department: entry.department,
      submittedCount: entry.submittedCount,
      approvedCount: entry.approvedCount,
      averageScore:
        entry.scoreCount > 0
          ? Number((entry.scoreSum / entry.scoreCount).toFixed(1))
          : null,
      councilCount: entry.councilCount,
      implementingCount: entry.implementingCount,
    }))
    .sort((a, b) => {
      if (b.approvedCount !== a.approvedCount) {
        return b.approvedCount - a.approvedCount;
      }
      const scoreA = a.averageScore ?? 0;
      const scoreB = b.averageScore ?? 0;
      if (scoreB !== scoreA) {
        return scoreB - scoreA;
      }
      return b.submittedCount - a.submittedCount;
    });
}

export function computeSlaAlerts(
  innovations: Innovation[],
  sla: SlaSettings
): SlaAlertItem[] {
  const nowMs = Date.now();
  const alerts: SlaAlertItem[] = [];

  for (const item of innovations) {
    const stageMs = new Date(item.stageEnteredAt || item.updatedAt).getTime();
    const elapsedDays = Math.max(
      0,
      Math.floor((nowMs - stageMs) / (1000 * 60 * 60 * 24))
    );

    if (
      (item.status === "SUBMITTED" || item.status === "ROUND_1") &&
      elapsedDays > sla.round1Days
    ) {
      alerts.push({
        innovation: item,
        breachType: "ROUND_1",
        breachLabel: "Quá hạn chấm Vòng 1",
        thresholdDays: sla.round1Days,
        elapsedDays,
        overdueDays: elapsedDays - sla.round1Days,
      });
    } else if (
      (item.status === "GOOD_JOB" || item.status === "APPROVED") &&
      elapsedDays > sla.deployDecisionDays
    ) {
      alerts.push({
        innovation: item,
        breachType: "DEPLOY_DECISION",
        breachLabel: "Quá hạn quyết định triển khai",
        thresholdDays: sla.deployDecisionDays,
        elapsedDays,
        overdueDays: elapsedDays - sla.deployDecisionDays,
      });
    } else if (
      item.status === "IN_PROGRESS" &&
      elapsedDays > sla.progressReportDays
    ) {
      alerts.push({
        innovation: item,
        breachType: "PROGRESS_REPORT",
        breachLabel: "Quá hạn ghi nhận tiến độ triển khai",
        thresholdDays: sla.progressReportDays,
        elapsedDays,
        overdueDays: elapsedDays - sla.progressReportDays,
      });
    }
  }

  return alerts.sort((a, b) => b.overdueDays - a.overdueDays);
}

export function formatCurrencyVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)} ₫`;
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function innovationHref(id: string): string {
  return `/innovations/detail?id=${encodeURIComponent(id)}`;
}

export function normalizeAppLink(link: string): string {
  const match = /^\/innovations\/([^/?#]+)$/.exec(link);
  if (match && match[1] !== "new" && match[1] !== "detail") {
    return innovationHref(match[1]);
  }
  return link;
}

export async function updateOwnProfile(
  uid: string,
  input: { displayName: string; employeeCode: string; department: string }
): Promise<void> {
  const displayName = input.displayName.trim().slice(0, 120);
  const employeeCode = input.employeeCode.trim().toUpperCase().slice(0, 32);
  const department = input.department.trim().slice(0, 120);
  if (!displayName || !employeeCode || !department) {
    throw new Error("Vui lòng nhập đầy đủ Họ tên, Mã nhân viên và Phòng ban.");
  }
  await updateDoc(doc(db, "users", uid), {
    displayName,
    employeeCode,
    department,
    avatarInitial: displayName.charAt(0).toUpperCase() || "N",
    profileCompleted: true,
    updatedAt: new Date().toISOString(),
  });
}

export async function updateUserRole(
  targetUid: string,
  role: UserRole
): Promise<void> {
  await updateDoc(doc(db, "users", targetUid), {
    role,
    updatedAt: new Date().toISOString(),
  });
}

const SIMPLE_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export async function adminCreateUserProfile(input: {
  displayName: string;
  email: string;
  employeeCode: string;
  department: string;
  role: UserRole;
}): Promise<string> {
  const displayName = input.displayName.trim().slice(0, 120);
  const email = input.email.trim().toLowerCase();
  const employeeCode = input.employeeCode.trim().toUpperCase().slice(0, 32);
  const department = input.department.trim().slice(0, 120);

  if (!displayName || !email || !employeeCode || !department) {
    throw new Error(
      "Vui lòng nhập đầy đủ Họ tên, Email, Mã nhân viên và Phòng ban."
    );
  }
  if (
    !SIMPLE_EMAIL_REGEX.test(email) ||
    !email.endsWith(`@${ALLOWED_GOOGLE_DOMAIN}`)
  ) {
    throw new Error(
      `Email nhân sự cần đúng định dạng công ty (@${ALLOWED_GOOGLE_DOMAIN}).`
    );
  }

  const dupSnap = await getDocs(
    query(collection(db, "users"), where("email", "==", email))
  );
  if (!dupSnap.empty) {
    throw new Error(`Email "${email}" đã tồn tại trong danh bạ tài khoản.`);
  }

  const docId = `staff-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
  const now = new Date().toISOString();
  const role: UserRole = BOOTSTRAP_ADMIN_EMAILS.includes(email)
    ? "ADMIN"
    : input.role;

  const payload: UserProfile = {
    uid: docId,
    employeeCode,
    displayName,
    email,
    department,
    role,
    avatarInitial: displayName.charAt(0).toUpperCase() || "N",
    profileCompleted: true,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(doc(db, "users", docId), payload);
  return docId;
}

export async function adminUpdateUserProfile(
  targetUid: string,
  input: {
    displayName: string;
    employeeCode: string;
    department: string;
    role: UserRole;
  }
): Promise<void> {
  const displayName = input.displayName.trim().slice(0, 120);
  const employeeCode = input.employeeCode.trim().toUpperCase().slice(0, 32);
  const department = input.department.trim().slice(0, 120);

  if (!displayName || !employeeCode || !department) {
    throw new Error("Vui lòng nhập đầy đủ Họ tên, Mã nhân viên và Phòng ban.");
  }

  await updateDoc(doc(db, "users", targetUid), {
    displayName,
    employeeCode,
    department,
    role: input.role,
    avatarInitial: displayName.charAt(0).toUpperCase() || "N",
    profileCompleted: true,
    updatedAt: new Date().toISOString(),
  });
}

export async function adminDeleteUserProfile(
  targetUid: string,
  targetEmail: string
): Promise<void> {
  if (BOOTSTRAP_ADMIN_EMAILS.includes(targetEmail.trim().toLowerCase())) {
    throw new Error("Không thể xóa tài khoản Quản trị viên gốc của hệ thống.");
  }
  await deleteDoc(doc(db, "users", targetUid));
}

export async function seedDefaultDepartments(): Promise<number> {
  const existing = await getDocs(collection(db, "departments"));
  if (!existing.empty) {
    return existing.size;
  }
  const batch = writeBatch(db);
  const now = new Date().toISOString();
  for (const { id, ...data } of SEED_DEPARTMENTS) {
    batch.set(doc(db, "departments", id), {
      ...data,
      createdAt: now,
      updatedAt: now,
    });
  }
  await batch.commit();
  return SEED_DEPARTMENTS.length;
}

export type DepartmentFormInput = Omit<
  DepartmentRecord,
  "id" | "createdAt" | "updatedAt"
>;

function sanitizeDepartmentInput(
  input: DepartmentFormInput
): DepartmentFormInput {
  const code = input.code
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-")
    .slice(0, 32);
  const name = input.name.trim().slice(0, 120);
  const description = input.description.trim().slice(0, 500);
  const managerName = input.managerName.trim().slice(0, 120);
  const managerEmail = input.managerEmail.trim().toLowerCase().slice(0, 254);
  const order = Math.max(0, Math.min(10000, Math.round(Number(input.order) || 0)));

  if (!code || !name) {
    throw new Error("Vui lòng nhập Mã phòng ban và Tên phòng ban.");
  }
  if (managerEmail && !SIMPLE_EMAIL_REGEX.test(managerEmail)) {
    throw new Error("Email Trưởng bộ phận / Reviewer không đúng định dạng.");
  }

  return {
    code,
    name,
    description,
    managerName,
    managerEmail,
    isActive: Boolean(input.isActive),
    order,
  };
}

export async function createDepartment(
  input: DepartmentFormInput
): Promise<string> {
  const clean = sanitizeDepartmentInput(input);
  const now = new Date().toISOString();
  const ref = await addDoc(collection(db, "departments"), {
    ...clean,
    createdAt: now,
    updatedAt: now,
  });
  return ref.id;
}

export async function updateDepartment(
  id: string,
  input: DepartmentFormInput,
  options?: { previousName?: string; syncUsers?: boolean }
): Promise<number> {
  const clean = sanitizeDepartmentInput(input);
  const now = new Date().toISOString();

  await updateDoc(doc(db, "departments", id), {
    ...clean,
    updatedAt: now,
  });

  let syncedUsers = 0;
  if (
    options?.syncUsers &&
    options.previousName &&
    options.previousName.trim() !== clean.name
  ) {
    const usersSnap = await getDocs(
      query(
        collection(db, "users"),
        where("department", "==", options.previousName.trim())
      )
    );
    if (!usersSnap.empty) {
      const batch = writeBatch(db);
      usersSnap.docs.forEach((uDoc) => {
        batch.update(uDoc.ref, {
          department: clean.name,
          updatedAt: now,
        });
      });
      await batch.commit();
      syncedUsers = usersSnap.size;
    }
  }

  return syncedUsers;
}

export async function deleteDepartment(id: string): Promise<void> {
  await deleteDoc(doc(db, "departments", id));
}
