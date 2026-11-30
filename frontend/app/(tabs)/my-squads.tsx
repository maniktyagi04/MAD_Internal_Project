import { useFocusEffect, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { Avatar } from "../../components/Avatar";
import { BrandEmblem } from "../../components/BrandEmblem";
import { GameBadge } from "../../components/GameBadge";
import { useAuth } from "../../context/AuthContext";
import { api, ApiError } from "../../services/api";
import { getLobbySocket } from "../../services/socket";
import type { Lobby } from "../../services/types";
import { colors } from "../../theme/tokens";
import { formatExpiry } from "../../utils/format";
import { useCallback, useEffect, useState } from "react";

export default function MySquadsScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [lobbies, setLobbies] = useState<Lobby[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadMySquads = useCallback(async () => {
    try {
      const feed = await api.lobbies();
      setLobbies(feed.lobbies.filter((lobby) => lobby.members.some((member) => member.userId === user?.id)));
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Could not load your squads.");
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void loadMySquads();
    }, [loadMySquads]),
  );

  useEffect(() => {
    const socket = getLobbySocket();
    if (!socket) {
      return;
    }
    const refresh = () => {
      void loadMySquads();
    };
    socket.on("lobby:created", refresh);
    socket.on("lobby:updated", refresh);
    socket.on("lobbies:changed", refresh);
    return () => {
      socket.off("lobby:created", refresh);
      socket.off("lobby:updated", refresh);
      socket.off("lobbies:changed", refresh);
    };
  }, [loadMySquads]);

  const activeSquads = lobbies.filter((lobby) => lobby.status !== "DISSOLVED");
  const pastSquads = lobbies.filter((lobby) => lobby.status === "DISSOLVED");

  const renderSquad = (lobby: Lobby, isPast: boolean) => (
    <Pressable
      key={lobby.id}
      onPress={() => router.push(`/lobby/${lobby.id}`)}
      className={`rounded-[20px] border border-hairline bg-surface p-4 ${isPast ? "opacity-80" : ""}`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <GameBadge realm={lobby.gameRealm} small />
          <Text className="font-mono text-[9px] text-faint">{lobby.squadCode}</Text>
        </View>
        <Text className="font-mono text-[9px] text-muted">
          {isPast ? "DISSOLVED" : formatExpiry(lobby.expiresAt)}
        </Text>
      </View>

      <Text className="mt-2 font-body-bold text-[15px] leading-5 text-ink">{lobby.title}</Text>

      <View className="mt-3 flex-row items-center justify-between">
        <View className="flex-row items-center">
          {lobby.members.slice(0, 3).map((member, index) => (
            <View key={member.id} style={{ marginLeft: index === 0 ? 0 : -8 }}>
              <Avatar username={member.user.username} size={26} ringClassName="bg-surface" />
            </View>
          ))}
          <Text className="ml-2 font-mono text-[9px] text-faint">
            {lobby.playerCount}/{lobby.maxSlots}
          </Text>
        </View>

        <View
          className={`rounded-full px-3.5 py-2 ${isPast ? "border border-hairline bg-raised" : "bg-lime"}`}
        >
          <Text className={`font-body-bold text-[10px] ${isPast ? "text-muted" : "text-canvas"}`}>
            {isPast ? "VIEW SESSION" : "RE-ENTER"}
          </Text>
        </View>
      </View>
    </Pressable>
  );

  return (
    <View className="flex-1 bg-canvas">
      <View className="flex-row items-center justify-between border-b border-hairline px-4 py-3">
        <View className="flex-row items-center gap-2">
          <BrandEmblem size={26} />
          <Text className="font-display text-[16px] text-ink">SquadUp</Text>
          <View className="h-4 w-px bg-hairline" />
          <Text className="font-mono text-[10px] tracking-[1.6px] text-faint">MY SQUADS</Text>
        </View>
        <Text className="font-mono text-[10px] text-muted">{activeSquads.length} ACTIVE</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {errorMessage ? (
          <View className="mb-3 rounded-2xl border border-valorant/40 bg-valorant/10 px-4 py-3">
            <Text className="font-body-medium text-[12px] text-valorant">{errorMessage}</Text>
          </View>
        ) : null}

        {isLoading ? (
          <View className="items-center py-16">
            <ActivityIndicator color={colors.lime} />
          </View>
        ) : (
          <>
            <Text className="mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">ACTIVE LOBBIES</Text>
            <View className="gap-3">
              {activeSquads.length === 0 ? (
                <View className="rounded-[20px] border border-dashed border-hairline bg-surface px-5 py-8">
                  <Text className="font-body-bold text-[14px] text-ink">You are not in a squad yet</Text>
                  <Text className="mt-2 font-body text-[12px] text-muted">
                    Join a lobby from the feed or open your own to get started.
                  </Text>
                  <Pressable
                    onPress={() => router.push("/(tabs)")}
                    className="mt-4 self-start rounded-full bg-lime px-5 py-2.5"
                  >
                    <Text className="font-body-bold text-[11px] text-canvas">BROWSE LOBBIES</Text>
                  </Pressable>
                </View>
              ) : (
                activeSquads.map((lobby) => renderSquad(lobby, false))
              )}
            </View>

            <Text className="mb-2 mt-6 font-mono text-[10px] tracking-[1.4px] text-faint">PAST SESSIONS</Text>
            <View className="gap-3">
              {pastSquads.length === 0 ? (
                <Text className="font-body text-[12px] text-faint">No dissolved sessions yet.</Text>
              ) : (
                pastSquads.map((lobby) => renderSquad(lobby, true))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
