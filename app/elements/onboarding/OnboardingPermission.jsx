import { appBlockerService } from "@/src/native/appBlocker";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const OnboardingPermissionScreen = () => {
  const [isPressed, setIsPressed] = useState(false);
  return (
    <SafeAreaView className="flex-1 bg-neutral-950">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Górna sekcja z ikoną i nagłówkami */}
        <View className="items-center px-6 pt-16 pb-10">
          {/* Główna ikona (Kłódka na zielonym tle) */}
          <View className="w-24 h-24 bg-primary rounded-2xl items-center justify-center mb-6 shadow-[0_0_30px_rgba(163,230,53,0.3)]">
            <Feather name="lock" size={40} color="#000" />
          </View>

          {/* Główny tytuł */}
          <Text className="text-white text-3xl font-bold text-center">
            No proof,
          </Text>
          <Text className="text-primary text-3xl font-bold text-center mb-6">
            no TikTok.
          </Text>

          {/* Podtytuł */}
          <Text className="text-gray-400 text-base text-center leading-6 px-4">
            Finish your daily tasks first. Then unlock everything you love.
          </Text>
        </View>

        {/* Sekcja kroków (Karty) */}
        <View className="px-6 space-y-3 flex-1 justify-start items-center pb-8">
          <TouchableOpacity
            className="flex-row w-[90%] items-center justify-center text-ink rounded-2xl border-primary p-4 mb-3 border text-center"
            onPress={() => {
              appBlockerService.openAccessibilitySettings() &&
                setIsPressed(true);
            }}
          >
            <Text className="text-ink text-lg">Open Accessibility</Text>
          </TouchableOpacity>
          <Text className="text-ink-muted text-base px-5 mt-2">
            We need this permission to block TikTok and other apps while you’re
            completing your tasks. Don’t worry, you can always change this in
            your settings.
          </Text>
        </View>
      </ScrollView>

      <View className="px-6 pb-8 pt-4 bg-neutral-950">
        <TouchableOpacity
          disabled={!isPressed}
          onPress={() => router.push("./OnboardingTheme")}
          className={`w-full bg-primary rounded-2xl py-4 flex-row justify-center items-center  ${isPressed ? "opacity-100" : "opacity-50"}`}
          activeOpacity={0.8}
        >
          <Text className="text-black font-bold text-lg mr-2">Next</Text>
          <Feather name="arrow-right" size={20} color="#000" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default OnboardingPermissionScreen;
