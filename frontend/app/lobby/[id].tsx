import * as Clipboard from "expo-clipboard";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { CheckCircle2, ChevronLeft, Copy, Gamepad2, Link2, Mic, Send, Smile, UserPlus, Users } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppFrame } from "../../components/AppFrame";
import { Avatar } from "../../components/Avatar";
import { LimeButton } from "../../components/LimeButton";
import { useAuth } from "../../context/AuthContext";
import { api, ApiError } from "../../services/api";
import { getLobbySocket } from "../../services/socket";
import type { LobbyRoom, SquadMessage } from "../../services/types";
import { colors } from "../../theme/tokens";
import { formatTimer, formatTimeAgo } from "../../utils/format";

export default function LobbyRoomScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, isBooting } = useAuth();

  const [lobby, setLobby] = useState<LobbyRoom | null>(null);
  const [messages, setMessages] = useState<SquadMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [now, setNow] = useState(Date.now());
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [launchModalOpen, setLaunchModalOpen] = useState(false);
  const [launchBanner, setLaunchBanner] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const commsRef = useRef<ScrollView>(null);

  const lobbyId = Array.isArray(id) ? id[0] : id;

  const loadLobby = useCallback(async () => {
    if (!lobbyId) {
      return;
    }
    try {
      const { lobby: room } = await api.lobby(lobbyId);
      setLobby(room);
      setMessages(room.messages);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Could not load this lobby.");
    } finally {
      setIsLoading(false);
    }
  }, [lobbyId]);

  useEffect(() => {
    void loadLobby();
  }, [loadLobby]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const socket = getLobbySocket();
    if (!socket || !lobbyId) {
      return;
    }

    socket.emit("room:join", { lobbyId });

    const handleIncomingMessage = (message: SquadMessage) => {
      setMessages((current) => [...current, message]);
    };
    const handleLobbyUpdated = (updatedLobby: LobbyRoom) => {
      if (updatedLobby?.id === lobbyId) {
        setLobby(updatedLobby);
      }
    };
    const handleReadyChanged = () => {
      void loadLobby();
    };
    const handleGameStarted = (payload: { mapName?: string }) => {
      setLaunchBanner(`Match launched on ${payload?.mapName ?? "Ascent"}. GLHF, squad.`);
    };
    const handleDissolved = () => {
      setLaunchBanner("This lobby auto-dissolved. Head back to the feed for a fresh squad.");
    };

    socket.on("chat:new_message", handleIncomingMessage);
    socket.on("lobby:updated", handleLobbyUpdated);
    socket.on("member:ready_changed", handleReadyChanged);
    socket.on("lobby:game_started", handleGameStarted);
    socket.on("lobby:dissolved", handleDissolved);

    return () => {
      socket.emit("room:leave", { lobbyId });
      socket.off("chat:new_message", handleIncomingMessage);
      socket.off("lobby:updated", handleLobbyUpdated);
      socket.off("member:ready_changed", handleReadyChanged);
      socket.off("lobby:game_started", handleGameStarted);
      socket.off("lobby:dissolved", handleDissolved);
    };
  }, [lobbyId, loadLobby]);

  useEffect(() => {
    const timeout = setTimeout(() => commsRef.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(timeout);
  }, [messages.length]);

  const currentMember = lobby?.members.find((member) => member.userId === user?.id);
  const isHost = lobby?.hostId === user?.id;
  const emptySlots = lobby ? Math.max(lobby.maxSlots - lobby.playerCount, 0) : 0;

  const handleSend = () => {
    const content = draft.trim();
    const socket = getLobbySocket();
    if (!content || !socket || !lobbyId) {
      return;
    }
    socket.emit("chat:send", { lobbyId, content });
    setDraft("");
  };

  const handleReadyToggle = async () => {
    if (!lobbyId || !currentMember) {
      return;
    }
    try {
      const { lobby: updated } = await api.setReady(lobbyId, !currentMember.isReady);
      setLobby(updated);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Could not update ready state.");
    }
  };

  const handleLaunch = () => {
    const socket = getLobbySocket();
    if (!socket || !lobbyId) {
      return;
    }
    socket.emit("lobby:launch_game", { lobbyId });
    setLaunchModalOpen(false);
    setLaunchBanner("Launch command sent to the squad.");
  };

  const handleCopyCode = async () => {
    if (!lobby) {
      return;
    }
    await Clipboard.setStringAsync(lobby.squadCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  if (!isBooting && !user) {
    return <Redirect href="/(auth)/login" />;
  }

  if (isLoading) {
    return (
      <AppFrame>
        <View className="flex-1 items-center justify-center bg-canvas">
          <ActivityIndicator color={colors.lime} />
        </View>
      </AppFrame>
    );
  }

  if (!lobby) {
    return (
      <AppFrame>
        <View className="flex-1 items-center justify-center bg-canvas px-6">
          <Text className="font-display text-[18px] text-ink">Lobby unavailable</Text>
          <Text className="mt-2 text-center font-body text-[13px] text-muted">{errorMessage}</Text>
          <Pressable onPress={() => router.replace("/(tabs)")} className="mt-5 rounded-full bg-lime px-6 py-3">
            <Text className="font-body-bold text-[13px] text-canvas">Back to lobbies</Text>
          </Pressable>
        </View>
      </AppFrame>
    );
  }

  return (
    <AppFrame>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
          <View className="flex-row items-center justify-between border-b border-hairline px-4 py-3">
            <View className="flex-row items-center gap-2">
              <Pressable onPress={() => router.replace("/(tabs)")} hitSlop={10} accessibilityLabel="Back to lobbies">
                <ChevronLeft size={22} color={colors.ink} />
              </Pressable>
              <Text className="font-display text-[15px] text-ink">Live Voice Lobby</Text>
            </View>
            <Avatar username={user?.username ?? "SQ"} size={30} isOnline showStatus ringClassName="bg-hairline" />
          </View>

          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
            <View className="rounded-[20px] border border-hairline bg-surface p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <View className="h-1.5 w-1.5 rounded-full bg-lime" />
                  <Text className="font-mono text-[9px] tracking-[1.3px] text-lime">
                    {lobby.gameRealm} • {lobby.requiredRank ?? "OPEN RANK"}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1.5 rounded-full bg-raised px-2.5 py-1">
                  <View className="h-1.5 w-1.5 rounded-full bg-emerald" />
                  <Text className="font-mono text-[10px] text-ink">{formatTimer(lobby.expiresAt, now)}</Text>
                </View>
              </View>

              <Text className="mt-3 font-body-bold text-[18px] leading-6 text-ink">{lobby.title}</Text>

              <View className="mt-4 flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Users size={15} color={colors.lime} />
                  <Text className="font-mono text-[11px] text-lime">
                    Team Voice ({lobby.playerCount}/{lobby.maxSlots})
                  </Text>
                </View>
                <Pressable
                  onPress={handleCopyCode}
                  className="flex-row items-center gap-2 rounded-full border border-hairline bg-raised px-3 py-1.5"
                >
                  <Text className="font-mono-bold text-[11px] text-muted">{lobby.squadCode}</Text>
                  <Copy size={12} color={colors.lime} />
                </Pressable>
              </View>
              {copied ? <Text className="mt-2 text-right font-body text-[10px] text-lime">Invite code copied</Text> : null}
            </View>

            {launchBanner ? (
              <View className="mt-3 rounded-2xl border border-lime/40 bg-lime/10 px-4 py-3">
                <Text className="font-body-medium text-[12px] text-lime">{launchBanner}</Text>
              </View>
            ) : null}

            <View className="mt-3 flex-row flex-wrap gap-3">
              {lobby.members.map((member) => {
                const memberIsHost = member.userId === lobby.hostId;
                return (
                  <Pressable
                    key={member.id}
                    onPress={() => router.push(`/player/${member.userId}`)}
                    className="rounded-[20px] border border-hairline bg-surface p-4"
                    style={{ width: "48.5%" }}
                  >
                    <View className="items-center">
                      <View>
                        <Avatar
                          username={member.user.username}
                          size={64}
                          isOnline
                          ringClassName={member.isReady ? "bg-lime" : "bg-hairline"}
                        />
                        <View className="absolute -right-1 top-0 flex-row items-center gap-1 rounded-full bg-raised px-1.5 py-[1px]">
                          <View className="h-1.5 w-1.5 rounded-full bg-emerald" />
                          <Text className="font-mono text-[8px] text-ink">{member.user.pingMs}ms</Text>
                        </View>
                        {member.user.micAvailable ? (
                          <View className="absolute -bottom-1 right-0 h-5 w-5 items-center justify-center rounded-full border border-canvas bg-hackathon">
                            <Mic size={10} color={colors.canvas} />
                          </View>
                        ) : null}
                      </View>

                      <View className="mt-3 flex-row items-center gap-1.5">
                        <Text className="font-body-bold text-[14px] text-ink" numberOfLines={1}>
                          {member.user.username}
                        </Text>
                        {memberIsHost ? (
                          <View className="rounded-full bg-lime/15 px-1.5 py-[2px]">
                            <Text className="font-mono text-[7px] tracking-[0.8px] text-lime">HOST</Text>
                          </View>
                        ) : null}
                      </View>

                      <Text className="mt-1 font-body text-[11px] text-muted">{member.roleLabel ?? "Flex"}</Text>

                      <View
                        className={`mt-3 w-full flex-row items-center justify-center gap-1 rounded-full py-1.5 ${
                          member.isReady ? "bg-lime/15" : "bg-raised"
                        }`}
                      >
                        {member.isReady ? (
                          <CheckCircle2 size={11} color={colors.lime} />
                        ) : (
                          <ActivityIndicator size={10} color={colors.muted} />
                        )}
                        <Text
                          className={`font-mono text-[8px] tracking-[0.8px] ${
                            member.isReady ? "text-lime" : "text-muted"
                          }`}
                        >
                          {member.isReady ? "READY" : "WAITING"}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })}

              {Array.from({ length: emptySlots }).map((_, index) => (
                <View
                  key={`empty-${index}`}
                  className="items-center justify-center rounded-[20px] border border-dashed border-hairline bg-surface p-4"
                  style={{ width: "48.5%" }}
                >
                  <View className="h-14 w-14 items-center justify-center rounded-full bg-raised">
                    <UserPlus size={22} color={colors.muted} />
                  </View>
                  <Text className="mt-3 font-body-bold text-[14px] text-ink">Open Slot</Text>
                  <Text className="mt-1 font-body text-[11px] text-faint">Waiting for player...</Text>
                  <Pressable
                    onPress={handleCopyCode}
                    className="mt-3 w-full flex-row items-center justify-center gap-1 rounded-full bg-raised py-1.5"
                  >
                    <Link2 size={11} color={colors.lime} />
                    <Text className="font-mono text-[8px] tracking-[0.8px] text-lime">INVITE FRIEND</Text>
                  </Pressable>
                </View>
              ))}
            </View>

            <View className="mt-4 rounded-[20px] border border-hairline bg-surface p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Text className="font-body-bold text-[16px] text-ink">Squad Comms</Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <View className="h-1.5 w-1.5 rounded-full bg-emerald" />
                  <Text className="font-mono text-[9px] text-muted">Live</Text>
                </View>
              </View>

              <ScrollView
                ref={commsRef}
                style={{ maxHeight: 260 }}
                contentContainerStyle={{ paddingVertical: 12 }}
                showsVerticalScrollIndicator={false}
              >
                {messages.map((message) =>
                  message.messageType === "SYSTEM" ? (
                    <View key={message.id} className="my-2 items-center">
                      <View className="rounded-full bg-raised px-3 py-1.5">
                        <Text className="font-body text-[11px] text-muted">⚡ {message.content}</Text>
                      </View>
                    </View>
                  ) : (
                    <View key={message.id} className="mb-4 flex-row gap-2">
                      <Avatar username={message.sender?.username ?? "SQ"} size={28} />
                      <View className="flex-1">
                        <View className="flex-row items-center justify-between">
                          <Text className="font-body-bold text-[12px] text-lime">{message.sender?.username}</Text>
                          <Text className="font-body text-[10px] text-faint">{formatTimeAgo(message.createdAt)}</Text>
                        </View>
                        <Text className="mt-1 font-body text-[13px] leading-5 text-ink">{message.content}</Text>
                      </View>
                    </View>
                  ),
                )}
              </ScrollView>

              <View className="mt-2 flex-row items-center gap-2 rounded-full border border-hairline bg-raised px-3 py-2">
                <Smile size={16} color={colors.faint} />
                <Mic size={16} color={colors.faint} />
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  onSubmitEditing={handleSend}
                  placeholder="Send squad message..."
                  placeholderTextColor={colors.faint}
                  className="flex-1 font-body text-[13px] text-ink"
                />
                <Pressable
                  onPress={handleSend}
                  accessibilityLabel="Send message"
                  className="h-9 w-9 items-center justify-center rounded-full bg-lime"
                >
                  <Send size={15} color={colors.canvas} />
                </Pressable>
              </View>
            </View>
          </ScrollView>

          <View className="flex-row items-center gap-3 border-t border-hairline px-4 py-3">
            <Pressable
              onPress={handleReadyToggle}
              className={`h-[48px] flex-1 flex-row items-center justify-center gap-2 rounded-full border ${
                currentMember?.isReady ? "border-lime bg-lime/15" : "border-hairline bg-raised"
              }`}
            >
              <CheckCircle2 size={16} color={currentMember?.isReady ? colors.lime : colors.muted} />
              <Text
                className={`font-body-bold text-[13px] ${currentMember?.isReady ? "text-lime" : "text-muted"}`}
              >
                {currentMember?.isReady ? "You are Ready" : "Set Ready"}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setLaunchModalOpen(true)}
              disabled={!isHost}
              className={`h-[48px] flex-1 flex-row items-center justify-center gap-2 rounded-full ${
                isHost ? "bg-lime" : "border border-hairline bg-surface"
              }`}
              style={
                isHost
                  ? { shadowColor: colors.lime, shadowOpacity: 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: 5 } }
                  : undefined
              }
            >
              <Gamepad2 size={17} color={isHost ? colors.canvas : colors.faint} />
              <Text className={`font-body-bold text-[13px] ${isHost ? "text-canvas" : "text-faint"}`}>
                {isHost ? "Launch Game" : "Host Launches"}
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Modal transparent visible={launchModalOpen} animationType="fade" onRequestClose={() => setLaunchModalOpen(false)}>
        <View className="flex-1 items-center justify-center bg-canvas/80 px-6">
          <View className="w-full max-w-[380px] rounded-[24px] border border-hairline bg-surface p-6">
            <Text className="font-display text-[20px] text-ink">Launch Match</Text>
            <Text className="mt-2 font-body text-[13px] leading-5 text-muted">
              Your squad will be pulled into {lobby.gameRealm} on Ascent. All ready members get the launch ping.
            </Text>

            <View className="mt-4 rounded-2xl border border-hairline bg-raised px-4 py-3">
              <Text className="font-mono text-[10px] text-faint">SQUAD CODE</Text>
              <Text className="mt-1 font-mono-bold text-[14px] text-lime">{lobby.squadCode}</Text>
            </View>

            <View className="mt-5 gap-2">
              <LimeButton label="Confirm & Launch" onPress={handleLaunch} />
              <Pressable
                onPress={() => setLaunchModalOpen(false)}
                className="h-[46px] items-center justify-center rounded-full border border-hairline"
              >
                <Text className="font-body-medium text-[13px] text-muted">Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </AppFrame>
  );
}
