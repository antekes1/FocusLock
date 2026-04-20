import TaskComponent from "@/components/inAppWidgets/pillComponent";
import ProgressComponent from "@/components/inAppWidgets/progresComponent";
import { useTheme } from "@/themes";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const { theme } = useTheme(); // potrzebne tylko do theme.name
  const now = new Date();
  const dayName = now.toLocaleDateString("en-US", { weekday: "long" });
  const monthName = now.toLocaleDateString("en-US", { month: "long" });
  return (
    <SafeAreaView className="flex-1 bg-bg px-4 pt-4">
      <View className="flex-1 bg-bg text-white">
        <Text className="felx text-white text-3xl font-bold">Good Morning</Text>
        <Text className="text-gray-400">
          {dayName}, {monthName} {now.getDate()}
        </Text>
        <ProgressComponent
          className="mt-6 mb-4"
          appsRemaining={4}
          tasksDone={2}
          totalTasks={6}
        />
        <View className="flex-row gap-2">
          <TaskComponent width={"32%"} taskCount={3} />
          <TaskComponent
            width={"32%"}
            taskCount={1}
            numberClassName="text-blue-400"
            text="DONE"
            subtext="veryfied"
          />
          <TaskComponent
            width={"32%"}
            taskCount={4}
            numberClassName="text-red-600"
            text="Blocked"
            subtext="apps"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
