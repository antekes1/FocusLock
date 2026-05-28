import { AISettingsCard } from "@/components/AIPicker";
import Toggle from "@/components/inAppWidgets/Toogle";
import { ThemeKey, useTheme } from "@/src/themes/ThemeContext";
import { clearPin, savePin, verifyPin } from "@/src/utils/pinService";
import { storage } from "@/src/utils/storage";
import { Check, ChevronRight, X } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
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
    descr: "Cool cyan. Clean and refreshing",
    theme: "c",
  },
  {
    name: "Lime",
    color: "bg-[#84CC16]",
    descr: "Fresh lime. Vibrant and energetic",
    theme: "d",
  },
];

const settings = () => {
  const { themeKey, setTheme, theme } = useTheme();
  const c = theme.colors;

  const [strickModeEnabled, setStrickModeEnabled] = useState<boolean>(
    () => storage.getBoolean("strict_mode") ?? false,
  );

  const [carryOverBlockEnabled, setCarryOverBlockEnabled] = useState<boolean>();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verifyError2, setVerifyError2] = useState("");

  const [isVerifyModalVisible, setIsVerifyModalVisible] = useState(false);
  const [verifyPassword, setVerifyPassword] = useState("");
  const [verifyError, setVerifyError] = useState("");

  const [isModalVisible2, setIsModalVisible2] = useState(false);

  // Animacja przesunięcia sheetu
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", (e) => {
      Animated.timing(translateY, {
        toValue: -e.endCoordinates.height,
        duration: 250,
        useNativeDriver: true,
      }).start();
    });

    const hide = Keyboard.addListener("keyboardDidHide", () => {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const closeModal = () => {
    Keyboard.dismiss();
    setIsModalVisible(false);
    setPassword("");
    setConfirmPassword("");
  };

  const toggleStrickMode = async (value: boolean) => {
    if (value) {
      if (password.length < 4) {
        setVerifyError2("PIN must be at least 4 characters");
        return;
      }
      if (password !== confirmPassword) {
        setVerifyError2("PINs do not match");
        return;
      }

      await savePin(password);
      setVerifyError2("");
      setStrickModeEnabled(true);
      storage.set("strict_mode", true);
      closeModal();
    } else {
      await clearPin();
      setStrickModeEnabled(false);
      storage.set("strict_mode", false);
    }
  };

  const handleDisableStrictMode = async () => {
    const valid = await verifyPin(verifyPassword);
    if (!valid) {
      setVerifyError("Incorrect PIN");
      return;
    }
    await clearPin();
    setStrickModeEnabled(false);
    storage.set("strict_mode", false);
    setVerifyPassword("");
    setVerifyError("");
    setIsVerifyModalVisible(false);
  };

  const closeVerifyModal = () => {
    Keyboard.dismiss();
    setVerifyPassword("");
    setVerifyError("");
    setIsVerifyModalVisible(false);
  };

  const toogleStirckModeButton = () => {
    if (!strickModeEnabled) {
      setIsModalVisible(true);
    } else {
      setIsVerifyModalVisible(true);
    }
  };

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
            <Toggle
              value={strickModeEnabled}
              onPress={() => toogleStirckModeButton()}
            />
          </View>
          <View className="h-[1px] bg-ink-muted w-full my-1" />
          <View className="flex flex-row justify-between items-center my-2">
            <View>
              <Text className="text-ink">Carry over block</Text>
              <Text className="text-ink-muted">Block continous next day</Text>
            </View>
            <Toggle
              value={carryOverBlockEnabled}
              onPress={() => setCarryOverBlockEnabled(!carryOverBlockEnabled)}
            />
          </View>
        </ScrollView>

        <Text className="flex text-xs ml-1 tracking-widest text-ink-faint uppercase mt-4">
          AI
        </Text>
        <ScrollView className="flex flex-col rounded-lg border border-border p-2 px-4 bg-surface">
          <TouchableOpacity
            onPress={() => setIsModalVisible2(true)}
            className="flex flex-row justify-between items-center my-2"
          >
            <View>
              <Text className="text-ink">Set API Key</Text>
              <Text className="text-ink-muted">
                Enter your API key for AI integration
              </Text>
            </View>
            <ChevronRight size={20} className="flex" color={c.text} />
          </TouchableOpacity>
        </ScrollView>

        <Modal
          transparent
          animationType="fade"
          visible={isModalVisible2}
          onRequestClose={() => setIsModalVisible2(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setIsModalVisible2(false)}
            className="flex-1 justify-center items-center bg-black/70 px-6"
          >
            <TouchableOpacity
              activeOpacity={1}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-lg"
            >
              <AISettingsCard />
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

        <Modal
          visible={isModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={closeModal}
        >
          {/* Tło */}
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={closeModal}
          />

          {/* Sheet z animacją */}
          <Animated.View
            style={{ transform: [{ translateY }] }}
            className="bg-neutral-900 rounded-t-3xl p-6 border-t border-neutral-800"
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Nagłówek */}
              <View className="flex-row justify-between items-center mb-6">
                <Text className="text-xl font-bold text-ink">
                  Set PIN for Strict Mode
                </Text>
                <TouchableOpacity onPress={closeModal}>
                  <X size={24} color="#9ca3af" />
                </TouchableOpacity>
              </View>

              {/* Pola */}
              <View className="flex w-full flex-col">
                <Text className="text-ink-muted ml-2">Enter new PIN</Text>
                <View className="flex-row items-center ml-1 mt-1 border border-zinc-700 bg-zinc-800/50 rounded-md">
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={hidden}
                    placeholder="password"
                    placeholderTextColor="#aaa"
                    className="flex-1 p-2 px-4 text-white"
                  />
                  <TouchableOpacity
                    onPress={() => setHidden((prev) => !prev)}
                    className="px-3"
                  >
                    <Text className="text-zinc-300">
                      {hidden ? "Show" : "Hide"}
                    </Text>
                  </TouchableOpacity>
                </View>
                <Text className="text-ink-muted ml-2 mt-3">
                  Confirm new PIN
                </Text>
                <TextInput
                  secureTextEntry={true}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  className="ml-1 mt-1 flex-1 px-4 rounded-md border border-zinc-700 bg-zinc-800/50 p-2 text-white"
                />
                {verifyError2 !== "" && (
                  <Text className="text-red-400 ml-2 mt-2">{verifyError2}</Text>
                )}
                <TouchableOpacity
                  onPress={() => toggleStrickMode(true)}
                  className="mt-4 px-4 mb-6 rounded-lg bg-primary py-2 items-center"
                >
                  <Text className="text-white font-medium">Set PIN</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Animated.View>
        </Modal>

        <Modal
          visible={isVerifyModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={closeVerifyModal}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={closeVerifyModal}
          />

          <Animated.View
            style={{ transform: [{ translateY }] }}
            className="bg-neutral-900 rounded-t-3xl p-6 border-t border-neutral-800"
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View className="flex-row justify-between items-center mb-6">
                <Text className="text-xl font-bold text-ink">
                  Disable Strict Mode
                </Text>
                <TouchableOpacity onPress={closeVerifyModal}>
                  <X size={24} color="#9ca3af" />
                </TouchableOpacity>
              </View>

              <Text className="text-ink-muted mb-4">
                Enter your PIN to disable Strict Mode.
              </Text>

              {/* Input */}
              <Text className="text-ink-muted ml-2">PIN</Text>
              <View className="flex-row items-center ml-1 mt-1 border border-zinc-700 bg-zinc-800/50 rounded-md">
                <TextInput
                  value={verifyPassword}
                  onChangeText={(t) => {
                    setVerifyPassword(t);
                    setVerifyError("");
                  }}
                  secureTextEntry={true}
                  placeholder="Enter PIN"
                  placeholderTextColor="#aaa"
                  className="flex-1 p-2 px-4 text-white"
                />
              </View>

              {/* Błąd */}
              {verifyError !== "" && (
                <Text className="text-red-400 ml-2 mt-2">{verifyError}</Text>
              )}

              {/* Przycisk */}
              <TouchableOpacity
                onPress={handleDisableStrictMode}
                className="mt-4 mb-6 rounded-lg bg-red-600 px-4 py-2 items-center"
              >
                <Text className="text-white font-medium">
                  Disable Strict Mode
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </Animated.View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

export default settings;
