import { useEffect, useRef } from "react";
import { Animated, Pressable } from "react-native";

type Props = {
  value: boolean;
  onChange: (next: boolean) => void;
  label?: string;
};

export function ToggleSwitch({ value, onChange, label }: Props) {
  const position = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(position, {
      toValue: value ? 1 : 0,
      duration: 160,
      useNativeDriver: false,
    }).start();
  }, [position, value]);

  const translateX = position.interpolate({ inputRange: [0, 1], outputRange: [3, 23] });

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      className={`h-[30px] w-[50px] justify-center rounded-full ${value ? "bg-lime" : "bg-raised"}`}
    >
      <Animated.View
        style={{
          height: 24,
          width: 24,
          borderRadius: 12,
          backgroundColor: value ? "#0D1110" : "#94A3B8",
          transform: [{ translateX }],
        }}
      />
    </Pressable>
  );
}
