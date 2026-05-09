import AppBlockerPicker from "@/components/appPicker";
import CustomAlert, { AlertButton } from "@/components/CustomAlert";
import Toggle from "@/components/inAppWidgets/Toogle";
import { appBlockerService } from "@/src/native/appBlocker";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BlockedApp, blockedAppsStorage, storage } from "@/src/utils/storage";

const Blocked = () => {
  const [pickerSelection, setPickerSelection] = useState<any[]>(() =>
    blockedAppsStorage.load().filter((a) => a.isBlocked),
  );
  const [apps, setApps] = useState<BlockedApp[]>(() =>
    blockedAppsStorage.load(),
  );
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    buttons: AlertButton[];
  }>({ visible: false, title: "", message: "", buttons: [] });

  const [isStrictMode, setIsStrictMode] = useState<boolean>(
    () => storage.getBoolean("strict_mode") ?? false,
  );

  useFocusEffect(
    useCallback(() => {
      const value = storage.getBoolean("strict_mode") ?? false;
      setIsStrictMode(value);

      const freshApps = blockedAppsStorage.load();
      setApps(freshApps);
      setPickerSelection(freshApps.filter((a) => a.isBlocked));
    }, []),
  );

  useEffect(() => {
    blockedAppsStorage.save(apps);

    const blockedPackages = apps
      .filter((a) => a.isBlocked)
      .map((a) => a.packageName);

    appBlockerService.setBlockedApps(blockedPackages);
  }, [apps]);

  const toggleBlock = (id: string) => {
    if (isStrictMode) {
      setAlertConfig({
        visible: true,
        title: "Delete App",
        message: "Strict mode is enabled. You can't delete app.",
        buttons: [{ text: "OK", style: "cancel" }],
      });
    } else {
      setApps((prev) =>
        prev.map((app) =>
          app.id === id ? { ...app, isBlocked: !app.isBlocked } : app,
        ),
      );
    }
  };

  const deleteApp = (id: string) => {
    if (isStrictMode) {
      setAlertConfig({
        visible: true,
        title: "Delete App",
        message: "Strict mode is enabled. You can't delete app.",
        buttons: [{ text: "OK", style: "cancel" }],
      });
    } else {
      setApps((prev) => prev.filter((app) => app.id !== id));
      setPickerSelection((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const handleAddApp = (app: any) => {
    setPickerSelection((prev) => [...prev, app]);

    // Dodaj do listy tylko jeśli jeszcze nie istnieje
    setApps((prev) => {
      if (prev.some((a) => a.id === app.id)) return prev;
      return [
        {
          id: app.id,
          label: app.label,
          packageName: app.packageName,
          color: app.color,
          isBlocked: true,
        },
        ...prev,
      ];
    });
  };

  const handleRemoveApp = (app: any) => {
    setPickerSelection((prev) => prev.filter((a) => a.id !== app.id));
    setApps((prev) => prev.filter((a) => a.id !== app.id));
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-950">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="px-5 pt-6 pb-4">
          <Text className="text-white text-3xl font-bold mb-1">Apps</Text>
          <Text className="text-gray-400 text-sm">
            Manage blocked applications
          </Text>
        </View>

        <AppBlockerPicker
          blockedApps={pickerSelection}
          onAddApp={handleAddApp}
          onRemoveApp={handleRemoveApp}
        />

        <ScrollView
          className="flex-1 px-5"
          showsVerticalScrollIndicator={false}
        >
          {apps.length === 0 ? (
            <View className="items-center mt-10 gap-3">
              <Feather name="shield-off" size={36} color="#4b5563" />
              <Text className="text-gray-500 text-sm">
                Brak zablokowanych aplikacji
              </Text>
            </View>
          ) : (
            apps.map((app) => (
              <View
                key={app.id}
                className="flex-row items-center bg-neutral-900 p-4 rounded-xl mb-3 border border-neutral-800"
              >
                <View
                  className="w-10 h-10 rounded-lg items-center justify-center mr-3"
                  style={{ backgroundColor: app.color + "33" }}
                >
                  <Text
                    style={{
                      color: app.color,
                      fontWeight: "700",
                      fontSize: 14,
                    }}
                  >
                    {app.label.slice(0, 2).toUpperCase()}
                  </Text>
                </View>

                <View className="flex-1">
                  <Text
                    className={`text-base font-medium ${app.isBlocked ? "text-white" : "text-gray-500"}`}
                  >
                    {app.label}
                  </Text>
                  <Text
                    className={`text-xs mt-0.5 ${app.isBlocked ? "text-green-400" : "text-gray-600"}`}
                  >
                    {app.isBlocked ? "Blocked" : "Allowed"}
                  </Text>
                </View>

                <View className="flex-row items-center gap-4">
                  <Toggle
                    value={app.isBlocked}
                    onPress={() => toggleBlock(app.id)}
                  />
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
            ))
          )}
          <View className="h-10" />
        </ScrollView>
        <CustomAlert
          {...alertConfig}
          onDismiss={() =>
            setAlertConfig((prev) => ({ ...prev, visible: false }))
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Blocked;
