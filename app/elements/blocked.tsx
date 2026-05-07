import { router } from "expo-router";
import { Lock } from "lucide-react-native";
import { Pressable, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BlockedScreen() {
  return (
    <SafeAreaView className="flex-1 bg-bg items-center justify-center px-6">
      <Lock size={64} color="white" className="flex text-white" />
      <lock width={64} height={64} className="flex text-white" />

      <Text className="text-ink text-2xl font-bold text-center mb-3 mt-10">
        Aplikacja zablokowana
      </Text>

      <Text className="text-ink-muted text-center text-base mb-10">
        Wykonaj swoje zadania, aby odblokować dostęp do aplikacji.
      </Text>

      <Pressable
        className="bg-primary px-8 py-4 rounded-2xl w-full items-center"
        onPress={() => router.replace("/(tabs)")}
      >
        <Text className="text-black font-bold text-base">Przejdź do zadań</Text>
      </Pressable>
    </SafeAreaView>
  );
}
