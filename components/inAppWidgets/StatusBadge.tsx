import React from "react";
import { Text, View } from "react-native";

// Lista wariantów bazująca na kolorach z obrazka
type BadgeVariant =
  | "primary" // Screenshot, Exam (Limonkowy/Oliwkowy)
  | "emerald" // Verified (Ciemnozielony/Szmaragdowy)
  | "zinc" // Manual, Flashcards (Szary)
  | "amber" // Pending (Bursztynowy/Miodowy)
  | "orange" // Skipped (PIN) (Pomarańczowy/Rdzawy)
  | "red" // Rejected (Czerwony/Bordowy)
  | "sky"; // Recurring (Niebieski/Morski)

type StatusBadgeProps = {
  variant: BadgeVariant;
  text: string;
  icon?: React.ReactNode;
  className?: string;
  textClassName?: string;
};

export default function StatusBadge({
  variant,
  text,
  icon,
  className = "",
  textClassName = "",
}: StatusBadgeProps) {
  const baseClasses =
    "flex-row items-center justify-center gap-1 rounded-full border px-2 py-1";

  const getContainerStyles = () => {
    switch (variant) {
      case "primary":
        return "border-primary/50 bg-surface-2"; // Olive
      case "emerald":
        return "border-[#059669]/50 bg-[#064e3b]/40"; // Szmaragd
      case "zinc":
        return "border-[#52525b]/50 bg-[#27272a]/50"; // Szary
      case "amber":
        return "border-[#d97706]/50 bg-[#78350f]/40"; // Miodowy
      case "orange":
        return "border-[#ea580c]/50 bg-[#7c2d12]/40"; // Miedziany
      case "red":
        return "border-[#e11d48]/50 bg-[#881337]/40"; // Bordo
      case "sky":
        return "border-[#0284c7]/50 bg-[#0c4a6e]/40"; // Granat
      default:
        return "border-zinc-700 bg-zinc-800";
    }
  };

  const getTextStyles = () => {
    switch (variant) {
      case "primary":
        return "text-primary";
      case "emerald":
        return "text-[#34d399]";
      case "zinc":
        return "text-[#a1a1aa]";
      case "amber":
        return "text-[#fbbf24]";
      case "orange":
        return "text-[#f97316]";
      case "red":
        return "text-[#f43f5e]";
      case "sky":
        return "text-[#7dd3fc]";
      default:
        return "text-white";
    }
  };

  return (
    <View className={`${baseClasses} ${getContainerStyles()} ${className}`}>
      {icon ? (
        <View className="items-center justify-center">{icon}</View>
      ) : null}
      <Text
        className={`text-[11px] font-semibold ${getTextStyles()} ${textClassName}`}
      >
        {text}
      </Text>
    </View>
  );
}
