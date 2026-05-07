import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Onboarding = () => {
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
        <View className="px-6 space-y-3 flex-1 justify-center pb-8">
          {/* Krok 1 */}
          <View className="flex-row items-center bg-neutral-900 border border-neutral-800 rounded-2xl p-4 mb-3">
            <View className="w-8 h-8 rounded-lg bg-primary items-center justify-center mr-4">
              <Text className="text-black font-bold text-base">1</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white font-semibold text-base">
                Set your daily tasks
              </Text>
              <Text className="text-gray-500 text-sm mt-0.5">
                Exams, flashcards, side...
              </Text>
            </View>
          </View>

          {/* Krok 2 */}
          <View className="flex-row items-center bg-neutral-900 border border-neutral-800 rounded-2xl p-4 mb-3">
            <View className="w-8 h-8 rounded-lg bg-primary items-center justify-center mr-4">
              <Text className="text-black font-bold text-base">2</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white font-semibold text-base">
                Submit AI proof
              </Text>
              <Text className="text-gray-500 text-sm mt-0.5">
                Screenshot or own real photo
              </Text>
            </View>
          </View>

          {/* Krok 3 */}
          <View className="flex-row items-center bg-neutral-900 border border-neutral-800 rounded-2xl p-4 mb-3">
            <View className="w-8 h-8 rounded-lg bg-primary items-center justify-center mr-4">
              <Text className="text-black font-bold text-base">3</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white font-semibold text-base">
                Apps unlocked 🎉
              </Text>
              <Text className="text-gray-500 text-sm mt-0.5">
                Enjoy your free time
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="px-6 pb-8 pt-4 bg-neutral-950">
        <TouchableOpacity
          onPress={() => router.push("./OnboardingPermission")}
          className="w-full bg-primary rounded-2xl py-4 flex-row justify-center items-center"
          activeOpacity={0.8}
        >
          <Text className="text-black font-bold text-lg mr-2">Get started</Text>
          <Feather name="arrow-right" size={20} color="#000" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default Onboarding;
