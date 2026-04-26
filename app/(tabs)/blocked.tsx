import Toggle from "@/components/inAppWidgets/Toogle";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const initialApps = [
  { id: "1", name: "Instagram", icon: "instagram", isBlocked: true },
  { id: "2", name: "TikTok", icon: "video", isBlocked: true },
  { id: "3", name: "YouTube", icon: "youtube", isBlocked: false },
  { id: "4", name: "Facebook", icon: "facebook", isBlocked: true },
];

const Blocked = () => {
  const [apps, setApps] = useState(initialApps);
  const [newAppName, setNewAppName] = useState("");

  const toggleBlock = (id: any) => {
    setApps(
      apps.map((app) =>
        app.id === id ? { ...app, isBlocked: !app.isBlocked } : app,
      ),
    );
  };

  const deleteApp = (id: any) => {
    setApps(apps.filter((app) => app.id !== id));
  };

  const addApp = () => {
    if (newAppName.trim().length === 0) return;

    const newApp = {
      id: Date.now().toString(),
      name: newAppName.trim(),
      icon: "smartphone",
      isBlocked: true,
    };

    setApps([newApp, ...apps]);
    setNewAppName("");
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-950">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* Header */}
        <View className="px-5 pt-6 pb-4">
          <Text className="text-white text-3xl font-bold mb-1">Apps</Text>
          <Text className="text-gray-400 text-sm">
            Manage blocked applications
          </Text>
        </View>

        {/* Add New App */}
        <View className="px-5 mb-6 flex-row items-center gap-3">
          <View className="flex-1 bg-neutral-900 rounded-xl px-4 py-3 border border-neutral-800 flex-row items-center">
            <Feather name="search" size={18} color="#6b7280" className="mr-2" />
            <TextInput
              className="flex-1 text-white ml-2 placeholder:text-gray-500"
              placeholder="Add app to block..."
              placeholderTextColor="#6b7280"
              value={newAppName}
              onChangeText={setNewAppName}
              onSubmitEditing={addApp}
            />
          </View>
        </View>

        {/* Blocked Apps List */}
        <ScrollView
          className="flex-1 px-5"
          showsVerticalScrollIndicator={false}
        >
          {apps.map((app) => (
            <View
              key={app.id}
              className="flex-row items-center bg-neutral-900 p-4 rounded-xl mb-3 border border-neutral-800"
            >
              {/* App Icon */}
              <View
                className={`w-10 h-10 rounded-lg items-center justify-center mr-3 ${app.isBlocked ? "bg-neutral-800" : "bg-neutral-800"}`}
              >
                <Feather
                  name={app.icon}
                  size={20}
                  color={app.isBlocked ? "#fff" : "#6b7280"}
                />
              </View>

              {/* App Info */}
              <View className="flex-1">
                <Text
                  className={`text-base font-medium ${app.isBlocked ? "text-white" : "text-gray-500"}`}
                >
                  {app.name}
                </Text>
                <Text
                  className={`text-xs mt-0.5 ${app.isBlocked ? "text-primary" : "text-gray-600"}`}
                >
                  {app.isBlocked ? "Blocked" : "Allowed"}
                </Text>
              </View>

              {/* Actions: Toggle & Delete */}
              <View className="flex-row items-center gap-4">
                {/* Custom Toggle Switch */}
                <Toggle onPress={() => toggleBlock(app.id)} />
                {/* Delete Button */}
                <TouchableOpacity
                  onPress={() => deleteApp(app.id)}
                  className="p-2"
                >
                  <Feather
                    name="trash-2"
                    size={18}
                    color="#ef4444"
                    opacity={0.8}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))}
          {/* Bottom spacing for scroll */}
          <View className="h-10" />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Blocked;
