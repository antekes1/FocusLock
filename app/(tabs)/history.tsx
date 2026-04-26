import TaskComponent from "@/components/inAppWidgets/pillComponent";
import RectangleComponent from "@/components/inAppWidgets/RectangleComponent";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const history = () => {
  return (
    <SafeAreaView className="flex-1 bg-bg px-4 pt-4 text-ink">
      <View className="flex bg-bg text-white">
        <Text className="flex text-ink text-3xl font-bold">History</Text>
        <Text className="flex text-ink-muted">your last 7 days</Text>
        <RectangleComponent
          className="mt-6"
          MainNumber={4}
          MainText="Day streak"
          SubText="80% compliton rate | 7d"
        />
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
        <Text className="flex text-xs ml-1 tracking-widest text-ink-muted uppercase mt-4">
          recent activity
        </Text>
        <ScrollView className="flex border rounded-xl border-border p-2 px-4">
          <View className="flex flex-row items-center my-2">
            <View className="w-4 h-4 bg-green-400 rounded-full shadow-[0_0_12px_4px_rgba(74,222,128,0.5)]" />
            <View className="flex ml-5">
              <Text className="flex text-ink text-base">INF.02 Mock Exam</Text>
              <Text className="flex text-ink-muted font-mono text-sm rounded-sm">
                Apr 16 . 14:32
              </Text>
            </View>
            <View className="flex flex-row items-center gap-1 px-3 py-1 text-emerald-400 text-sm font-semibold rounded-md ml-auto">
              <Text className="flex text-green-500">✓</Text>
              <Text className="flex text-green-500">Verified</Text>
            </View>
          </View>
          <View className="flex flex-row items-center my-2">
            <View className="w-4 h-4 bg-red-400 rounded-full shadow-[0_0_12px_4px_rgba(255,0,0,0.5)]" />
            <View className="flex ml-5">
              <Text className="flex text-ink text-base">INF.02 Mock Exam</Text>
              <Text className="flex text-ink-muted font-mono text-sm rounded-sm">
                Apr 16 . 14:32
              </Text>
            </View>
            <View className="flex flex-row items-center gap-1 px-3 py-1 text-emerald-400 text-sm font-semibold rounded-md ml-auto">
              <Text className="flex text-red-500">✕</Text>
              <Text className="flex text-red-500">Missed</Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default history;
