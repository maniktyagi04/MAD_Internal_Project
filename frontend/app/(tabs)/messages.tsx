import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { Avatar } from "../../components/Avatar";
import { BrandEmblem } from "../../components/BrandEmblem";
import { GameBadge } from "../../components/GameBadge";
import { useAuth } from "../../context/AuthContext";
import { api, ApiError } from "../../services/api";
import { getLobbySocket } from "../../services/socket";
import type { LobbyRoom, SquadUser } from "../../services/types";
import { colors } from "../../theme/tokens";
import { formatTimeAgo } from "../../utils/format";

type Thread = {
  lobby: LobbyRoom;
  preview: string;
  previewAt: string;
};

export default function MessagesScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [threads, setThreads] = useState<Thread[]>([]);
  const [squadmates, setSquadmates] = useState<SquadUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadThreads = useCallback(async () => {
    try {
      const feed = await api.lobbies();
      const myLobbies = feed.lobbies.filter((lobby) => lobby.members.some((member) => member.userId === user?.id));
      const rooms = await Promise.all(myLobbies.map((lobby) => api.lobby(lobby.id).then((result) => result.lobby)));

      const nextThreads = rooms
        .map((lobby) => {
          const lastMessage = lobby.messages[lobby.messages.length - 1];
          return {
            lobby,
            preview: lastMessage?.content ?? "Squad room opened. Say hi to your team.",
            previewAt: lastMessage?.createdAt ?? lobby.createdAt,
          };
        })
        .sort((a, b) => new Date(b.previewAt).getTime() - new Date(a.previewAt).getTime());

      setThreads(nextThreads);

      const uniqueMembers = new Map<string, SquadUser>();
      for (const lobby of rooms) {
        for (const member of lobby.members) {
          if (member.userId !== user?.id) {
            uniqueMembers.set(member.userId, member.user);
          }
        }
      }
      setSquadmates(Array.from(uniqueMembers.values()));
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Could not load your messages.");
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void loadThreads();
    }, [loadThreads]),
  );

  useEffect(() => {
    const socket = getLobbySocket();
    if (!socket) {
      return;
    }
    const handleNewMessage = () => {
      void loadThreads();
    };
    socket.on("chat:new_message", handleNewMessage);
    return () => {
      socket.off("chat:new_message", handleNewMessage);
    };
  }, [loadThreads]);

  return (
    <View className="flex-1 bg-canvas">
      <View className="flex-row items-center justify-between border-b border-hairline px-4 py-3">
        <View className="flex-row items-center gap-2">
          <BrandEmblem size={26} />
          <Text className="font-display text-[16px] text-ink">SquadUp</Text>
          <View className="h-4 w-px bg-hairline" />
          <Text className="font-mono text-[10px] tracking-[1.6px] text-faint">MESSAGES</Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <View className="h-1.5 w-1.5 rounded-full bg-emerald" />
          <Text className="font-mono text-[9px] text-muted">LIVE</Text>
        </View>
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
            <Text className="mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">SQUAD COMMS</Text>
            <View className="gap-2">
              {threads.length === 0 ? (
                <View className="rounded-[20px] border border-dashed border-hairline bg-surface px-5 py-8">
                  <Text className="font-body-bold text-[14px] text-ink">No squad threads yet</Text>
                  <Text className="mt-2 font-body text-[12px] text-muted">
                    Every lobby you join gets its own realtime comms thread.
                  </Text>
                </View>
              ) : (
                threads.map((thread) => (
                  <Pressable
                    key={thread.lobby.id}
                    onPress={() => router.push(`/lobby/${thread.lobby.id}`)}
                    className="flex-row items-center gap-3 rounded-[20px] border border-hairline bg-surface p-3.5"
                  >
                    <View className="h-11 w-11 items-center justify-center rounded-full border border-hairline bg-raised">
                      <Text className="font-mono text-[9px] text-lime">{thread.lobby.squadCode.replace("#SQ-", "")}</Text>
                    </View>

                    <View className="flex-1">
                      <View className="flex-row items-center justify-between">
                        <Text className="flex-1 font-body-bold text-[13px] text-ink" numberOfLines={1}>
                          {thread.lobby.title}
                        </Text>
                        <Text className="ml-2 font-body text-[9px] text-faint">{formatTimeAgo(thread.previewAt)}</Text>
                      </View>
                      <View className="mt-1 flex-row items-center gap-1.5">
                        <GameBadge realm={thread.lobby.gameRealm} small />
                        <Text className="flex-1 font-body text-[11px] text-muted" numberOfLines={1}>
                          {thread.preview}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                ))
              )}
            </View>

            <Text className="mb-2 mt-6 font-mono text-[10px] tracking-[1.4px] text-faint">DIRECT WHISPERS</Text>
            <View className="gap-2">
              {squadmates.length === 0 ? (
                <Text className="font-body text-[12px] text-faint">Join a squad to unlock direct whispers.</Text>
              ) : (
                squadmates.map((mate) => (
                  <Pressable
                    key={mate.id}
                    onPress={() => router.push(`/player/${mate.id}`)}
                    className="flex-row items-center justify-between rounded-[20px] border border-hairline bg-surface p-3.5"
                  >
                    <View className="flex-row items-center gap-3">
                      <Avatar username={mate.username} size={38} isOnline={mate.isOnline} showStatus ringClassName="bg-surface" />
                      <View>
                        <Text className="font-body-bold text-[13px] text-ink">{mate.username}</Text>
                        <Text className="mt-0.5 font-body text-[10px] text-faint">
                          {mate.rankTier ?? "Unranked"} • {mate.primaryRole ?? "Flex"}
                        </Text>
                      </View>
                    </View>
                    <Text className="font-mono text-[9px] text-lime">WHISPER</Text>
                  </Pressable>
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
