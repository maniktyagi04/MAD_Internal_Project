import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { colors } from "../theme/tokens";

type Variant = "primary" | "ghost" | "dark";

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  size?: "md" | "lg";
  trailing?: ReactNode;
};

const variantClasses: Record<Variant, string> = {
  primary: "bg-lime border border-lime",
  ghost: "bg-transparent border border-hairline",
  dark: "bg-surface border border-hairline",
};

const labelClasses: Record<Variant, string> = {
  primary: "text-canvas",
  ghost: "text-ink",
  dark: "text-ink",
};

export function LimeButton({
  label,
  onPress,
  variant = "primary",
  icon,
  disabled = false,
  loading = false,
  fullWidth = true,
  size = "lg",
  trailing,
}: Props) {
  const height = size === "lg" ? 54 : 42;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={`flex-row items-center justify-center gap-2 rounded-full px-5 ${variantClasses[variant]} ${
        fullWidth ? "w-full" : ""
      } ${disabled ? "opacity-50" : ""}`}
      style={{
        height,
        ...(variant === "primary"
          ? {
              shadowColor: colors.lime,
              shadowOpacity: 0.32,
              shadowRadius: 18,
              shadowOffset: { width: 0, height: 6 },
            }
          : {}),
      }}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? colors.canvas : colors.lime} />
      ) : (
        <View className="flex-row items-center gap-2">
          {icon}
          <Text className={`font-body-bold ${labelClasses[variant]}`} style={{ fontSize: size === "lg" ? 16 : 14 }}>
            {label}
          </Text>
          {trailing}
        </View>
      )}
    </Pressable>
  );
}
