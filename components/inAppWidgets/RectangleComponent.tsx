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

interface RectangleComponentProps {
  appsRemaining?: number;
  tasksDone?: number;
  totalTasks?: number;
  className?: string;
  MainNumber: number;
  MainText: string;
  SubText: string;
}

const RectangleComponent: React.FC<RectangleComponentProps> = ({
  MainNumber = 0,
  MainText = 0,
  SubText = 0,
  className = "",
}) => {
  const { theme } = useTheme();
  const c = theme.colors;
  return (
    <View
      className={`flex-row items-center p-4 bg-surface border border-border rounded-[24px] w-full ${className}`}
      style={{ maxWidth: 400, alignSelf: "center" }}
    >
      <Text className="flex items-center justify-center text-primary text-3xl font-bold rounded-2xl ml-2 mr-5">
        {MainNumber}
      </Text>

      {/* Kontener tekstów i paska */}
      <View className="flex-1 justify-center">
        {/* Nagłówek */}
        <Text className="text-[#f3f4f0] text-lg font-bold">{MainText}</Text>
        <Text className="text-ink-muted text-base font-medium">{SubText}</Text>
      </View>
    </View>
  );
};

export default RectangleComponent;
