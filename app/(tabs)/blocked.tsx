import React from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const blocked = () => {
  return (
    <SafeAreaView className="flex-1 bg-bg px-4 pt-4 text-ink">
      <View className="flex bg-bg text-white">
        <Text className="flex text-ink text-3xl font-bold">Apps</Text>
        <Text className="flex text-ink-muted">Apps blocked</Text>
      </View>
    </SafeAreaView>
  );
};

export default blocked;
