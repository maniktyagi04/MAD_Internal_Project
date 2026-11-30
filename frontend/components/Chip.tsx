import type { ReactNode } from "react";
import { Pressable, Text } from "react-native";

type Props = {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: ReactNode;
  tone?: "filter" | "tag";
  disabled?: boolean;
};

export function Chip({ label, active = false, onPress, icon, tone = "filter", disabled = false }: Props) {
  if (tone === "tag") {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled || !onPress}
        className={`flex-row items-center gap-1.5 rounded-full border px-3 py-1.5 ${
          active ? "border-lime bg-lime" : "border-hairline bg-raised"
        }`}
      >
        {icon}
        <Text className={`font-body-medium text-[11px] uppercase tracking-wider ${active ? "text-canvas" : "text-muted"}`}>
          {label}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`flex-row items-center gap-1.5 rounded-full border px-4 py-2 ${
        active ? "border-lime bg-lime" : "border-hairline bg-surface"
      }`}
      style={
        active
          ? { shadowColor: "#B8F838", shadowOpacity: 0.28, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } }
          : undefined
      }
    >
      {icon}
      <Text
        className={`font-body-bold text-[12px] uppercase tracking-[1px] ${active ? "text-canvas" : "text-muted"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
