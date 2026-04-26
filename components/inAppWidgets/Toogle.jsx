import { useTheme } from "@/src/themes/ThemeContext";
import { useRef, useState } from "react";
import { Animated, Pressable } from "react-native";

export default function Toggle({ onPress }) {
  const [enabled, setEnabled] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  const { themeKey, setTheme, theme } = useTheme();
  const c = theme.colors;

  const toggle = () => {
    Animated.timing(anim, {
      toValue: enabled ? 0 : 1,
      duration: 200,
      useNativeDriver: false,
    }).start();

    setEnabled(!enabled);

    if (onPress) {
      onPress();
    }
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
