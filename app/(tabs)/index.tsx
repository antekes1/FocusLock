import CustomAlert, { AlertButton } from "@/components/CustomAlert";
import AppButton from "@/components/inAppWidgets/appButton";
import TaskComponent from "@/components/inAppWidgets/pillComponent";
import ProgressComponent from "@/components/inAppWidgets/progresComponent";
import StatusBadge from "@/components/inAppWidgets/StatusBadge";
import { verifyTaskWithAI } from "@/src/ai/aiVerification";
import {
  getTasksForToday,
  incrementTaskProgress,
  markTaskCompleted,
  markTaskFailed,
  markTaskSkipped,
  markTaskVerificationPending,
  syncBlockingState,
} from "@/src/database/taskService";
import { TodayTask } from "@/src/database/types";
import { BlockedApp, blockedAppsStorage, storage } from "@/src/utils/storage";
import { useTheme } from "@/themes";
import { Feather } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import {
  Camera,
  CheckIcon,
  Clock,
  PlusIcon,
  Repeat,
  Shield,
  ShieldCheck,
  SquareCheckBigIcon,
  XIcon,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getPhotoId } from "@/src/utils/getPhotoId";
import { usedPhotosStorage } from "@/src/utils/storage";

function parseExifDate(exifDate: string): Date | null {
  const parts = exifDate.split(/\D/);
  if (parts.length < 6) return null;
  const [year, month, day, hour, min, sec] = parts.map(Number);
  return new Date(year, month - 1, day, hour, min, sec);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function Index() {
  const { theme } = useTheme();
  const c = theme.colors;
  const now = new Date();
  const dayName = now.toLocaleDateString("en-US", { weekday: "long" });
  const monthName = now.toLocaleDateString("en-US", { month: "long" });
  const db = useSQLiteContext();

  const [tasks, setTasks] = useState<TodayTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<TodayTask | null>(null);
  const completedCount = tasks.filter(
    (task) => task.currentStatus === "COMPLETED",
  ).length;

  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    buttons: AlertButton[];
  }>({ visible: false, title: "", message: "", buttons: [] });

  const [isModalVisible, setIsModalVisible] = useState(false);

  const [isStrictMode, setIsStrictMode] = useState<boolean>(
    () => storage.getBoolean("strict_mode") ?? false,
  );

  const [apps, setApps] = useState<BlockedApp[]>(() =>
    blockedAppsStorage.load(),
  );

  useFocusEffect(
    useCallback(() => {
      const value = storage.getBoolean("strict_mode") ?? false;
      setIsStrictMode(value);
      const value2 = blockedAppsStorage.load();
      setApps(value2);
    }, []),
  );

  const loadTasks = async () => {
    setLoading(true);
    try {
      const result = await getTasksForToday(db);
      setTasks(result);
      await syncBlockingState(db);
    } catch (error) {
      console.error("Błąd ładowania zadań z serwisu:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, []),
  );

  const updateStatus = async (fn: () => Promise<void>) => {
    try {
      await fn();
      await syncBlockingState(db);
      loadTasks();
    } catch (error) {
      console.error("Błąd przy aktualizacji statusu:", error);
    }
  };

  const handleTaskPress = async (task: TodayTask) => {
    if (task.currentStatus === "COMPLETED") return;
    const isProgressTask = task.hasProgress && task.progressTarget > 1;
    if (task.type === "MANUAL") {
      try {
        if (isProgressTask) {
          await incrementTaskProgress(db, task.historyId);
        } else {
          await markTaskCompleted(db, task.historyId);
        }
        await syncBlockingState(db);
        loadTasks();
      } catch (error) {
        console.error("Błąd przy aktualizacji statusu:", error);
      }
    } else {
      const photo = await ImagePicker.launchImageLibraryAsync({
        base64: true,
        quality: 0.7,
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        exif: true,
      });

      if (photo.canceled || !photo.assets?.[0]?.base64) return;

      const asset = photo.assets[0];
      const base64 = photo.assets[0].base64!;

      const photoId = getPhotoId(asset);

      if (usedPhotosStorage.wasUsedToday(photoId)) {
        setAlertConfig({
          visible: true,
          title: "That photo was already used",
          message:
            "Thist photo has already been used today for verifying another task. Please use a different photo.",
          buttons: [{ text: "OK" }],
        });
        return;
      }

      // Metadane EXIF
      const exif = asset.exif;
      console.log(exif?.DateTimeOriginal);

      const rawDate = exif?.DateTimeOriginal ?? exif?.DateTime;
      var isToday = false;

      if (!rawDate) {
        console.log(
          "⚠️ Brak daty EXIF — prawdopodobnie screenshot lub PNG bez metadanych",
        );
        const info = await FileSystem.getInfoAsync(asset.uri);
        if (info.exists) {
          const fallbackDate = new Date(info.modificationTime * 1000);
          const today = new Date();
          isToday = isSameDay(fallbackDate, today);
        }
      } else {
        const photoDate = parseExifDate(rawDate);

        if (!photoDate) {
          console.log("❌ Nie udało się sparsować daty EXIF:", rawDate);
        } else {
          const today = new Date();
          isToday = isSameDay(photoDate, today);
        }
      }

      if (isToday) {
        await updateStatus(() =>
          markTaskVerificationPending(db, task.historyId),
        );

        try {
          const result = await verifyTaskWithAI(
            base64,
            task.aiPrompt ?? "",
            task.referenceImageUri,
          );

          console.log("✅ AI Response:", JSON.stringify(result, null, 2));
          if (result.verified) {
            usedPhotosStorage.markAsUsed(photoId);
            if (isProgressTask) {
              await incrementTaskProgress(db, task.historyId);
              await syncBlockingState(db);
              loadTasks();
            } else {
              await updateStatus(() => markTaskCompleted(db, task.historyId));
              await syncBlockingState(db);
              loadTasks();
            }
          } else {
            await updateStatus(() => markTaskFailed(db, task.historyId));
            setAlertConfig({
              visible: true,
              title: "Task verification failed",
              message:
                "You can try again or skip this task. Reason: " + result.reason,
              buttons: [{ text: "OK" }],
            });
          }
        } catch (error) {
          console.error("❌ AI Error:", error);
          const message =
            error instanceof Error ? error.message : "Nieznany błąd";

          await updateStatus(() => markTaskFailed(db, task.historyId));

          if (message.includes("Nieprawidłowy klucz API")) {
            setAlertConfig({
              visible: true,
              title: "Api key error",
              message:
                "Your API key is invalid. Go to settings and enter a valid key.",
              buttons: [
                { text: "Cancel", style: "cancel" },
                { text: "Settings", onPress: () => router.push("/settings") },
              ],
            });
            return;
          }

          const isServerError =
            message.includes("502") || message.includes("503");

          setAlertConfig({
            visible: true,
            title: "AI Server Error",
            message: isServerError
              ? "Serwer AI jest chwilowo niedostępny. Spróbuj ponownie za chwilę."
              : message,
            buttons: [{ text: "OK", style: "cancel" }],
          });
        }
      } else {
        setAlertConfig({
          visible: true,
          title: "Invalid screenshot",
          message:
            "The uploaded screenshot is not from today. Please upload a valid screenshot taken today.",
          buttons: [{ text: "OK" }],
        });
      }
    }
  };

  const handleSkipTaskPress = async (task: TodayTask) => {
    if (task.currentStatus === "COMPLETED") return;
    try {
      await markTaskSkipped(db, task.historyId);
      await syncBlockingState(db);
      await loadTasks();
    } catch (error) {
      console.error("Błąd przy aktualizacji statusu:", error);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bg px-4 pt-4 text-ink">
      <View className="flex-1 bg-bg text-white">
        <Text className="flex text-white text-3xl font-bold">Good Morning</Text>
        <Text className="text-ink-muted">
          {dayName}, {monthName} {now.getDate()}
        </Text>
        <ProgressComponent
          className="mt-6 mb-4"
          appsRemaining={tasks.length - completedCount}
          tasksDone={completedCount}
          totalTasks={tasks.length}
        />
        <View className="flex-row gap-2">
          <TaskComponent width={"32%"} taskCount={tasks.length} />
          <TaskComponent
            width={"32%"}
            taskCount={completedCount}
            numberClassName="text-blue-500"
            text="DONE"
            subtext="veryfied"
          />
          <TaskComponent
            width={"32%"}
            taskCount={apps.length}
            numberClassName="text-red-600"
            text="Blocked"
            subtext="apps"
          />
        </View>
        <Text className="flex text-ink-muted mt-5 ml-1 font-bold text-lg uppercase">
          Daily Tasks
        </Text>
        <View className="flex border border-border rounded-lg w-full p-1 bg-surface">
          {tasks.length === 0 ? (
            <Text className="flex text-ink p-1 px-2">No task for today</Text>
          ) : (
            tasks.map((task, index) => {
              const isCompleted = task.currentStatus === "COMPLETED";
              const isSkipped = task.currentStatus === "SKIPPED";
              const isPending = task.currentStatus === "PENDING_VERIFICATION";
              const isFailed = task.currentStatus === "FAILED";
              const isDone = isCompleted || isSkipped;

              const isProgressTask =
                task.hasProgress && task.progressTarget > 1;
              const progressCount = task.progressCount ?? 0;
              const progressTarget = task.progressTarget ?? 1;
              const progressPercent = Math.min(
                progressCount / progressTarget,
                1,
              );

              return (
                <View
                  key={task.historyId}
                  className={`${index !== 0 ? "border-t border-border" : ""} w-full px-2 py-2 ${isDone ? "opacity-60" : ""}`}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1 flex-row items-center mr-2 min-w-0">
                      <View className="border rounded-sm p-1 border-border bg-primary shrink-0">
                        <Shield size={20} color={"#000000"} />
                      </View>
                      <Text
                        numberOfLines={2}
                        className={`ml-2 text-md flex-1 ${isCompleted ? "text-gray-500 line-through" : "text-ink"}`}
                      >
                        {task.title}
                      </Text>
                    </View>

                    {!isDone && !isPending && (
                      <AppButton
                        variant="default"
                        adjustsFontSizeToFit
                        numberOfLines={1}
                        className="shrink-0"
                        text={
                          isProgressTask && task.type === "MANUAL"
                            ? progressCount === 0
                              ? "Start"
                              : "+1"
                            : task.type === "AI_VERIFIED"
                              ? "Verify & unlock"
                              : "Mark Done"
                        }
                        icon={
                          isProgressTask && task.type === "MANUAL" ? (
                            progressCount === 0 ? (
                              <CheckIcon size={16} color={c.text} />
                            ) : (
                              <PlusIcon size={16} color={c.text} />
                            )
                          ) : task.type === "AI_VERIFIED" ? (
                            <ShieldCheck size={16} color={c.text} />
                          ) : (
                            <CheckIcon size={16} color={c.text} />
                          )
                        }
                        onPress={() => {
                          setSelectedTask(task);
                          setIsModalVisible(true);
                        }}
                      />
                    )}
                  </View>

                  <View className="ml-9 mt-1">
                    <View className="flex-row items-center flex-wrap gap-1">
                      {task.type === "AI_VERIFIED" ? (
                        <StatusBadge
                          variant="primary"
                          text="screenshot"
                          icon={<Camera size={14} color={c.primaryHex} />}
                        />
                      ) : (
                        <StatusBadge
                          variant="zinc"
                          text="manual"
                          icon={
                            <SquareCheckBigIcon size={14} color={"#a1a1aa"} />
                          }
                        />
                      )}

                      {isProgressTask && !isDone && !isPending ? (
                        <StatusBadge
                          variant="zinc"
                          text={`${progressCount}/${progressTarget}`}
                          icon={<Repeat size={14} color={"#a1a1aa"} />}
                        />
                      ) : null}

                      {isCompleted && (
                        <StatusBadge
                          variant="zinc"
                          text="Done"
                          icon={<CheckIcon size={14} color={c.success} />}
                        />
                      )}

                      {isSkipped && (
                        <StatusBadge
                          variant="zinc"
                          text="Skipped"
                          icon={<XIcon size={14} color={c.error} />}
                        />
                      )}
                      {isPending && (
                        <StatusBadge
                          variant="zinc"
                          text="Pending"
                          icon={<Clock size={14} color={c.warning} />}
                        />
                      )}
                      {isFailed && (
                        <StatusBadge
                          variant="zinc"
                          text="Failed"
                          icon={<XIcon size={14} color={c.error} />}
                        />
                      )}
                    </View>
                  </View>
                </View>
              );
            })
          )}
          {loading && (
            <Text className="flex text-ink p-1 px-2">Loading...</Text>
          )}
        </View>
        {/*
        <Button
          title="TEST: Zablokuj przeglądarkę"
          onPress={async () => {
            await appBlockerService.setBlockedApps(["com.android.chrome"]);
            await appBlockerService.setBlockingEnabled(true);
            console.log("Blokowanie włączone");
          }}
        />
        <Button
          title="TEST: Wyłącz blokowanie"
          onPress={() => appBlockerService.setBlockingEnabled(false)}
        /> */}
      </View>
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <TouchableOpacity
          className="flex-1 justify-end bg-black/10"
          activeOpacity={1}
          onPress={() => setIsModalVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            className="bg-neutral-900 rounded-t-3xl p-6 border-t border-neutral-800 max-h-[90%]"
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="flex-row justify-between items-center mb-6">
                <Text className="text-xl font-bold text-ink">
                  Complite task
                </Text>
                <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                  <Feather name="x" size={24} color="#9ca3af" />
                </TouchableOpacity>
              </View>
              <View className="flex w-full flex-row">
                <TouchableOpacity
                  className="flex w-[45%] mx-auto bg-primary rounded-xl py-4 items-center mt-4"
                  onPress={async () => {
                    if (selectedTask) {
                      await handleTaskPress(selectedTask);
                      setIsModalVisible(false);
                    }
                  }}
                >
                  <Text className="text-black font-bold text-lg">
                    Mark Done
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  disabled={isStrictMode}
                  className={`flex w-[45%] mx-auto bg-surface-2 text-primary border border-primary rounded-xl py-4 items-center mt-4 ${isStrictMode ? "opacity-50" : ""}`}
                  onPress={async () => {
                    if (selectedTask) {
                      await handleSkipTaskPress(selectedTask);
                      setIsModalVisible(false);
                    }
                  }}
                >
                  <Text className="text-primary font-bold text-lg">Skip</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
      <CustomAlert
        {...alertConfig}
        onDismiss={() =>
          setAlertConfig((prev) => ({ ...prev, visible: false }))
        }
      />
    </SafeAreaView>
  );
}
