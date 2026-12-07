"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DEFAULT_SLA_SETTINGS } from "@/lib/seedData";
import {
  computeLeaderboard,
  computeSlaAlerts,
  seedDemoWorkspaceData,
  subscribeClaimPlans,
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
