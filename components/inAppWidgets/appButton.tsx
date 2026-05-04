import { useTheme } from "@/themes";
import React from "react";
import {
  GestureResponderEvent,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type ButtonVariant = "default" | "error" | "outline";

type AppButtonProps = {
  variant?: ButtonVariant;
  text?: string;
  icon?: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  className?: string;
  textClassName?: string;
  numberOfLines?: number;
  adjustsFontSizeToFit?: boolean;
};

export default function AppButton({
  variant = "default",
  text,
  icon,
  onPress,
  disabled = false,
  className = "",
  textClassName = "",
  numberOfLines,
  adjustsFontSizeToFit,
}: AppButtonProps) {
  const { theme } = useTheme();
  const c = theme.colors;
  const baseClasses =
    "flex-row items-center justify-center gap-2 rounded-full border px-4 py-2";

  const variantClasses =
    variant === "error"
      ? "border-danger bg-danger-bg"
      : variant === "outline"
        ? "border-border bg-transparent"
        : "border-border bg-surface-2";

  const labelClasses =
    variant === "error"
      ? "text-sm font-medium text-danger"
      : variant === "outline"
        ? "text-sm font-medium text-ink-muted"
        : "text-sm font-medium text-ink";

  const disabledClasses = disabled ? "opacity-40" : "";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      className={`${baseClasses} ${variantClasses} ${disabledClasses} ${className}`}
    >
      {icon ? (
        <View className="items-center justify-center">{icon}</View>
      ) : null}
      {text ? (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit={adjustsFontSizeToFit}
          className={`${labelClasses} ${textClassName}`}
        >
          {text}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}
