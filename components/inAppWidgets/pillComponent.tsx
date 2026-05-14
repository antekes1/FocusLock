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
      className={`bg-bg border border-border p-4 py-2 h-auto ${className}`}
      style={{
        borderRadius: 20,
        width: width,
        justifyContent: "space-between",
      }}
    >
      <Text
        className="text-ink-muted font-bold text-xs uppercase mt-1"
        style={{ letterSpacing: 1.5 }}
      >
        {text}
      </Text>

      <Text
        className={`pt-1 font-bold ${numberClassName}`}
        style={{
          fontSize: 36,
          lineHeight: 40,
          marginTop: -4,
        }}
      >
        {taskCount}
      </Text>

      <Text className="flex text-ink-muted text-sm font-medium mb-2">
        {subtext}
      </Text>
    </View>
  );
};

export default TaskComponent;
