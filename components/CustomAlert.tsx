// src/components/inAppWidgets/CustomAlert.tsx
import React from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";

// EKSPORTUJEMY TYP, BO BĘDZIE POTRZEBNY NA INNYCH EKRANACH
export interface AlertButton {
  text: string;
  style?: "default" | "cancel" | "destructive";
  onPress?: () => void | Promise<void>; // Zmienione na akceptację Promise, bo Twoje usunięcie z bazy jest async
}

interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  buttons: AlertButton[];
  onDismiss: () => void;
}

export default function CustomAlert({
  visible,
  title,
  message,
  buttons,
  onDismiss,
}: CustomAlertProps) {
  if (!visible) return null;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onDismiss}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onDismiss}
        className="flex-1 justify-center items-center bg-black/70 px-6"
      >
        <TouchableOpacity
          activeOpacity={1}
          className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-lg"
        >
          <Text className="text-xl font-bold text-white mb-2">{title}</Text>
          <Text className="text-ink-muted text-base mb-8 leading-relaxed">
            {message}
          </Text>

          <View className="flex-row justify-end gap-3">
            {buttons.map((btn, index) => {
              const isDestructive = btn.style === "destructive";
              const isCancel = btn.style === "cancel";

              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    if (btn.onPress) btn.onPress();
                    onDismiss();
                  }}
                  className={`px-5 py-3 rounded-xl border ${
                    isDestructive
                      ? "bg-red-500/10 border-red-500/20"
                      : isCancel
                        ? "bg-transparent border-neutral-700"
                        : "bg-primary border-primary"
                  }`}
                >
                  <Text
                    className={`font-semibold text-center ${
                      isDestructive
                        ? "text-red-500"
                        : isCancel
                          ? "text-ink-muted"
                          : "text-black"
                    }`}
                  >
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
