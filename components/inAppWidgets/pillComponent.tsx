import React from "react";
import { DimensionValue, Text, View } from "react-native";

interface TasksWidgetProps {
  taskCount?: number;
  className?: string;
  numberClassName?: string; // Allows passing custom Tailwind margins/styles from the parent
  width?: DimensionValue;
  height?: DimensionValue;
  color?: any;
  text?: string;
  subtext?: string;
}

const TaskComponent: React.FC<TasksWidgetProps> = ({
  taskCount = 3,
  className = "",
  width = 120,
  height = 100,
  color = "primary",
  numberClassName = "text-primary",
  text = "TASK",
  subtext = "today",
}) => {
  return (
    <View
      className={`bg-bg border border-border p-4 ${className}`}
      style={{
        borderRadius: 20,
        width: width,
        height: height,
        justifyContent: "space-between",
      }}
    >
      <Text
        className="text-ink-muted font-bold text-xs uppercase"
        style={{ letterSpacing: 1.5 }}
      >
        {text}
      </Text>

      <Text
        className={`pt-1 font-bold ${numberClassName}`}
        style={{
          fontSize: 36, // Large display size
          lineHeight: 40, // Keeps the vertical spacing tight
          marginTop: -4, // Slight negative margin to visually center it better
        }}
      >
        {taskCount}
      </Text>

      <Text className="text-ink-muted text-sm font-medium">{subtext}</Text>
    </View>
  );
};

export default TaskComponent;
