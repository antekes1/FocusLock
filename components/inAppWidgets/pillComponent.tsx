import React from "react";
import { Text, View } from "react-native";

interface TasksWidgetProps {
  taskCount?: number;
  className?: string; // Allows passing custom Tailwind margins/styles from the parent
}

const TaskComponent: React.FC<TasksWidgetProps> = ({
  taskCount = 3,
  className = "",
}) => {
  return (
    <View
      className={`bg-[#161812] border border-[#23281c] p-4 ${className}`}
      style={{
        borderRadius: 20,
        width: 120,
        height: 100,
        justifyContent: "space-between",
      }}
    >
      {/* Top Label */}
      <Text
        className="text-[#5b634d] font-bold text-xs uppercase"
        style={{ letterSpacing: 1.5 }}
      >
        TASKS
      </Text>

      {/* Center Number */}
      <Text
        className="text-primary font-bold"
        style={{
          fontSize: 36, // Large display size
          lineHeight: 40, // Keeps the vertical spacing tight
          marginTop: -4, // Slight negative margin to visually center it better
        }}
      >
        {taskCount}
      </Text>

      {/* Bottom Label */}
      <Text className="text-[#8a917f] text-sm font-medium">today</Text>
    </View>
  );
};

export default TaskComponent;
