import TaskComponent from "@/components/inAppWidgets/pillComponent";
import RectangleComponent from "@/components/inAppWidgets/RectangleComponent";
import {
  getHistoryStats,
  getRecentTaskHistory,
} from "@/src/database/taskService";
import { HistoryItem, HistoryStats } from "@/src/database/types";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

const history = () => {
  const db = useSQLiteContext();
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<HistoryStats | null>(null);

  // Funkcja pomocnicza do ładnego formatowania daty (np. "May 03 . 14:32")
  const formatHistoryDate = (
    dateString: string,
    completedAt: string | null,
  ) => {
    // Jeśli zadanie wykonano, bierzemy dokładną godzinę, w przeciwnym razie samą datę z bazy
    const targetDate = completedAt
      ? new Date(completedAt)
      : new Date(dateString);

    const month = targetDate.toLocaleDateString("en-US", { month: "short" });
    const day = targetDate.getDate();

    if (completedAt) {
      const hours = targetDate.getHours().toString().padStart(2, "0");
      const minutes = targetDate.getMinutes().toString().padStart(2, "0");
      return `${month} ${day} . ${hours}:${minutes}`;
    }
    return `${month} ${day}`;
  };

  const loadHistory = async () => {
    setLoading(true);
    try {
      const [data, statsData] = await Promise.all([
        getRecentTaskHistory(db),
        getHistoryStats(db),
      ]);
      setHistoryItems(data);
      setStats(statsData);
    } catch (error) {
      console.error("Błąd ładowania historii:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, []),
  );

  return (
    <SafeAreaView className="flex-1 bg-bg px-4 pt-4 text-ink">
      <View className="flex-1 bg-bg text-white">
        <Text className="flex text-ink text-3xl font-bold">History</Text>
        <Text className="flex text-ink-muted">your recent activity</Text>

        <RectangleComponent
          className="mt-6"
          MainNumber={stats?.streak ?? 0}
          MainText="Day streak"
          SubText="80% completion rate | 7d"
        />
        <View className="flex flex-row mt-4 w-full justify-between">
          <TaskComponent
            width={"32%"}
            taskCount={stats?.completedTotal ?? 0}
            numberClassName="text-blue-300"
            text="Completed"
            subtext="of all 21 tasks"
          />
          <TaskComponent
            width={"32%"}
            taskCount={stats?.verifiedCount ?? 0}
            numberClassName="text-green-400"
            text="Verified"
            subtext="AI checks"
          />
          <TaskComponent
            width={"32%"}
            taskCount={stats?.skippedCount ?? 0}
            numberClassName="text-orange-500"
            text="Skipped"
            subtext="w/PIN"
          />
        </View>

        <Text className="flex text-xs ml-1 tracking-widest text-ink-muted uppercase mt-6 mb-2">
          recent activity
        </Text>

        <ScrollView className="flex-1 border rounded-xl border-border p-2 px-4 mb-4">
          {loading ? (
            <ActivityIndicator size="small" color="#4ade80" className="mt-4" />
          ) : historyItems.length === 0 ? (
            <Text className="text-ink-muted text-center mt-4">
              No recent activity
            </Text>
          ) : (
            historyItems.map((item) => {
              const isSuccess = item.status === "COMPLETED";
              const isPendingVer = item.status === "PENDING_VERIFICATION";
              const isSkipped = item.status === "SKIPPED"; // ← nowe

              const dotColor = isSuccess
                ? "bg-green-400"
                : isPendingVer
                  ? "bg-orange-400"
                  : isSkipped
                    ? "bg-yellow-400" // ← nowe
                    : "bg-red-400";

              const shadowClass = isSuccess
                ? "shadow-[0_0_12px_4px_rgba(74,222,128,0.5)]"
                : isPendingVer
                  ? "shadow-[0_0_12px_4px_rgba(251,146,60,0.5)]"
                  : isSkipped
                    ? "shadow-[0_0_12px_4px_rgba(250,204,21,0.5)]"
                    : "shadow-[0_0_12px_4px_rgba(248,113,113,0.5)]";

              const textColor = isSuccess
                ? "text-green-500"
                : isPendingVer
                  ? "text-orange-500"
                  : isSkipped
                    ? "text-yellow-400"
                    : "text-red-500";

              const icon = isSuccess
                ? "✓"
                : isPendingVer
                  ? "⧖"
                  : isSkipped
                    ? " "
                    : "✕";
              const label = isSuccess
                ? "Verified"
                : isPendingVer
                  ? "Checking..."
                  : isSkipped
                    ? "Skipped"
                    : "Missed";

              return (
                <View
                  key={item.historyId}
                  className="flex flex-row items-center my-3"
                >
                  <View
                    className={`w-4 h-4 rounded-full ${dotColor} ${shadowClass}`}
                  />

                  <View className="flex-1 ml-4 justify-center">
                    <Text
                      className="text-ink text-base font-semibold"
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    <Text className="text-ink-muted font-mono text-xs mt-0.5">
                      {formatHistoryDate(item.date, item.completedAt)}
                    </Text>
                  </View>

                  <View className="flex flex-row items-center gap-1 pl-2 ml-auto">
                    <Text className={`${textColor} font-bold`}>{icon}</Text>
                    <Text className={`${textColor} text-sm font-semibold`}>
                      {label}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default history;
