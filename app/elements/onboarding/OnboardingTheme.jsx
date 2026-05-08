import { useTheme } from "@/src/themes/ThemeContext";
import { getStorage } from "@/src/utils/storage";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const themes = [
  {
    name: "Violet",
    color: "bg-[#a855f7]",
    descr: "Deep purple • AI Purple",
    theme: "a",
  },
  {
    name: "Amber",
    color: "bg-[#f59e0b]",
    descr: "Fire orange • Energetic",
    theme: "b",
  },
  {
    name: "Cyan",
    color: "bg-[#06b6d4]",
    descr: "Cool blue • Focused",
    theme: "c",
  },
  {
    name: "Lime",
    color: "bg-[#84cc16]",
    descr: "Neon green • Default",
    theme: "d",
  },
];

const OnboardingTheme = () => {
  const { themeKey, setTheme, theme } = useTheme();
  const c = theme.colors;
  const router = useRouter();
  // const [themeKey, setTheme] = useState("d"); // Domyślnie wybrany motyw Lime

  const handleFinishOnboarding = () => {
    getStorage().set("hasSeenOnboarding", true);
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-950">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center px-6 pt-16 pb-6">
          {/* Główna ikona */}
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

        {/* Tytuł sekcji wyboru */}
        <View className="px-6 mb-3 mt-4">
          <Text className="text-white font-semibold text-lg">
            Choose your style
          </Text>
        </View>

        {/* Sekcja wyboru Theme'ów */}
        <View className="px-6 flex-1 pb-8">
          <View className="bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden">
            {themes.map((theme, index) => (
              <Pressable
                onPress={() => setTheme(theme.theme)}
                key={theme.theme}
                className={`flex-row items-center p-4 ${index !== 0 ? "border-t border-neutral-800" : ""}`}
              >
                {/* Kolorowy kwadrat */}
                <View className="h-12 w-12 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-800">
                  <View className={`h-6 w-6 rounded-full ${theme.color}`} />
                </View>

                {/* Teksty */}
                <View className="flex-1 px-4 justify-center">
                  <Text className="text-white text-base font-medium">
                    {theme.name}
                  </Text>
                  <Text className="text-gray-500 text-sm mt-0.5">
                    {theme.descr}
                  </Text>
                </View>

                {/* Checkbox (Aktywny stan) */}
                <View
                  className={`h-6 w-6 rounded-full border items-center justify-center ${
                    themeKey === theme.theme
                      ? "bg-primary border-primary" // Tu można wpiąć dynamiczny kolor z theme
                      : "border-neutral-600"
                  }`}
                >
                  {themeKey === theme.theme && (
                    // Używam Feather zamiast Check z lucide dla spójności, możesz podmienić na Check
                    <Feather name="check" size={14} color="#000" />
                  )}
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Dolny przycisk akcji */}
      <View className="px-6 pb-8 pt-4 bg-neutral-950">
        <TouchableOpacity
          onPress={() => {
            handleFinishOnboarding();
          }}
          className="w-full bg-primary rounded-2xl py-4 flex-row justify-center items-center"
          activeOpacity={0.8}
        >
          <Text className="text-black font-bold text-lg mr-2">Continue</Text>
          <Feather name="arrow-right" size={20} color="#000" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default OnboardingTheme;
