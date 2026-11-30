import type { ReactNode } from "react";
import { View } from "react-native";

export function AppFrame({ children }: { children: ReactNode }) {
  return (
    <View className="flex-1 items-center bg-canvas">
      <View className="w-full max-w-[460px] flex-1 bg-canvas">{children}</View>
    </View>
  );
}
