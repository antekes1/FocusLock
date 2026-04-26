import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const initialTasks = [
  {
    id: "1",
    title: "Daily workout",
    type: "Health",
    typeColor: "text-emerald-400",
    completed: false,
  },
  {
    id: "2",
    title: "Buy groceries",
    type: "Personal",
    typeColor: "text-blue-400",
    completed: true,
  },
  {
    id: "3",
    title: "Finish project report",
    type: "Work",
    typeColor: "text-orange-400",
    completed: false,
  },
];

const Tasks = () => {
  const [tasks, setTasks] = useState(initialTasks);
  const [newTask, setNewTask] = useState("");

  const toggleComplete = (id: any) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const deleteTask = (id: any) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="px-5 pt-6 pb-4">
        <Text className="text-ink text-3xl font-bold mb-1">Tasks</Text>
        <Text className="text-ink-muted text-sm">Your tasks to complete</Text>
      </View>

      <View className="px-5 mb-6 flex-row items-center gap-3">
        <View className="flex-1 bg-neutral-900 rounded-xl px-4 py-1 border border-neutral-800">
          <TextInput
            className="text-ink placeholder:text-ink-muted"
            placeholder="Add a new task..."
            placeholderTextColor="#6b7280"
            value={newTask}
            onChangeText={setNewTask}
          />
        </View>
        <TouchableOpacity className="bg-primary rounded-xl p-3 items-center justify-center">
          <Feather name="plus" size={20} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
        {tasks.map((task) => (
          <View
            key={task.id}
            className={`flex-row items-center p-4 rounded-xl mb-3 border ${task.completed ? "border-primary opacity-60" : "border-border"}`}
          >
            {/* Checkbox */}
            <TouchableOpacity
              onPress={() => toggleComplete(task.id)}
              className={`w-6 h-6 rounded-xl border mr-3 items-center justify-center ${task.completed ? "bg-primary border-primary" : "border-ink-muted"}`}
            >
              {task.completed && (
                <Feather name="check" size={14} color="#000" />
              )}
            </TouchableOpacity>

            {/* Task Info */}
            <View className="flex-1">
              <Text
                className={`text-base ${task.completed ? "text-gray-500 line-through" : "text-ink font-medium"}`}
              >
                {task.title}
              </Text>
              <View className="flex-row items-center mt-1">
                <View className="w-2 h-2 rounded-full bg-neutral-700 mr-1.5" />
                <Text className={`text-xs ${task.typeColor}`}>{task.type}</Text>
              </View>
            </View>

            <View className="flex-row items-center gap-2">
              <TouchableOpacity className="p-2 bg-neutral-800 rounded-lg">
                <Feather name="edit-2" size={16} color="#9ca3af" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => deleteTask(task.id)}
                className="p-2 bg-red-500/10 rounded-lg"
              >
                <Feather name="trash-2" size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Tasks;
