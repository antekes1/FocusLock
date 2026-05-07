import LockIcon from "@/assets/icons/lock.svg";
import { usePreventRemove } from "@react-navigation/native";
import { router, useNavigation } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BlockedScreen() {
  const navigation = useNavigation();
  const [blocked, setBlocked] = useState(true);

  usePreventRemove(blocked, () => {});

  const goToTasks = useCallback(() => {
    setBlocked(false);
    router.replace("/(tabs)");
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-bg items-center justify-center px-6">
      <LockIcon width={64} height={64} className="flex text-white" />

      <Text className="text-ink text-2xl font-bold text-center mb-3 mt-10">
        Aplikacja zablokowana
      </Text>

      <Text className="text-ink-muted text-center text-base mb-10">
        Wykonaj swoje zadania, aby odblokować dostęp do aplikacji.
      </Text>

      <Pressable
        className="bg-primary px-8 py-4 rounded-2xl w-full items-center"
        onPress={goToTasks}
      >
        <Text className="text-black font-bold text-base">Przejdź do zadań</Text>
      </Pressable>
    </SafeAreaView>
  );
}
