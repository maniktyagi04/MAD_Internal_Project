import { Plus } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { Avatar } from "./Avatar";
import { GameBadge } from "./GameBadge";
import type { Lobby } from "../services/types";
import { colors } from "../theme/tokens";
import { formatExpiry } from "../utils/format";

type Props = {
  lobby: Lobby;
  onJoin: (lobby: Lobby) => void;
  joining?: boolean;
};

export function LobbyCard({ lobby, onJoin, joining = false }: Props) {
  const openSlots = Math.max(lobby.maxSlots - lobby.playerCount, 0);
  const isFull = lobby.playerCount >= lobby.maxSlots || lobby.status !== "OPEN";

  return (
    <View className="rounded-[20px] border border-hairline bg-surface p-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <GameBadge realm={lobby.gameRealm} small />
          {lobby.tagBadge ? (
            <View className="rounded-full border border-hairline bg-raised px-2.5 py-[3px]">
              <Text className="font-body text-[10px] text-muted">{lobby.tagBadge}</Text>
            </View>
          ) : null}
        </View>
        <View className="flex-row items-center gap-1.5">
          <View className="h-1.5 w-1.5 rounded-full bg-emerald" />
          <Text className="font-mono text-[9px] text-muted">{formatExpiry(lobby.expiresAt)}</Text>
        </View>
      </View>

      <Text className="mt-3 font-body-bold text-[17px] leading-[22px] text-ink">{lobby.title}</Text>

      <View className="mt-3 flex-row items-center justify-between rounded-[16px] bg-raised px-3 py-3">
        <View className="flex-row items-center gap-3">
          <Text className="font-mono text-[10px] tracking-[0.8px] text-muted">
            {lobby.playerCount}/{lobby.maxSlots} JOINED
          </Text>
          <View className="flex-row items-center">
            {lobby.members.slice(0, 3).map((member, index) => (
              <View key={member.id} style={{ marginLeft: index === 0 ? 0 : -10 }}>
                <Avatar username={member.user.username} size={30} ringClassName="bg-raised" />
              </View>
            ))}
            {Array.from({ length: Math.min(openSlots, 3) }).map((_, index) => (
              <View
                key={`open-${index}`}
                style={{ marginLeft: -10, width: 30, height: 30 }}
                className="items-center justify-center rounded-full border border-dashed border-hairline bg-canvas"
              >
                <Plus size={13} color={colors.faint} />
              </View>
            ))}
          </View>
        </View>

        <Pressable
          onPress={() => onJoin(lobby)}
          disabled={joining || isFull}
          className={`rounded-full px-4 py-2.5 ${isFull ? "border border-hairline bg-surface" : "bg-lime"}`}
          style={
            isFull
              ? undefined
              : { shadowColor: colors.lime, shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } }
          }
        >
          <Text
            className={`font-body-bold text-[11px] tracking-[0.6px] ${isFull ? "text-faint" : "text-canvas"}`}
          >
            {isFull ? "SQUAD FULL" : "JOIN SQUAD"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
