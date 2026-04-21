import { Check } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, View } from "react-native";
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
];

const settings = () => {
  return (
    <SafeAreaView className="flex-1 bg-bg px-4 pt-4 text-ink">
      <View className="flex bg-bg text-white">
        <Text className="flex text-ink text-3xl font-bold">Settings</Text>
        <Text className="flex text-ink-muted">Appearance & security</Text>
        <Text></Text>
        <ScrollView className="flex rounded-lg border border-border p-2 px-4 bg-surface">
          {themes.map((theme) => (
            <View className="flex flex-row items-center">
              <View className="h-10 w-10 items-center justify-center rounded-md border border-zinc-700 bg-zinc-800/50">
                <View className={`h-5 w-5 rounded-full ${theme.color}`} />
              </View>
              <View className="flex flex-col p-4">
                <Text className="flex text-white">{theme.name}</Text>
                <Text className="flex text-ink-muted">{theme.descr}</Text>
              </View>
              <View className="flex ml-auto mr-5 h-5 w-5 items-center justify-center rounded-xl border border-primary bg-primary-dark">
                <Check size={15} color="white" strokeWidth={3} />
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default settings;
