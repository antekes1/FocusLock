import AppButton from "@/components/inAppWidgets/appButton";
import TaskComponent from "@/components/inAppWidgets/pillComponent";
import ProgressComponent from "@/components/inAppWidgets/progresComponent";
import StatusBadge from "@/components/inAppWidgets/StatusBadge";
import { useTheme } from "@/themes";
import { Link } from "expo-router";
import { CheckIcon, Shield, XCircleIcon } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const { theme } = useTheme(); // potrzebne tylko do theme.name
  const c = theme.colors;
  const now = new Date();
  const dayName = now.toLocaleDateString("en-US", { weekday: "long" });
  const monthName = now.toLocaleDateString("en-US", { month: "long" });
  return (
    <SafeAreaView className="flex-1 bg-bg px-4 pt-4 text-ink">
      <View className="flex-1 bg-bg text-white">
        <Text className="flex text-white text-3xl font-bold">Good Morning</Text>
        <Text className="text-ink-muted">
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
            numberClassName="text-blue-500"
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
        <Text className="flex text-ink-muted mt-5 ml-1 font-bold text-lg uppercase">
          Daily Tasks
        </Text>
        <View className="flex border border-border rounded-lg w-full p-1 bg-surface">
          <Text className="flex text-ink p-1 px-2">No task for today</Text>
          <View className="flex flex-row border-t border-border p-2 px-2 items-center justify-between mt-1 ">
            <View className="felx flex-row items-center">
              <View className="flex border rounded-sm bg-primary border-border p-1">
                <Shield size={20} className="flex" color={"#000000"} />
              </View>
              <View className="flex-col justify-start ml-2">
                <Text className="text-md ml-1 text-white">
                  INF. 02 Test exam
                </Text>
                <StatusBadge
                  variant="primary"
                  text="Rejected"
                  icon={<XCircleIcon size={14} color={c.primaryHex} />}
                  className="self-start mt-1"
                />
              </View>
            </View>
            <AppButton
              variant="default"
              text="Mark Done"
              icon={<CheckIcon size={16} color={c.text} />}
            />
          </View>
        </View>
        <Link href="./elements/onboarding/Onboarding" asChild>
          <Pressable>
            <Text className="flex text-ink">Go to Onboarding</Text>
          </Pressable>
        </Link>
      </View>
    </SafeAreaView>
  );
}
