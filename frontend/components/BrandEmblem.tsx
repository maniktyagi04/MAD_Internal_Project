import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

type Props = {
  size?: number;
  tone?: "lime" | "ink";
};

export function BrandEmblem({ size = 28, tone = "lime" }: Props) {
  const fill = tone === "lime" ? "#B8F838" : "#F8FAFC";
  const mark = tone === "lime" ? "#0D1110" : "#0D1110";

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M12 1.6 3.4 4.9v6.8c0 5.2 3.5 8.9 8.6 10.7 5.1-1.8 8.6-5.5 8.6-10.7V4.9L12 1.6Z" fill={fill} />
        <Path
          d="M12 6.4 6.9 8.3v3.6c0 3.1 2 5.4 5.1 6.6 3.1-1.2 5.1-3.5 5.1-6.6V8.3L12 6.4Z"
          fill={mark}
          opacity={0.16}
        />
        <Path d="m8.4 12.2 2.4 2.4 4.8-5" stroke={mark} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}
