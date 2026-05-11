import { useTheme } from "@/src/themes";
import React from "react";
import { Text, View } from "react-native";
import Svg, { Path, Rect, SvgProps } from "react-native-svg";

const LockIcon: React.FC<SvgProps> = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <Rect x={3} y={11} width={18} height={11} rx={2} ry={2} />
    <Path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Svg>
);

const UnlockedLockIcon: React.FC<SvgProps> = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <Rect x={3} y={11} width={18} height={11} rx={2} ry={2} />
    <Path d="M7 11V7a5 5 0 0 1 9.9-1" />
  </Svg>
);

interface ProgressComponentProps {
  appsRemaining?: number;
  tasksDone?: number;
  totalTasks?: number;
  className?: string;
}

const ProgressComponent: React.FC<ProgressComponentProps> = ({
  appsRemaining = 2,
  tasksDone = 1,
  totalTasks = 3,
  className = "",
}) => {
  const progressPercentage = (tasksDone / totalTasks) * 100;
  const { theme } = useTheme();
  const c = theme.colors;
  return (
    <View
      className={`flex-row items-center p-4 bg-surface border border-border rounded-[24px] w-full ${className}`}
      style={{ maxWidth: 400, alignSelf: "center" }}
    >
      <View
        className="items-center justify-center bg-surface-3 rounded-2xl mr-4"
        style={{ width: 56, height: 56 }}
      >
        {appsRemaining === 0 ? (
          <UnlockedLockIcon width={24} height={24} color={c.primaryHex} />
        ) : (
          <LockIcon width={24} height={24} color={c.primaryHex} />
        )}
      </View>

      <View className="flex-1 justify-center">
        {/* Nagłówek */}
        <Text className="text-[#f3f4f0] font-semibold text-base mb-2">
          Apps Blocked — {appsRemaining} remaining
        </Text>

        {/* Tło paska postępu */}
        <View
          className="w-full bg-surface-3 rounded-full overflow-hidden mb-1.5"
          style={{ height: 6 }}
        >
          {/* Zielony pasek */}
          <View
            className="h-full bg-primary rounded-full"
            style={{ width: `${progressPercentage}%` }}
          />
        </View>

        {/* Tekst postępu */}
        <Text
          className="text-ink-muted text-s font-medium mt-1"
          style={{ fontFamily: "monospace", letterSpacing: 1 }}
        >
          {tasksDone} / {totalTasks} tasks done
        </Text>
      </View>
    </View>
  );
};

export default ProgressComponent;
