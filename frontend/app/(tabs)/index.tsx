import { useFocusEffect, useRouter } from "expo-router";
import { Bell, Plus, Search, SlidersHorizontal, Mic, Zap, Joystick } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";
import { Avatar } from "../../components/Avatar";
import { BrandEmblem } from "../../components/BrandEmblem";
import { Chip } from "../../components/Chip";
import { LobbyCard } from "../../components/LobbyCard";
import { useAuth } from "../../context/AuthContext";
import { api, ApiError } from "../../services/api";
import { getLobbySocket } from "../../services/socket";
import type { Lobby } from "../../services/types";
import { categoryFilters, colors } from "../../theme/tokens";

export default function LobbiesScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const preferredRealm = user?.preferredRealms?.[0];
  const [category, setCategory] = useState(() =>
    preferredRealm && categoryFilters.includes(preferredRealm) ? preferredRealm : "ALL",
  );
  const [search, setSearch] = useState("");
  const [micOnly, setMicOnly] = useState(false);
  const [rankedOnly, setRankedOnly] = useState(false);
  const [lobbies, setLobbies] = useState<Lobby[]>([]);
  const [telemetry, setTelemetry] = useState({ onlineGamers: 0, openLobbies: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [joiningLobbyId, setJoiningLobbyId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }
    searchTimeout.current = setTimeout(() => setDebouncedSearch(search), 300);
    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, [search]);

  const loadLobbies = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (mode === "refresh") {
        setIsRefreshing(true);
      }
      try {
        const feed = await api.lobbies({
          category,
          search: debouncedSearch,
          mic: micOnly,
          ranked: rankedOnly,
        });
        setLobbies(feed.lobbies);
        setTelemetry(feed.telemetry);
        setErrorMessage(null);
      } catch (error) {
        setErrorMessage(error instanceof ApiError ? error.message : "Could not load lobbies.");
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [category, debouncedSearch, micOnly, rankedOnly],
  );

  useEffect(() => {
    void loadLobbies();
  }, [loadLobbies]);

  useFocusEffect(
    useCallback(() => {
      void loadLobbies();
    }, [loadLobbies]),
  );

  useEffect(() => {
    const socket = getLobbySocket();
    if (!socket) {
      return;
    }
    const handleFeedChange = () => {
      void loadLobbies();
    };
    socket.on("lobby:created", handleFeedChange);
    socket.on("lobbies:changed", handleFeedChange);
    socket.on("lobby:dissolved", handleFeedChange);
    return () => {
      socket.off("lobby:created", handleFeedChange);
      socket.off("lobbies:changed", handleFeedChange);
      socket.off("lobby:dissolved", handleFeedChange);
    };
  }, [loadLobbies]);

  const handleJoin = async (lobby: Lobby) => {
    const isMember = lobby.members.some((member) => member.userId === user?.id);
    if (isMember) {
      router.push(`/lobby/${lobby.id}`);
      return;
    }

    setJoiningLobbyId(lobby.id);
    setErrorMessage(null);
    try {
      await api.joinLobby(lobby.id);
      router.push(`/lobby/${lobby.id}`);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Could not join this squad.");
    } finally {
      setJoiningLobbyId(null);
    }
  };

  return (
    <View className="flex-1 bg-canvas">
      <View className="flex-row items-center justify-between border-b border-hairline px-4 py-3">
        <View className="flex-row items-center gap-2">
          <BrandEmblem size={26} />
          <Text className="font-display text-[16px] text-ink">SquadUp</Text>
          <View className="h-4 w-px bg-hairline" />
          <Text className="font-mono text-[10px] tracking-[1.6px] text-faint">LOBBIES</Text>
        </View>

        <View className="flex-row items-center gap-3">
          <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel="Notifications">
            <Bell size={20} color={colors.ink} />
            <View className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald" />
          </Pressable>
          <Avatar username={user?.username ?? "SQ"} size={34} isOnline showStatus ringClassName="bg-hairline" />
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => loadLobbies("refresh")} tintColor={colors.lime} />}
        showsVerticalScrollIndicator={false}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, gap: 8 }}>
          {categoryFilters.map((filter) => (
            <Chip key={filter} label={filter} active={category === filter} onPress={() => setCategory(filter)} />
          ))}
        </ScrollView>

        <View className="mt-4 flex-row items-center gap-2 px-4">
          <View className="flex-1 flex-row items-center gap-2 rounded-full border border-hairline bg-raised px-4 py-3">
            <Search size={16} color={colors.faint} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search game, rank, or squad..."
              placeholderTextColor={colors.faint}
              className="flex-1 font-body text-[13px] text-ink"
            />
          </View>
          <Pressable
            onPress={() => {
              const nextMic = !micOnly;
              const nextRanked = !rankedOnly;
              setMicOnly(nextMic);
              setRankedOnly(nextRanked);
            }}
            accessibilityRole="button"
            accessibilityLabel="Toggle advanced filters"
            className={`h-[46px] w-[46px] items-center justify-center rounded-2xl border ${
              micOnly || rankedOnly ? "border-lime bg-lime/15" : "border-hairline bg-raised"
            }`}
          >
            <SlidersHorizontal size={18} color={micOnly || rankedOnly ? colors.lime : colors.muted} />
          </Pressable>
        </View>

        <View className="mt-3 flex-row flex-wrap gap-2 px-4">
          <Chip
            label="MIC REQUIRED"
            tone="tag"
            active={micOnly}
            onPress={() => setMicOnly((current) => !current)}
            icon={<Mic size={12} color={micOnly ? colors.canvas : colors.muted} />}
          />
          <Chip
            label="RANKED / TRYHARD"
            tone="tag"
            active={rankedOnly}
            onPress={() => setRankedOnly((current) => !current)}
            icon={<Zap size={12} color={rankedOnly ? colors.canvas : colors.muted} />}
          />
          <Chip
            label="CASUAL"
            tone="tag"
            active={!rankedOnly && !micOnly}
            onPress={() => {
              setRankedOnly(false);
              setMicOnly(false);
            }}
            icon={<Joystick size={12} color={!rankedOnly && !micOnly ? colors.canvas : colors.muted} />}
          />
        </View>

        <View className="mx-4 mt-4 flex-row items-center justify-between border-y border-hairline py-3">
          <View className="flex-row items-center gap-2">
            <View className="h-2 w-2 rounded-full bg-emerald" />
            <Text className="font-body-bold text-[10px] tracking-[1.2px] text-lime">
              {telemetry.onlineGamers} GAMERS ONLINE
            </Text>
          </View>
          <Text className="font-mono text-[10px] text-muted">{telemetry.openLobbies} Open Lobbies</Text>
        </View>

        {errorMessage ? (
          <View className="mx-4 mt-3 rounded-2xl border border-valorant/40 bg-valorant/10 px-4 py-3">
            <Text className="font-body-medium text-[12px] text-valorant">{errorMessage}</Text>
          </View>
        ) : null}

        <View className="mt-4 gap-3 px-4">
          {isLoading ? (
            <View className="items-center py-16">
              <ActivityIndicator color={colors.lime} />
            </View>
          ) : lobbies.length === 0 ? (
            <View className="items-center rounded-[20px] border border-dashed border-hairline bg-surface px-6 py-12">
              <Text className="font-display text-[16px] text-ink">No squads match yet</Text>
              <Text className="mt-2 text-center font-body text-[12px] text-muted">
                Loosen the filters or open your own lobby — the feed updates live.
              </Text>
            </View>
          ) : (
            lobbies.map((lobby) => (
              <LobbyCard key={lobby.id} lobby={lobby} onJoin={handleJoin} joining={joiningLobbyId === lobby.id} />
            ))
          )}
        </View>
      </ScrollView>

      <Pressable
        onPress={() =>
          router.push({
            pathname: "/create-squad",
            params: { realm: category !== "ALL" ? category : preferredRealm || "" },
          })
        }
        accessibilityRole="button"
        accessibilityLabel="Create a squad"
        className="absolute bottom-[22px] right-5 h-14 w-14 items-center justify-center rounded-full bg-lime"
        style={{ shadowColor: colors.lime, shadowOpacity: 0.45, shadowRadius: 20, shadowOffset: { width: 0, height: 6 } }}
      >
        <Plus size={26} color={colors.canvas} strokeWidth={2.6} />
      </Pressable>
    </View>
  );
}
