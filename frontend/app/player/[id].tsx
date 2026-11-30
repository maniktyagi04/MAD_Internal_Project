import { LinearGradient } from "expo-linear-gradient";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import {
  Activity,
  BadgeCheck,
  ChevronLeft,
  Copy,
  Gamepad2,
  Headphones,
  MessageSquare,
  Mic,
  MoreHorizontal,
  Shield,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppFrame } from "../../components/AppFrame";
import { Avatar } from "../../components/Avatar";
import { LimeButton } from "../../components/LimeButton";
import { useAuth } from "../../context/AuthContext";
import { api, ApiError } from "../../services/api";
import type { MatchRecord, SquadUser } from "../../services/types";
import { colors, endorsementIcons } from "../../theme/tokens";
import { formatPercent, formatTimeAgo } from "../../utils/format";

export default function PlayerProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, isBooting } = useAuth();
  const playerId = Array.isArray(id) ? id[0] : id;

  const [player, setPlayer] = useState<SquadUser | null>(null);
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const loadPlayer = async () => {
      if (!playerId) {
        return;
      }
      try {
        const profile = await api.player(playerId);
        setPlayer(profile.user);
        setMatches(profile.matchHistory);
      } catch (error) {
        setNotice(error instanceof ApiError ? error.message : "Could not load this player.");
      } finally {
        setIsLoading(false);
      }
    };

    void loadPlayer();
  }, [playerId]);

  const showNotice = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(null), 2200);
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

  if (!player) {
    return (
      <AppFrame>
        <View className="flex-1 items-center justify-center bg-canvas px-6">
          <Text className="font-display text-[18px] text-ink">Player not found</Text>
          <Text className="mt-2 text-center font-body text-[13px] text-muted">{notice}</Text>
          <Pressable onPress={() => router.back()} className="mt-5 rounded-full bg-lime px-6 py-3">
            <Text className="font-body-bold text-[13px] text-canvas">Go back</Text>
          </Pressable>
        </View>
      </AppFrame>
    );
  }

  const rankProgress = Math.min(Math.max(player.rankRr, 0), 100);
  const rrToNextTier = Math.max(100 - player.rankRr, 0);

  return (
    <AppFrame>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View className="flex-row items-center justify-between px-4 py-3">
          <View className="flex-row items-center gap-2">
            <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Go back">
              <ChevronLeft size={22} color={colors.ink} />
            </Pressable>
            <View className="flex-row items-center gap-1.5 rounded-full bg-raised px-2.5 py-1">
              <View className="h-1.5 w-1.5 rounded-full bg-emerald" />
              <Text className="font-mono text-[9px] tracking-[1.2px] text-muted">IN VOICE CHANNEL #02</Text>
            </View>
          </View>

          <View className="flex-row items-center gap-3">
            <Pressable hitSlop={8} accessibilityLabel="More options">
              <MoreHorizontal size={20} color={colors.muted} />
            </Pressable>
            <Pressable onPress={() => router.back()} hitSlop={8} accessibilityLabel="Close profile">
              <X size={20} color={colors.muted} />
            </Pressable>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
          {notice ? (
            <View className="mx-4 mb-3 rounded-2xl border border-lime/40 bg-lime/10 px-4 py-3">
              <Text className="font-body-medium text-[12px] text-lime">{notice}</Text>
            </View>
          ) : null}

          <View className="mx-4 overflow-hidden rounded-[22px] border border-hairline bg-surface">
            <View style={{ height: 150 }}>
              <Image
                source={require("../../assets/images/banner-arena.jpg")}
                style={{ width: "100%", height: "100%", opacity: 0.85 }}
                resizeMode="cover"
              />
              <LinearGradient
                colors={["rgba(13,17,16,0)", "rgba(13,17,16,0.85)", "#181F1C"]}
                style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 0 }}
              />
              {player.universityOrg ? (
                <View className="absolute right-3 top-3 flex-row items-center gap-1.5 rounded-full border border-hairline bg-canvas/85 px-3 py-1.5">
                  <Text className="text-[10px]">🎓</Text>
                  <Text className="font-mono text-[8px] tracking-[1px] text-ink">
                    {player.universityOrg.toUpperCase()}
                  </Text>
                </View>
              ) : null}
            </View>

            <View className="px-4 pb-4" style={{ marginTop: -46 }}>
              <View className="flex-row items-end justify-between">
                <View>
                  <Avatar username={player.username} size={86} ringClassName="bg-surface" />
                  <View className="absolute bottom-0 right-0 h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-hackathon">
                    <Mic size={11} color={colors.canvas} />
                  </View>
                </View>

                <View className="mb-2 items-end gap-1.5">
                  <View className="flex-row items-center gap-1.5 rounded-full border border-hackathon/40 bg-hackathon/10 px-2.5 py-1">
                    <UsersDot />
                    <Text className="font-body text-[10px] text-hackathon">Played 4x together</Text>
                  </View>
                  <View className="flex-row items-center gap-1.5">
                    <View className="h-1.5 w-1.5 rounded-full bg-emerald" />
                    <Text className="font-body text-[10px] text-muted">Low Latency ({player.pingMs}ms)</Text>
                  </View>
                </View>
              </View>

              <View className="mt-3 flex-row items-center gap-2">
                <Text className="font-display text-[26px] leading-8 text-ink">{player.username}</Text>
                {player.gamerTag ? (
                  <Text className="font-mono text-[12px] text-muted">{player.gamerTag}</Text>
                ) : null}
                {player.isVerified ? <BadgeCheck size={16} color={colors.lime} /> : null}
              </View>

              <Text className="mt-1 font-body text-[12px] text-muted">
                {player.bioSubtitle ?? "SquadUp player"}
              </Text>

              <View className="mt-3 flex-row flex-wrap gap-2">
                {player.discordHandle ? (
                  <View className="flex-row items-center gap-1.5 rounded-full bg-raised px-2.5 py-1.5">
                    <Headphones size={11} color={colors.muted} />
                    <Text className="font-body text-[10px] text-muted">{player.discordHandle}</Text>
                  </View>
                ) : null}
                <View className="flex-row items-center gap-1.5 rounded-full bg-raised px-2.5 py-1.5">
                  <Gamepad2 size={11} color={colors.muted} />
                  <Text className="font-body text-[10px] text-muted">
                    {player.isVerified ? "Riot Verified" : "Unverified"}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1.5 rounded-full bg-raised px-2.5 py-1.5">
                  <Activity size={11} color={colors.muted} />
                  <Text className="font-body text-[10px] text-muted">Active {formatTimeAgo(player.lastActiveAt)}</Text>
                </View>
              </View>
            </View>
          </View>

          <View className="mx-4 mt-4 rounded-[22px] border border-hairline bg-surface p-4">
            <View className="flex-row items-start justify-between">
              <View className="flex-row items-center gap-3">
                <View className="h-14 w-14 items-center justify-center rounded-full border border-lime/40 bg-lime/10">
                  <Shield size={24} color={colors.lime} />
                </View>
                <View>
                  <Text className="font-display text-[21px] leading-6 text-ink">{player.rankTier ?? "Unranked"}</Text>
                  <View className="mt-1.5 flex-row items-center gap-2">
                    <View className="rounded-full bg-lime/15 px-2 py-[3px]">
                      <Text className="font-mono text-[8px] tracking-[0.8px] text-lime">COMPETITIVE</Text>
                    </View>
                    <Text className="font-body text-[10px] text-muted">
                      Rank Rating: <Text className="font-mono text-[10px] text-ink">{player.rankRr} / 100 RR</Text>
                    </Text>
                  </View>
                </View>
              </View>

              <View className="items-end">
                <Text className="font-mono text-[8px] tracking-[0.8px] text-faint">PEAK CAREER</Text>
                <Text className="font-body-bold text-[11px] text-hackathon">{player.peakRank ?? "Unranked"}</Text>
              </View>
            </View>

            <View className="mt-4">
              <View className="h-2 w-full overflow-hidden rounded-full bg-raised">
                <View
                  className="h-full rounded-full bg-lime"
                  style={{ width: `${rankProgress}%`, shadowColor: colors.lime, shadowOpacity: 0.6, shadowRadius: 8 }}
                />
              </View>
              <View className="mt-2 flex-row items-center justify-between">
                <Text className="font-body text-[10px] text-faint">Tier Progress</Text>
                <Text className="font-body text-[10px] text-muted">{rrToNextTier} RR to next tier</Text>
              </View>
            </View>

            <View className="mt-4 flex-row gap-2">
              <StatTile label="WIN RATE" value={formatPercent(player.winRate)} note="Past 20 games" />
              <StatTile label="K/D RATIO" value={player.kdRatio.toFixed(2)} note="+0.14 this week" />
              <StatTile label="HEADSHOT %" value={formatPercent(player.headshotPct)} note="Top 4% NA" />
            </View>

            <View className="mt-4 rounded-[16px] border border-hairline bg-raised p-3">
              <View className="flex-row items-center justify-between">
                <Text className="font-body-bold text-[12px] text-ink">
                  ⚔️ Primary Role: {player.primaryRole ?? "Flex"}
                </Text>
                <Text className="font-body text-[10px] text-faint">{matches.length * 14} Matches</Text>
              </View>

              {player.agentStats.length > 0 ? (
                <View className="mt-2 flex-row gap-2">
                  {player.agentStats.map((agent) => (
                    <View
                      key={agent.name}
                      className="flex-1 flex-row items-center justify-between rounded-xl border border-hairline bg-canvas px-2.5 py-2"
                    >
                      <View className="flex-row items-center gap-2">
                        <View className="h-6 w-6 items-center justify-center rounded-md bg-surface">
                          <Text className="font-mono text-[8px] text-lime">{agent.abbreviation}</Text>
                        </View>
                        <Text className="font-body text-[11px] text-ink">{agent.name}</Text>
                      </View>
                      <Text className="font-mono text-[9px] text-lime">{agent.winRate}% WR</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          </View>

          <View className="mx-4 mt-4 rounded-[22px] border border-hairline bg-surface p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <ShieldCheck size={16} color={colors.emerald} />
                <Text className="font-body-bold text-[15px] text-ink">Squad Trust Score</Text>
              </View>
              <View className="rounded-full bg-emerald/15 px-2.5 py-1">
                <Text className="font-mono text-[10px] text-emerald">{player.trustScore}% (HIGH)</Text>
              </View>
            </View>

            <View className="mt-3 flex-row flex-wrap gap-2">
              {player.endorsements.map((endorsement) => (
                <View key={endorsement} className="flex-row items-center gap-1.5 rounded-full bg-raised px-3 py-1.5">
                  <Text className="text-[10px]">{endorsementIcons[endorsement] ?? "✨"}</Text>
                  <Text className="font-body text-[11px] text-muted">{endorsement}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="mx-4 mt-4 rounded-[22px] border border-hairline bg-surface p-4">
            <View className="flex-row items-center justify-between">
              <Text className="font-body-bold text-[15px] text-ink">🕹️ Recent Matches</Text>
              <Text className="font-mono text-[8px] tracking-[1px] text-faint">COMPETITIVE 5V5</Text>
            </View>

            <View className="mt-3 gap-2">
              {matches.length === 0 ? (
                <Text className="py-3 font-body text-[12px] text-faint">No matches recorded yet.</Text>
              ) : (
                matches.map((match) => (
                  <View
                    key={match.id}
                    className="flex-row items-center justify-between rounded-[16px] border border-hairline bg-raised px-3 py-3"
                  >
                    <View className="flex-row items-center gap-2.5">
                      <View
                        className={`h-8 w-1 rounded-full ${
                          match.result === "VICTORY" ? "bg-emerald" : "bg-valorant"
                        }`}
                      />
                      <View>
                        <View className="flex-row items-center gap-1.5">
                          <Text className="font-body-bold text-[12px] text-ink">{match.mapName}</Text>
                          {match.mvpBadge ? (
                            <View className="rounded-full bg-lime/15 px-1.5 py-[2px]">
                              <Text className="font-mono text-[7px] tracking-[0.6px] text-lime">{match.mvpBadge}</Text>
                            </View>
                          ) : null}
                        </View>
                        <Text className="mt-0.5 font-body text-[10px] text-faint">
                          {match.agentName ?? "Flex"} • {match.kdaString ?? "-"}
                        </Text>
                      </View>
                    </View>

                    <View className="items-end">
                      <Text
                        className={`font-mono text-[9px] tracking-[0.8px] ${
                          match.result === "VICTORY" ? "text-emerald" : "text-valorant"
                        }`}
                      >
                        {match.result}
                      </Text>
                      <Text className="mt-0.5 font-mono text-[10px] text-muted">{match.scoreString}</Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          </View>
        </ScrollView>

        <View className="border-t border-hairline px-4 pb-4 pt-3">
          <View className="flex-row gap-2">
            <View className="flex-[1.4]">
              <LimeButton
                label="Invite to Party"
                size="md"
                onPress={() => showNotice(`Invite sent to ${player.username}`)}
                icon={<Gamepad2 size={15} color={colors.canvas} />}
              />
            </View>
            <Pressable
              onPress={() => showNotice(`${player.username} added to your squad list`)}
              className="h-[42px] flex-1 flex-row items-center justify-center gap-1.5 rounded-full border border-hairline bg-surface"
            >
              <UserPlus size={15} color={colors.ink} />
              <Text className="font-body-bold text-[12px] text-ink">Add</Text>
            </Pressable>
          </View>

          <View className="mt-2 flex-row gap-2">
            <Pressable
              onPress={() => showNotice("Direct whisper channel opened")}
              className="h-[38px] flex-1 flex-row items-center justify-center gap-1.5 rounded-full border border-hairline bg-raised"
            >
              <MessageSquare size={13} color={colors.muted} />
              <Text className="font-body text-[11px] text-muted">Direct Whisper</Text>
            </Pressable>
            <Pressable
              onPress={() => showNotice("Report submitted to SquadUp trust & safety")}
              className="h-[38px] flex-1 flex-row items-center justify-center gap-1.5 rounded-full border border-hairline bg-raised"
            >
              <Copy size={13} color={colors.muted} />
              <Text className="font-body text-[11px] text-muted">Report / Block</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </AppFrame>
  );
}

function UsersDot() {
  return <View className="h-1.5 w-1.5 rounded-full bg-hackathon" />;
}

function StatTile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <View className="flex-1 items-center rounded-[16px] border border-hairline bg-raised px-2 py-3">
      <Text className="font-mono text-[8px] tracking-[0.8px] text-faint">{label}</Text>
      <Text className="mt-1 font-mono-bold text-[16px] text-ink">{value}</Text>
      <Text className="mt-1 text-center font-body text-[9px] text-faint">{note}</Text>
    </View>
  );
}
