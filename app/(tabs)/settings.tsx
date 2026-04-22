import Toggle from "@/components/inAppWidgets/Toogle";
import { ThemeKey, useTheme } from "@/src/themes/ThemeContext";
import { Check } from "lucide-react-native";
import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const themes = [
  {
    name: "Violet",
    color: "bg-[#a855f7]",
    descr: "Deep purple . AI Purple",
    theme: "a",
  },
  {
    name: "Amber",
    color: "bg-[#FCD34D]",
    descr: "Fire orange . Energetic",
    theme: "b",
  },
  {
    name: "Cyan",
    color: "bg-[#06B6D4]",
    descr: "Fire orange . Energetic",
    theme: "c",
  },
  {
    name: "Lime",
    color: "bg-[#84CC16]",
    descr: "Fire orange . Energetic",
    theme: "d",
  },
];

const settings = () => {
  const { themeKey, setTheme, theme } = useTheme();
  const c = theme.colors;

  const [enabled, setEnabled] = useState(true);

  return (
    <SafeAreaView className="flex-1 bg-bg px-4 pt-4 text-ink">
      <View className="flex bg-bg text-white">
        <Text className="flex text-ink text-3xl font-bold">Settings</Text>
        <Text className="flex text-ink-muted">Appearance & security</Text>
        <Text className="flex text-xs ml-1 tracking-widest text-ink-faint uppercase mt-2">
          apperance
        </Text>
        <ScrollView className="flex rounded-lg border border-border p-2 px-4 bg-surface">
          {themes.map((theme, index) => (
            <Pressable
              onPress={() => setTheme(theme.theme as ThemeKey)}
              key={theme.theme}
              className={`flex flex-row items-center ${index !== 0 && "border-t"} border-border`}
            >
              <View className="h-10 w-10 items-center justify-center rounded-md border border-zinc-700 bg-zinc-800/50">
                <View className={`h-5 w-5 rounded-full ${theme.color}`} />
              </View>
              <View className="flex flex-col p-4">
                <Text className="flex text-white">{theme.name}</Text>
                <Text className="flex text-ink-muted">{theme.descr}</Text>
              </View>
              {themeKey === theme.theme && (
                <View className="flex ml-auto mr-5 h-5 w-5 items-center justify-center rounded-xl border border-primary bg-primary-dark">
                  <Check size={15} color="white" strokeWidth={3} />
                </View>
              )}
            </Pressable>
          ))}
        </ScrollView>
        <Text className="flex text-xs ml-1 tracking-widest text-ink-faint uppercase mt-4">
          security
        </Text>
        <ScrollView className="flex flex-col rounded-lg border border-border p-2 px-4 bg-surface">
          <View className="flex flex-row justify-between items-center my-2">
            <View>
              <Text className="text-ink">Strict Mode</Text>
              <Text className="text-ink-muted">PIN required to skip tasks</Text>
            </View>
            <Toggle />
          </View>
          <View className="h-[1px] bg-ink-muted w-full my-1" />
          <View className="flex flex-row justify-between items-center my-2">
            <View>
              <Text className="text-ink">Carry over block</Text>
              <Text className="text-ink-muted">Block continous next day</Text>
            </View>
            <Toggle />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default settings;
