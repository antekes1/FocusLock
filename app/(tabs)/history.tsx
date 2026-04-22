import TaskComponent from "@/components/inAppWidgets/pillComponent";
import React from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const history = () => {
  return (
    <SafeAreaView className="flex-1 bg-bg px-4 pt-4 text-ink">
      <View className="flex bg-bg text-white">
        <Text className="flex text-ink text-3xl font-bold">History</Text>
        <Text className="flex text-ink-muted">your last 7 days</Text>
        <View></View>
        <View className="flex flex-row mt-4 w-full justify-between">
          <TaskComponent
            width={"32%"}
            taskCount={1}
            numberClassName="text-blue-300"
            text="Complited"
            subtext="of all 21 tasks"
          />
          <TaskComponent
            width={"32%"}
            taskCount={12}
            numberClassName="text-green-400"
            text="veryfied"
            subtext="AI checks"
          />
          <TaskComponent
            width={"32%"}
            taskCount={2}
            numberClassName="text-orange-500"
            text="skipped"
            subtext="w/PIN"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default history;
