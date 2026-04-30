// src/components/inAppWidgets/AppToast.tsx
import React, { useEffect, useRef } from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";

import { AlertCircle, CheckCircle2, X, XCircle } from "lucide-react-native";

export type ToastType = "success" | "error" | "warning";

interface AppToastProps {
  visible: boolean;
  title: string;
  message: string;
  type?: ToastType; // NOWE
  onClose: () => void;
  duration?: number;
}

interface AppToastProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
  duration?: number;
}

export default function AppToast({
  visible,
  title,
  message,
  type = "success",
  onClose,
  duration = 3000,
}: AppToastProps) {
  // Do animacji Fade/Slide
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-20)).current;

  const getIcon = () => {
    switch (type) {
      case "error":
        return <XCircle size={24} color="#ef4444" />; // Czerwony
      case "warning":
        return <AlertCircle size={24} color="#f59e0b" />; // Żółty
      default:
        return <CheckCircle2 size={24} color="#10b981" />; // Zielony
    }
  };

  useEffect(() => {
    if (visible) {
      // Pojawienie się
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Automatyczne zniknięcie po czasie
      const timer = setTimeout(() => {
        closeToast();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  const closeToast = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -20,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose(); // Informujemy rodzica że animacja się skończyła
    });
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
      className="absolute top-12 left-4 right-4 z-50"
    >
      <View className="bg-[#121826] border border-[#1f2937] rounded-xl overflow-hidden shadow-2xl">
        <View className="flex-row items-center justify-between p-4">
          <View className="flex-row items-center gap-3">
            {getIcon()}
            <Text className="text-white font-bold text-lg">{title}</Text>
          </View>

          <TouchableOpacity onPress={closeToast} className="p-1">
            <X size={20} color="#9ca3af" />
          </TouchableOpacity>
        </View>

        <View className="h-[1px] bg-[#1f2937] w-full" />

        <View className="p-4">
          <Text className="text-gray-300 text-sm">Status: {message}</Text>
        </View>
      </View>
    </Animated.View>
  );
}
