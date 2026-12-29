"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { NEVO_DEPARTMENTS } from "@/config/brand";
import { useAuth } from "@/contexts/AuthContext";
import { DEFAULT_SLA_SETTINGS } from "@/lib/seedData";
import {
  computeLeaderboard,
  computeSlaAlerts,
  seedDemoWorkspaceData,
  subscribeClaimPlans,
  subscribeDepartments,
  subscribeInnovations,
  subscribeNotifications,
  subscribeReviewAssignments,
  subscribeRewards,
  subscribeSlaSettings,
  subscribeUsers,
} from "@/lib/firestoreService";
import type {
  AppNotification,
  ClaimPlan,
  DepartmentRecord,
  Innovation,
  LeaderboardEntry,
  ReviewAssignment,
  RewardRecord,
  SlaAlertItem,
  SlaSettings,
  UserProfile,
} from "@/types/innovation";

interface PortalDataContextValue {
  innovations: Innovation[];
  claimPlans: ClaimPlan[];
  assignments: ReviewAssignment[];
  rewards: RewardRecord[];
  notifications: AppNotification[];
  slaSettings: SlaSettings;
  users: UserProfile[];
  departments: DepartmentRecord[];
  departmentOptions: string[];
  allDepartmentNames: string[];
  leaderboardAll: LeaderboardEntry[];
  slaAlerts: SlaAlertItem[];
  unreadNotificationsCount: number;
  pendingReviewCount: number;
  pendingClaimPlansCount: number;
  dataLoading: boolean;
  seeding: boolean;
  firestoreError: string | null;
  triggerSeedDemoData: () => Promise<number>;
}

const PortalDataContext = createContext<PortalDataContextValue | null>(null);

export function PortalDataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, firebaseUser } = useAuth();
  const [innovations, setInnovations] = useState<Innovation[]>([]);
  const [claimPlans, setClaimPlans] = useState<ClaimPlan[]>([]);
  const [assignments, setAssignments] = useState<ReviewAssignment[]>([]);
  const [rewards, setRewards] = useState<RewardRecord[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [slaSettings, setSlaSettings] =
    useState<SlaSettings>(DEFAULT_SLA_SETTINGS);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  useEffect(() => {
    if (!firebaseUser || !profile || profile.uid !== firebaseUser.uid) {
      setInnovations([]);
      setClaimPlans([]);
      setAssignments([]);
      setRewards([]);
      setNotifications([]);
      setUsers([]);
      setDepartments([]);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    setFirestoreError(null);
    let mounted = true;
    let settled = false;

    const handleError = (err: Error) => {
      console.error("Firestore stream error:", err);
      if (mounted) {
        setFirestoreError(err.message);
        setDataLoading(false);
      }
    };

    const unsubs = [
      subscribeInnovations((items) => {
        if (!mounted) return;
        setInnovations(items);
        if (!settled) {
          settled = true;
          setDataLoading(false);
        }
      }, handleError),
      subscribeClaimPlans((items) => {
        if (mounted) setClaimPlans(items);
      }, handleError),
      subscribeReviewAssignments((items) => {
        if (mounted) setAssignments(items);
      }, handleError),
      subscribeRewards(
        profile.uid,
        profile.role === "ADMIN" || profile.role === "REVIEWER",
        (items) => {
          if (mounted) setRewards(items);
        },
        handleError
      ),
      subscribeNotifications(
        profile.uid,
        (items) => {
          if (mounted) setNotifications(items);
        },
        handleError
      ),
      subscribeSlaSettings((s) => {
        if (mounted) setSlaSettings(s);
      }, handleError),
      subscribeUsers((list) => {
        if (mounted) setUsers(list);
      }, handleError),
      subscribeDepartments((list) => {
        if (mounted) setDepartments(list);
      }, handleError),
    ];

    return () => {
      mounted = false;
      unsubs.forEach((u) => u());
    };
  }, [firebaseUser, profile]);

  const triggerSeedDemoData = useCallback(async () => {
    if (!profile) return 0;
    setSeeding(true);
    setFirestoreError(null);
    try {
      return await seedDemoWorkspaceData(profile);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Không thể khởi tạo dữ liệu mẫu.";
      setFirestoreError(msg);
      throw err;
    } finally {
      setSeeding(false);
    }
  }, [profile]);

  const departmentOptions = useMemo<string[]>(() => {
    if (departments.length === 0) {
      return [...NEVO_DEPARTMENTS];
    }
    const active = departments.filter((d) => d.isActive).map((d) => d.name);
    return active.length > 0 ? active : departments.map((d) => d.name);
  }, [departments]);

  const allDepartmentNames = useMemo<string[]>(() => {
    const set = new Set<string>(departmentOptions);
    departments.forEach((d) => {
      if (d.name) set.add(d.name);
    });
    users.forEach((u) => {
      if (u.department) set.add(u.department);
    });
    innovations.forEach((i) => {
      if (i.department) set.add(i.department);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "vi"));
  }, [departmentOptions, departments, users, innovations]);

  const leaderboardAll = useMemo(
    () => computeLeaderboard(innovations),
    [innovations]
  );

  const slaAlerts = useMemo(
    () => computeSlaAlerts(innovations, slaSettings),
    [innovations, slaSettings]
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const pendingReviewCount = useMemo(
    () =>
      assignments.filter(
        (a) => a.status === "PENDING" || a.status === "IN_PROGRESS"
      ).length,
    [assignments]
  );

  const pendingClaimPlansCount = useMemo(
    () => claimPlans.filter((c) => c.status === "PENDING").length,
    [claimPlans]
  );

  const value = useMemo<PortalDataContextValue>(
    () => ({
      innovations,
      claimPlans,
      assignments,
      rewards,
      notifications,
      slaSettings,
      users,
      departments,
      departmentOptions,
      allDepartmentNames,
      leaderboardAll,
      slaAlerts,
      unreadNotificationsCount,
      pendingReviewCount,
      pendingClaimPlansCount,
      dataLoading,
      seeding,
      firestoreError,
      triggerSeedDemoData,
    }),
    [
      innovations,
      claimPlans,
      assignments,
      rewards,
      notifications,
      slaSettings,
      users,
      departments,
      departmentOptions,
      allDepartmentNames,
      leaderboardAll,
      slaAlerts,
      unreadNotificationsCount,
      pendingReviewCount,
      pendingClaimPlansCount,
      dataLoading,
      seeding,
      firestoreError,
      triggerSeedDemoData,
    ]
  );

  return (
    <PortalDataContext.Provider value={value}>
      {children}
    </PortalDataContext.Provider>
  );
}

export function usePortalData(): PortalDataContextValue {
  const ctx = useContext(PortalDataContext);
  if (!ctx) {
    throw new Error("usePortalData must be used inside PortalDataProvider");
  }
  return ctx;
}
