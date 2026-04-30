import CustomAlert, { AlertButton } from "@/components/CustomAlert";
import {
  addTask,
  deactivateTask,
  getTasksForToday,
} from "@/src/database/taskService";
import { RecurrenceType, TaskType, TodayTask } from "@/src/database/types";
import { Feather } from "@expo/vector-icons";
import { useSQLiteContext } from "expo-sqlite";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// NOWE IMPORTY:
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";

const Tasks = () => {
  const db = useSQLiteContext();
  const [tasks, setTasks] = useState<TodayTask[]>([]);
  const [loading, setLoading] = useState(true);

  // --- STANY MODALA ---
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");

  // Stany weryfikacji AI
  const [taskType, setTaskType] = useState<TaskType>("MANUAL");
  const [aiPrompt, setAiPrompt] = useState("");
  const [referenceImageUri, setReferenceImageUri] = useState<string | null>(
    null,
  );

  // Stany Harmonogramu (Recurrence)
  const [recurrence, setRecurrence] = useState<RecurrenceType>("ALWAYS");

  // Daty - domyślnie dzisiaj
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    buttons: AlertButton[];
  }>({
    visible: false,
    title: "",
    message: "",
    buttons: [],
  });
  // Sterowanie widocznością systemowych pickerów daty
  const [showPicker, setShowPicker] = useState<"START" | "END" | null>(null);

  const loadTasks = async () => {
    try {
      const result = await getTasksForToday(db);
      setTasks(result);
    } catch (error) {
      console.error("Błąd ładowania zadań z serwisu:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // --- OBSŁUGA ZDJĘĆ Z GALERII ---
  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        "Permission needed",
        "We need access to your gallery to pick an image.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setReferenceImageUri(result.assets[0].uri);
    }
  };

  // --- ZAPIS ZADANIA ---
  const handleSaveTask = async () => {
    if (!taskTitle.trim()) {
      Alert.alert("Error", "Task title cannot be empty!");
      return;
    }

    if (taskType === "AI_VERIFIED" && !aiPrompt.trim()) {
      Alert.alert(
        "Error",
        "AI Verified tasks require instructions (AI Prompt).",
      );
      return;
    }

    if (recurrence === "DATE_RANGE" && startDate > endDate) {
      Alert.alert("Error", "End date cannot be earlier than start date.");
      return;
    }

    try {
      await addTask(db, {
        title: taskTitle,
        description: taskDesc,
        type: taskType,
        recurrence: recurrence,

        // Formatujemy daty do YYYY-MM-DD dla bazy SQLite
        startDate:
          recurrence === "DATE_RANGE"
            ? startDate.toISOString().split("T")[0]
            : undefined,
        endDate:
          recurrence === "DATE_RANGE"
            ? endDate.toISOString().split("T")[0]
            : undefined,

        aiPrompt: taskType === "AI_VERIFIED" ? aiPrompt : undefined,
        referenceImageUri:
          taskType === "AI_VERIFIED" && referenceImageUri
            ? referenceImageUri
            : undefined,
        allowSkip: false,
      });

      // Czyszczenie formularza i zamknięcie modala
      setIsModalVisible(false);
      resetForm();
      loadTasks();
    } catch (error) {
      console.error("Błąd dodawania zadania:", error);
      Alert.alert("Error", "Failed to save the task.");
    }
  };

  const deleteTask = (taskId: number) => {
    setAlertConfig({
      visible: true,
      title: "Delete Task",
      message:
        "Are you sure you want to delete this task? Past history will be kept.",
      buttons: [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deactivateTask(db, taskId);
            await loadTasks();
          },
        },
      ],
    });
  };

  const resetForm = () => {
    setTaskTitle("");
    setTaskDesc("");
    setTaskType("MANUAL");
    setAiPrompt("");
    setReferenceImageUri(null);
    setRecurrence("ALWAYS");
    setStartDate(new Date());
    setEndDate(new Date());
  };

  const toggleComplete = (id: any) => {};

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="px-5 pt-6 pb-4">
        <Text className="text-ink text-3xl font-bold mb-1">Tasks</Text>
        <Text className="text-ink-muted text-sm">Your tasks to complete</Text>
      </View>

      {/* Przycisk otwierający Modal na liście */}
      <View className="px-5 mb-6 pt-4">
        <TouchableOpacity
          onPress={() => setIsModalVisible(true)}
          className="flex-row items-center bg-neutral-900 rounded-xl px-4 py-3 border border-neutral-800"
        >
          <Feather name="plus-circle" size={20} color="#9ca3af" />
          <Text className="text-ink-muted ml-3 text-base">
            Add a new task...
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
        {tasks.map((task) => {
          const isCompleted = task.currentStatus === "COMPLETED";
          return (
            <View
              key={task.historyId} // Używaj historyId jako klucza!
              className={`flex-row items-center p-4 rounded-xl mb-3 border ${
                isCompleted ? "border-primary opacity-60" : "border-border"
              }`}
            >
              {/* Checkbox */}
              <TouchableOpacity
                onPress={() => toggleComplete(task.id)}
                className={`w-6 h-6 rounded-xl border mr-3 items-center justify-center ${
                  isCompleted ? "bg-primary border-primary" : "border-ink-muted"
                }`}
              >
                {isCompleted && <Feather name="check" size={14} color="#000" />}
              </TouchableOpacity>

              {/* Task Info */}
              <View className="flex-1">
                <Text
                  className={`text-base ${
                    isCompleted
                      ? "text-gray-500 line-through"
                      : "text-ink font-medium"
                  }`}
                >
                  {task.title}
                </Text>
                <View className="flex-row items-center mt-1">
                  <View className="w-2 h-2 rounded-full bg-neutral-700 mr-1.5" />
                  <Text className={`text-xs text-ink-muted`}>{task.type}</Text>
                </View>
              </View>

              <View className="flex-row items-center gap-2">
                <TouchableOpacity
                  onPress={() => deleteTask(task.id)}
                  className="p-2 bg-red-500/10 rounded-lg"
                >
                  <Feather name="trash-2" size={16} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* --- MODAL DODAWANIA ZADANIA --- */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <TouchableOpacity
          className="flex-1 justify-end bg-black/70"
          activeOpacity={1}
          onPress={() => setIsModalVisible(false)} // Zamknięcie po kliknięciu w tło
        >
          <TouchableOpacity
            activeOpacity={1}
            className="bg-neutral-900 rounded-t-3xl p-6 border-t border-neutral-800 max-h-[90%]"
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="flex-row justify-between items-center mb-6">
                <Text className="text-xl font-bold text-ink">
                  Create New Task
                </Text>
                <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                  <Feather name="x" size={24} color="#9ca3af" />
                </TouchableOpacity>
              </View>

              {/* Tytuł i Opis */}
              <Text className="text-ink-muted mb-2 ml-1 text-sm">
                Task Name
              </Text>
              <TextInput
                className="bg-black text-ink px-4 py-3 rounded-xl border border-neutral-800 mb-4"
                placeholder="e.g. Read a book"
                placeholderTextColor="#6b7280"
                value={taskTitle}
                onChangeText={setTaskTitle}
              />

              <Text className="text-ink-muted mb-2 ml-1 text-sm">
                Description (Optional)
              </Text>
              <TextInput
                className="bg-black text-ink px-4 py-3 rounded-xl border border-neutral-800 mb-6"
                placeholder="e.g. Read at least 15 pages"
                placeholderTextColor="#6b7280"
                value={taskDesc}
                onChangeText={setTaskDesc}
              />

              {/* --- SEKCJA: HARMONOGRAM (RECURRENCE) --- */}
              <Text className="text-ink-muted mb-2 ml-1 text-sm">Schedule</Text>
              <View className="flex-row gap-3 mb-4">
                <TouchableOpacity
                  onPress={() => setRecurrence("ALWAYS")}
                  className={`flex-1 py-3 rounded-xl border items-center ${
                    recurrence === "ALWAYS"
                      ? "bg-primary border-primary"
                      : "bg-black border-neutral-800"
                  }`}
                >
                  <Text
                    className={`font-semibold ${recurrence === "ALWAYS" ? "text-black" : "text-ink"}`}
                  >
                    Everyday
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setRecurrence("DATE_RANGE")}
                  className={`flex-1 py-3 rounded-xl border items-center ${
                    recurrence === "DATE_RANGE"
                      ? "bg-primary border-primary"
                      : "bg-black border-neutral-800"
                  }`}
                >
                  <Text
                    className={`font-semibold ${recurrence === "DATE_RANGE" ? "text-black" : "text-ink"}`}
                  >
                    Specific Dates
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Wybór dat (Pojawia się tylko gdy wybrano DATE_RANGE) */}
              {recurrence === "DATE_RANGE" && (
                <View className="flex-row gap-3 mb-6">
                  <View className="flex-1">
                    <Text className="text-ink-muted mb-1 text-xs">
                      Start Date
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowPicker("START")}
                      className="bg-black py-3 rounded-xl border border-neutral-800 items-center"
                    >
                      <Text className="text-ink">
                        {startDate.toLocaleDateString()}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View className="flex-1">
                    <Text className="text-ink-muted mb-1 text-xs">
                      End Date
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowPicker("END")}
                      className="bg-black py-3 rounded-xl border border-neutral-800 items-center"
                    >
                      <Text className="text-ink">
                        {endDate.toLocaleDateString()}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* --- SEKCJA: WERYFIKACJA (AI vs MANUAL) --- */}
              <Text className="text-ink-muted mb-2 ml-1 text-sm mt-2">
                Verification Type
              </Text>
              <View className="flex-row gap-3 mb-4">
                <TouchableOpacity
                  onPress={() => setTaskType("MANUAL")}
                  className={`flex-1 py-3 rounded-xl border items-center ${
                    taskType === "MANUAL"
                      ? "bg-primary border-primary"
                      : "bg-black border-neutral-800"
                  }`}
                >
                  <Text
                    className={`font-semibold ${taskType === "MANUAL" ? "text-black" : "text-ink"}`}
                  >
                    Manual
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setTaskType("AI_VERIFIED")}
                  className={`flex-1 py-3 rounded-xl border items-center ${
                    taskType === "AI_VERIFIED"
                      ? "bg-primary border-primary"
                      : "bg-black border-neutral-800"
                  }`}
                >
                  <Text
                    className={`font-semibold ${taskType === "AI_VERIFIED" ? "text-black" : "text-ink"}`}
                  >
                    AI Verified
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Pola dla AI (Pojawiają się tylko, gdy wybrano AI_VERIFIED) */}
              {taskType === "AI_VERIFIED" && (
                <View className="mb-6 bg-neutral-800/30 p-4 rounded-xl border border-neutral-800">
                  <Text className="text-ink-muted mb-2 text-sm">
                    Instructions for AI (Prompt)
                  </Text>
                  <TextInput
                    className="bg-black text-ink px-4 py-3 rounded-xl border border-neutral-800 mb-4"
                    placeholder="e.g. Check if the notes are handwritten..."
                    placeholderTextColor="#6b7280"
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                    value={aiPrompt}
                    onChangeText={setAiPrompt}
                  />

                  <Text className="text-ink-muted mb-2 text-sm">
                    Reference Image (Optional)
                  </Text>
                  {referenceImageUri ? (
                    <View className="relative">
                      <Image
                        source={{ uri: referenceImageUri }}
                        style={{
                          width: "100%",
                          height: 150,
                          borderRadius: 12,
                          borderWidth: 1,
                          borderColor: "#374151",
                        }}
                      />
                      <TouchableOpacity
                        className="absolute top-2 right-2 bg-black/60 p-2 rounded-full"
                        onPress={() => setReferenceImageUri(null)}
                      >
                        <Feather name="trash-2" size={16} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={pickImage}
                      className="bg-black border border-neutral-800 border-dashed rounded-xl h-32 items-center justify-center"
                    >
                      <Feather name="image" size={32} color="#6b7280" />
                      <Text className="text-ink-muted mt-2 text-sm">
                        Tap to upload reference image
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {/* Przycisk Zapisz na samym dole scrollview */}
              <TouchableOpacity
                onPress={handleSaveTask}
                className="bg-primary rounded-xl py-4 items-center mt-4 mb-8"
              >
                <Text
                  className="text-black font-bold text-lg"
                  numberOfLines={1}
                >
                  Add Task
                </Text>
              </TouchableOpacity>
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

      {/* Native Date Picker Component */}
      {showPicker && (
        <DateTimePicker
          value={showPicker === "START" ? startDate : endDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowPicker(null); // Zamknij picker niezależnie od tego czy user kliknął OK czy Anuluj
            if (selectedDate) {
              if (showPicker === "START") setStartDate(selectedDate);
              if (showPicker === "END") setEndDate(selectedDate);
            }
          }}
        />
      )}
    </SafeAreaView>
  );
};

export default Tasks;
