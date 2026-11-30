import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { ChevronDown, Minus, Plus, Rocket, Sparkles, User, X } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppFrame } from "../components/AppFrame";
import { Avatar } from "../components/Avatar";
import { GameBadge } from "../components/GameBadge";
import { LimeButton } from "../components/LimeButton";
import { ToggleSwitch } from "../components/ToggleSwitch";
import { REALM_CONFIGS, REALM_LIST, resolveRealmKey, type RealmKey } from "../constants/realms";
import { useAuth } from "../context/AuthContext";
import { api, ApiError } from "../services/api";
import { colors } from "../theme/tokens";
import { formatDissolveLabel } from "../utils/format";

const dissolveChoices = [15, 30, 60, 120];

export default function CreateSquadScreen() {
  const router = useRouter();
  const { user, isBooting } = useAuth();
  const params = useLocalSearchParams<{ realm?: string }>();

  const routeRealm = Array.isArray(params.realm) ? params.realm[0] : params.realm;
  const initialRealm = resolveRealmKey(routeRealm) ?? resolveRealmKey(user?.preferredRealms?.[0]);

  const [selectedRealm, setSelectedRealm] = useState<RealmKey>(initialRealm ?? "VALORANT");
  const [showRealmPicker, setShowRealmPicker] = useState(!initialRealm);
  const [title, setTitle] = useState("");
  const [quickTitleIndex, setQuickTitleIndex] = useState(0);
  const [slotsToFill, setSlotsToFill] = useState(REALM_CONFIGS[initialRealm ?? "VALORANT"].defaultOpenSlots);
  const [requiredRank, setRequiredRank] = useState(REALM_CONFIGS[initialRealm ?? "VALORANT"].rankTiers[0]);
  const [rankMenuOpen, setRankMenuOpen] = useState(false);
  const [autoDissolveMins, setAutoDissolveMins] = useState(30);
  const [micRequired, setMicRequired] = useState(true);
  const [isCompetitive, setIsCompetitive] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);

  const config = REALM_CONFIGS[selectedRealm];
  const suggestedTitle = config.quickTitles[quickTitleIndex % config.quickTitles.length];

  const selectRealm = (nextRealm: RealmKey) => {
    const nextConfig = REALM_CONFIGS[nextRealm];
    setSelectedRealm(nextRealm);
    setRequiredRank(nextConfig.rankTiers[0]);
    setSlotsToFill(nextConfig.defaultOpenSlots);
    setQuickTitleIndex(0);
    setRankMenuOpen(false);
  };

  const handleQuickFill = () => {
    setTitle(suggestedTitle);
    setQuickTitleIndex((current) => (current + 1) % config.quickTitles.length);
  };

  const handleLaunch = async () => {
    setErrorMessage(null);

    if (title.trim().length < 4) {
      setErrorMessage("Give your squad a title with at least 4 characters.");
      return;
    }

    setIsLaunching(true);
    try {
      const { lobby } = await api.createLobby({
        title: title.trim(),
        gameRealm: selectedRealm,
        slotsToFill,
        requiredRank,
        hostRoleLabel: config.roleLabels[0],
        autoDissolveMins,
        micRequired,
        isCompetitive,
      });
      router.replace(`/lobby/${lobby.id}`);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Could not launch the lobby.");
    } finally {
      setIsLaunching(false);
    }
  };

  if (!isBooting && !user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <AppFrame>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
          <View className="flex-row items-center justify-between border-b border-hairline px-4 py-3">
            <View className="flex-row items-center gap-2">
              <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Close create squad">
                <X size={20} color={colors.ink} />
              </Pressable>
              <Text className="font-display text-[15px] text-ink">SquadUp Create Squad</Text>
            </View>
            <Avatar username={user?.username ?? "SQ"} size={32} ringClassName="bg-hairline" />
          </View>

          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
            <View className="rounded-[24px] border border-hairline bg-surface p-5">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2 rounded-full border border-hairline bg-raised px-3 py-1.5">
                  <View className="h-1.5 w-1.5 rounded-full bg-emerald" />
                  <Text className="font-mono text-[9px] tracking-[1.4px] text-lime">LIVE MATCHMAKING</Text>
                </View>
                <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Close">
                  <X size={18} color={colors.muted} />
                </Pressable>
              </View>

              <Text className="mt-4 font-display text-[28px] leading-9 text-ink">Create LFG Squad</Text>
              <Text className="mt-2 font-body text-[13px] leading-5 text-muted">
                Find your dream team in seconds and conquer the leaderboards.
              </Text>

              {errorMessage ? (
                <View className="mt-4 rounded-2xl border border-valorant/40 bg-valorant/10 px-4 py-3">
                  <Text className="font-body-medium text-[12px] text-valorant">{errorMessage}</Text>
                </View>
              ) : null}

              <View className="mt-6 flex-row items-center justify-between">
                <Text className="font-mono text-[10px] tracking-[1.4px] text-muted"># SQUAD TITLE</Text>
                <Text className="font-mono text-[10px] text-lime">{title.length}/60</Text>
              </View>
              <View className="mt-2 flex-row items-center gap-2 rounded-2xl border border-hairline bg-raised px-4 py-3">
                <TextInput
                  value={title}
                  onChangeText={(value) => setTitle(value.slice(0, 60))}
                  placeholder={suggestedTitle}
                  placeholderTextColor={colors.faint}
                  className="flex-1 font-body text-[15px] text-ink"
                />
                <Pressable onPress={handleQuickFill} hitSlop={8} accessibilityLabel="Fill suggested squad title">
                  <Sparkles size={18} color={colors.lime} />
                </Pressable>
              </View>

              <View className="mt-6 flex-row items-center justify-between">
                <Text className="font-mono text-[10px] tracking-[1.4px] text-muted">🎮 SELECT GAME / REALM</Text>
                <Text className="font-body text-[10px] text-faint">{REALM_LIST.length} active arenas</Text>
              </View>

              {showRealmPicker ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 10 }}>
                  {REALM_LIST.map((realm) => (
                    <Pressable
                      key={realm}
                      onPress={() => selectRealm(realm)}
                      className={`flex-row items-center gap-2 rounded-full border px-4 py-2.5 ${
                        selectedRealm === realm ? "border-lime bg-lime" : "border-hairline bg-raised"
                      }`}
                    >
                      <Text
                        className={`font-body-bold text-[12px] ${
                          selectedRealm === realm ? "text-canvas" : "text-muted"
                        }`}
                      >
                        {realm}
                      </Text>
                      {selectedRealm === realm ? <View className="h-1.5 w-1.5 rounded-full bg-canvas" /> : null}
                    </Pressable>
                  ))}
                </ScrollView>
              ) : (
                <View
                  className="mt-2 flex-row items-center justify-between rounded-2xl border px-4 py-3"
                  style={{ borderColor: config.border, backgroundColor: config.tint }}
                >
                  <View className="flex-row items-center gap-2.5">
                    <GameBadge realm={selectedRealm} small />
                    <Text className="font-body text-[11px] text-muted">• Selected Arena</Text>
                  </View>
                  <Pressable
                    onPress={() => setShowRealmPicker(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Change arena"
                    className="rounded-full border border-hairline bg-surface px-3.5 py-1.5"
                  >
                    <Text className="font-body-medium text-[11px] text-ink">Change</Text>
                  </Pressable>
                </View>
              )}

              <View className="mt-5 rounded-[20px] border border-hairline bg-raised p-4">
                <View className="flex-row items-start justify-between">
                  <View className="flex-1 pr-3">
                    <Text className="font-mono text-[10px] tracking-[1.3px] text-muted">👥 SLOTS TO FILL</Text>
                    <Text className="mt-1 font-body text-[11px] leading-4 text-faint">
                      {selectedRealm} squad • {slotsToFill + 1} total slots
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-3 rounded-full bg-canvas px-2 py-1.5">
                    <Pressable
                      onPress={() => setSlotsToFill((current) => Math.max(1, current - 1))}
                      hitSlop={6}
                      accessibilityLabel="Remove a slot"
                      className="h-7 w-7 items-center justify-center rounded-full bg-surface"
                    >
                      <Minus size={14} color={colors.ink} />
                    </Pressable>
                    <Text className="font-mono-bold text-[16px] text-lime">{slotsToFill}</Text>
                    <Pressable
                      onPress={() => setSlotsToFill((current) => Math.min(4, current + 1))}
                      hitSlop={6}
                      accessibilityLabel="Add a slot"
                      className="h-7 w-7 items-center justify-center rounded-full bg-surface"
                    >
                      <Plus size={14} color={colors.ink} />
                    </Pressable>
                  </View>
                </View>

                <View className="mt-4 flex-row gap-2">
                  <View className="flex-1 items-center">
                    <View className="h-[68px] w-full items-center justify-center rounded-xl border border-lime/40 bg-canvas">
                      <Avatar username={user?.username ?? "SQ"} size={42} ringClassName="bg-lime" />
                    </View>
                    <Text className="mt-2 font-mono text-[9px] tracking-[1px] text-lime">
                      {config.roleLabels[0].toUpperCase()}
                    </Text>
                  </View>

                  {Array.from({ length: slotsToFill }).map((_, index) => (
                    <View key={`slot-${index}`} className="flex-1 items-center">
                      <View className="h-[68px] w-full items-center justify-center rounded-xl border border-dashed border-hairline bg-canvas">
                        <User size={22} color={colors.faint} />
                      </View>
                      <Text className="mt-2 font-mono text-[9px] tracking-[1px] text-faint">OPEN</Text>
                    </View>
                  ))}
                </View>
              </View>

              <Text className="mt-6 font-mono text-[10px] tracking-[1.4px] text-muted">🏅 REQUIRED RANK TIER</Text>
              <Pressable
                onPress={() => setRankMenuOpen((current) => !current)}
                accessibilityRole="button"
                accessibilityLabel="Choose required rank tier"
                className="mt-2 flex-row items-center justify-between rounded-2xl border border-hairline bg-raised px-4 py-3.5"
              >
                <Text className="font-body text-[14px] text-ink">{requiredRank}</Text>
                <ChevronDown size={18} color={colors.muted} />
              </Pressable>

              {rankMenuOpen ? (
                <View className="mt-2 overflow-hidden rounded-2xl border border-hairline bg-raised">
                  {config.rankTiers.map((choice) => (
                    <Pressable
                      key={choice}
                      onPress={() => {
                        setRequiredRank(choice);
                        setRankMenuOpen(false);
                      }}
                      className={`border-b border-hairline px-4 py-3 ${requiredRank === choice ? "bg-lime/10" : ""}`}
                    >
                      <Text className={`font-body text-[13px] ${requiredRank === choice ? "text-lime" : "text-muted"}`}>
                        {choice}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              <Text className="mt-6 font-mono text-[10px] tracking-[1.4px] text-muted">⏱ AUTO-DISSOLVE COUNTDOWN</Text>
              <View className="mt-2 flex-row gap-2">
                {dissolveChoices.map((minutes) => (
                  <Pressable
                    key={minutes}
                    onPress={() => setAutoDissolveMins(minutes)}
                    className={`flex-1 items-center rounded-full border py-2.5 ${
                      autoDissolveMins === minutes ? "border-lime bg-lime" : "border-hairline bg-raised"
                    }`}
                  >
                    <Text
                      className={`font-body-medium text-[11px] ${
                        autoDissolveMins === minutes ? "text-canvas" : "text-muted"
                      }`}
                    >
                      {formatDissolveLabel(minutes)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View className="mt-6 gap-4">
                <View className="flex-row items-center gap-3">
                  <View className="h-11 w-11 items-center justify-center rounded-full bg-emerald/15">
                    <Text>🎙️</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-body-bold text-[15px] text-ink">Microphone Required</Text>
                    <Text className="mt-1 font-body text-[11px] leading-4 text-muted">
                      Auto-join party in SquadUp Voice Hub
                    </Text>
                  </View>
                  <ToggleSwitch value={micRequired} onChange={setMicRequired} label="Microphone required" />
                </View>

                <View className="flex-row items-center gap-3">
                  <View className="h-11 w-11 items-center justify-center rounded-full bg-lime/15">
                    <Text>🏆</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-body-bold text-[15px] text-ink">Competitive / Ranked Match</Text>
                    <Text className="mt-1 font-body text-[11px] leading-4 text-muted">
                      Strict MMR and tier matching rules
                    </Text>
                  </View>
                  <ToggleSwitch value={isCompetitive} onChange={setIsCompetitive} label="Competitive match" />
                </View>
              </View>

              <View className="mt-7">
                <LimeButton
                  label="Launch Lobby 🚀"
                  onPress={handleLaunch}
                  loading={isLaunching}
                  icon={<Rocket size={18} color={colors.canvas} />}
                />
                <Text className="mt-3 text-center font-body text-[11px] text-faint">
                  Squad notifications will alert nearby campus gamers
                </Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AppFrame>
  );
}
