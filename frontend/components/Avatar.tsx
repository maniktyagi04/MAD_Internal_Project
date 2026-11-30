import { Image, Text, View } from "react-native";
import { colors } from "../theme/tokens";
import { initialsOf } from "../utils/format";

const avatarSources: Record<string, number> = {
  KAI_VALO: require("../assets/images/avatar-kai.jpg"),
  VIPERQUEEN: require("../assets/images/avatar-viper.jpg"),
  SHADOWSTRIKE: require("../assets/images/avatar-shadow.jpg"),
  NOVABYTE: require("../assets/images/avatar-viper.jpg"),
  PIXELRONIN: require("../assets/images/avatar-shadow.jpg"),
};

type Props = {
  username: string;
  size?: number;
  isOnline?: boolean;
  ringClassName?: string;
  showStatus?: boolean;
};

export function Avatar({ username, size = 44, isOnline = false, ringClassName = "bg-hairline", showStatus = false }: Props) {
  const source = avatarSources[username.toUpperCase()];

  return (
    <View>
      <View
        className={`items-center justify-center rounded-full p-[2px] ${ringClassName}`}
        style={{ width: size, height: size }}
      >
        {source ? (
          <Image source={source} style={{ width: size - 4, height: size - 4, borderRadius: (size - 4) / 2 }} />
        ) : (
          <View
            className="items-center justify-center rounded-full bg-raised"
            style={{ width: size - 4, height: size - 4 }}
          >
            <Text className="font-body-bold text-muted" style={{ fontSize: Math.max(10, size * 0.32) }}>
              {initialsOf(username)}
            </Text>
          </View>
        )}
      </View>

      {showStatus ? (
        <View
          className="absolute bottom-0 right-0 rounded-full border-2 border-canvas"
          style={{
            width: Math.max(10, size * 0.28),
            height: Math.max(10, size * 0.28),
            backgroundColor: isOnline ? colors.emerald : colors.faint,
          }}
        />
      ) : null}
    </View>
  );
}
