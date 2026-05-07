import { useTheme } from "@/src/themes/ThemeContext";
import { useEffect, useRef } from "react";
import { Animated, Pressable } from "react-native";

export default function Toggle({ onPress, value = false }) {
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  const { theme } = useTheme();
  const c = theme.colors;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const toggle = () => {
    if (onPress) onPress();
  };

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 24],
  });

  const backgroundColor = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#1f2a1f", c.primaryHex],
  });

  return (
    <Pressable onPress={toggle}>
      <Animated.View
        style={{ backgroundColor }}
        className="w-14 h-8 rounded-full px-1 justify-center"
      >
        <Animated.View
          style={{ transform: [{ translateX }] }}
          className="w-6 h-6 bg-white rounded-full"
        />
      </Animated.View>
    </Pressable>
  );
}
