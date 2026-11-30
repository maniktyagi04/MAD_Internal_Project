import { Text, View } from "react-native";
import { realmStyles } from "../theme/tokens";

type Props = {
  realm: string;
  small?: boolean;
};

export function GameBadge({ realm, small = false }: Props) {
  const style = realmStyles[realm.toUpperCase()] ?? realmStyles["APEX LEGENDS"];

  return (
    <View className={`rounded-full ${style.badgeClass} ${small ? "px-2.5 py-[3px]" : "px-3 py-1"}`}>
      <Text
        className={`font-body-bold uppercase ${style.textClass}`}
        style={{ fontSize: small ? 9 : 10, letterSpacing: 1.1 }}
      >
        {realm}
      </Text>
    </View>
  );
}
