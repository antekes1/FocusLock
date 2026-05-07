import { icons } from "@/constants/icons";
import { syncBlockingState } from "@/src/database/taskService";
import { appBlockerService } from "@/src/native/appBlocker";
import { blockedAppsStorage } from "@/src/utils/storage";
import { useTheme } from "@/themes";
import { Tabs } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import React, { useEffect } from "react";
import { Image, Text, View } from "react-native";

const TabIcon = ({ focused, icon, title }: any) => {
  const { theme } = useTheme();
  const c = theme.colors;
  if (focused) {
    return (
      <View className="flex-row items-center justify-center mt-4 px-5 py-2 rounded-full border border-primary-dark bg-primary/10 min-w-[90px]">
        <Image source={icon} tintColor={c.primary} className="w-5 h-5" />
        <Text className="ml-2 text-primary-light text-sm">{title}</Text>
      </View>
    );
  } else {
    return (
      <View className="size-full justify-center items-center mt-4 rounded-full">
        <Image source={icon} tintColor="#A8B5DB" className="size-5" />
      </View>
    );
  }
};

const _layout = () => {
  const { theme } = useTheme();
  const c = theme.colors;
  const db = useSQLiteContext();

  useEffect(() => {
    const savedApps = blockedAppsStorage.load();
    const packages = savedApps
      .filter((a) => a.isBlocked)
      .map((a) => a.packageName);
    appBlockerService.setBlockedApps(packages);

    syncBlockingState(db);
  }, []);

  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: false,
        tabBarItemStyle: {
          justifyContent: "center",
          alignItems: "center",
        },
        tabBarStyle: {
          justifyContent: "center",
          backgroundColor: c.surface,
          borderRadius: 999,
          marginHorizontal: 15,
          marginBottom: 36,
          height: 58,
          position: "absolute",
          borderWidth: 1,
          borderColor: c.border,
          elevation: 0,
          shadowOpacity: 0,
          paddingHorizontal: 20,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          headerShown: false,
          title: "Home",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={icons.home} title="Home" />
          ),
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: "Tasks",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              icon={icons.tasks || icons.home}
              title="Tasks"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="blocked"
        options={{
          title: "Apps",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              icon={icons.blocked || icons.home}
              title="Apps"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              icon={icons.history || icons.home}
              title="History"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              icon={icons.settings || icons.home}
              title="Settings"
            />
          ),
        }}
      />
    </Tabs>
  );
};

export default _layout;
