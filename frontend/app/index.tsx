import { LinearGradient } from "expo-linear-gradient";
import { Redirect, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import type { ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Avatar } from "../components/Avatar";
import { BrandEmblem } from "../components/BrandEmblem";
import { GameBadge } from "../components/GameBadge";
import { LiveDot } from "../components/LiveDot";
import { useAuth } from "../context/AuthContext";
import { colors } from "../theme/tokens";

const containerStyle: ViewStyle = {
  width: "100%",
  maxWidth: 1200,
  alignSelf: "center",
  paddingHorizontal: 24,
};

type FooterRoute = "/(auth)/login" | "/(auth)/signup";

const previewLobbies = [
  {
    realm: "VALORANT",
    tag: "Mic Req",
    title: "Need 2 rusher for Rank Push (Diamond+)",
    players: ["KAI_VALO", "VIPERQUEEN"],
    capacity: 4,
    expiry: "24m",
  },
  {
    realm: "HACKATHON",
    tag: "Prize Pool $5K",
    title: "Web3 Dev + UI Designer for 36h Sprint",
    players: ["NOVABYTE", "SHADOWSTRIKE", "PIXELRONIN"],
    capacity: 4,
    expiry: "48m",
  },
  {
    realm: "FREE FIRE",
    tag: "Discord Voice",
    title: "Squad Ranked BR Grandmaster Grind",
    players: ["VIPERQUEEN", "KAI_VALO", "SHADOWSTRIKE"],
    capacity: 4,
    expiry: "12m",
  },
];

const arenas = [
  { name: "VALORANT", color: colors.valorant },
  { name: "FREE FIRE", color: colors.freefire },
  { name: "BGMI", color: colors.bgmi },
  { name: "APEX LEGENDS", color: colors.ink },
  { name: "HACKATHONS", color: colors.hackathon },
];

const features = [
  {
    icon: "⏳",
    title: "Auto-Dissolve Matchmaking",
    body: "Ephemeral 15m to 2h lobbies that never go stale. Every squad either launches or dissolves itself.",
  },
  {
    icon: "🎙️",
    title: "Real-Time Squad Comms",
    body: "Sub-20ms WebSocket lobby sync, instant #SQ-XXXX invite codes and drop-in squad voice channels.",
  },
  {
    icon: "🛡️",
    title: "Verified Rank & Trust",
    body: "Win rate, K/D, headshot % plus peer-endorsed Non-Toxic and Clutch Player badges on every profile.",
  },
];

const steps = [
  {
    step: "01",
    title: "Create or Filter Lobbies",
    body: "Scan live arenas by game, rank and mic preference, or publish your own squad in under twenty seconds.",
  },
  {
    step: "02",
    title: "Coordinate in Live Voice Comms",
    body: "Drop into the squad voice channel, share your #SQ invite code and lock roles before the queue pops.",
  },
  {
    step: "03",
    title: "Check Trust Score & Launch",
    body: "Review verified rank, K/D and peer endorsements, then launch with a squad that actually shows up.",
  },
];

const platformLinks: { label: string; route: FooterRoute }[] = [
  { label: "Explore Lobbies", route: "/(auth)/login" },
  { label: "Create Squad", route: "/(auth)/login" },
  { label: "Trust Score", route: "/(auth)/signup" },
  { label: "Sign Up", route: "/(auth)/signup" },
];

const arenaLinks: { label: string; route: FooterRoute }[] = [
  { label: "Valorant", route: "/(auth)/signup" },
  { label: "Free Fire", route: "/(auth)/signup" },
  { label: "BGMI", route: "/(auth)/signup" },
  { label: "Hackathons", route: "/(auth)/signup" },
];

const socials = [
  {
    label: "Discord",
    path: "M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.6 12.6 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.011c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.029zM8.02 15.331c-1.182 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.211 0 2.176 1.095 2.157 2.419 0 1.334-.956 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.175 1.095 2.156 2.419 0 1.334-.946 2.419-2.156 2.419z",
  },
  {
    label: "GitHub",
    path: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12z",
  },
  {
    label: "YouTube",
    path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  },
];

function FooterLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={label}>
      <Text className="font-body text-[13px] leading-6 text-muted">{label}</Text>
    </Pressable>
  );
}

export default function LandingScreen() {
  const router = useRouter();
  const { user, isBooting } = useAuth();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;
  const headline = isDesktop
    ? "Find Your Dream Squad\nin Seconds. Conquer\nEvery Leaderboard."
    : "Find Your Dream Squad in Seconds. Conquer Every Leaderboard.";

  if (isBooting) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator color={colors.lime} />
      </View>
    );
  }

  if (user) {
    return <Redirect href={user.onboardingCompleted ? "/(tabs)" : "/(onboarding)/setup"} />;
  }

  return (
    <ScrollView className="flex-1 bg-canvas" contentContainerStyle={{ paddingBottom: 0 }}>
      <LinearGradient
        colors={["rgba(184,248,56,0.12)", "rgba(13,17,16,0)"]}
        style={{ position: "absolute", left: 0, right: 0, top: 0, height: 640 }}
      />

      <View style={containerStyle}>
        <View className="w-full flex-row items-center justify-between py-5">
          <Text className="font-display text-[20px] tracking-tight text-ink">SquadUp</Text>

          <Pressable
            onPress={() => router.push("/(auth)/login")}
            className="rounded-full border border-hairline px-4 py-2.5"
          >
            <Text className="font-body-medium text-[13px] text-ink">Log In</Text>
          </Pressable>
        </View>

        <View className="w-full flex-col gap-10 pt-6 md:flex-row md:items-stretch md:gap-12 md:pt-12">
          <View className="flex-1 justify-center">
            <View className="mb-6 flex-row items-center gap-2 self-start rounded-full border border-hairline bg-surface/80 px-4 py-2">
              <LiveDot />
              <Text className="font-mono text-[10px] tracking-[1px] text-muted">
                1,420 GAMERS ONLINE <Text className="text-faint">•</Text> 84 OPEN LOBBIES
              </Text>
            </View>

            <Text
              className="font-display tracking-tight text-ink"
              style={{ fontSize: isDesktop ? 44 : 34, lineHeight: isDesktop ? 50 : 42 }}
            >
              {headline}
            </Text>

            <Text className="mt-5 max-w-[540px] font-body text-[15px] leading-6 text-muted">
              Instant ephemeral LFG rooms, live voice comms and verified squad trust scores across Valorant, Free Fire,
              BGMI and Hackathons. Post a lobby, fill your slots and launch in under a minute.
            </Text>

            <View className="mt-8 flex-col gap-3 sm:flex-row">
              <Pressable
                onPress={() => router.push("/(auth)/signup")}
                className="flex-row items-center justify-center gap-2 rounded-full bg-lime px-7 py-4"
                style={{ shadowColor: colors.lime, shadowOpacity: 0.45, shadowRadius: 26, shadowOffset: { width: 0, height: 8 } }}
              >
                <Text className="font-display text-[16px] text-canvas">🚀 Launch SquadUp</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push("/(auth)/login")}
                className="flex-row items-center justify-center gap-2 rounded-full border border-hairline bg-surface px-7 py-4"
              >
                <Text className="font-body-bold text-[15px] text-ink">Explore Live Lobbies</Text>
              </Pressable>
            </View>

            <View className="mt-9 flex-row items-center justify-between self-start">
              <View className="pr-5">
                <Text className="font-mono-bold text-[18px] text-ink">98%</Text>
                <Text className="mt-1 font-body text-[11px] text-faint">SQUAD TRUST</Text>
              </View>
              <View className="h-9 w-px" style={{ backgroundColor: colors.hairline }} />
              <View className="px-5">
                <Text className="font-mono-bold text-[18px] text-ink">&lt;20ms</Text>
                <Text className="mt-1 font-body text-[11px] text-faint">VOICE SYNC</Text>
              </View>
              <View className="h-9 w-px" style={{ backgroundColor: colors.hairline }} />
              <View className="pl-5">
                <Text className="font-mono-bold text-[18px] text-ink">5</Text>
                <Text className="mt-1 font-body text-[11px] text-faint">ACTIVE ARENAS</Text>
              </View>
            </View>
          </View>

          <View className="flex-1">
            <View
              className="flex-1 justify-between rounded-[28px] border border-hairline bg-surface p-4"
              style={{ shadowColor: "#000000", shadowOpacity: 0.35, shadowRadius: 30, shadowOffset: { width: 0, height: 12 } }}
            >
              <View className="mb-3 flex-row items-center justify-between px-1">
                <Text className="font-mono text-[10px] tracking-[1.5px] text-faint">LIVE LOBBY FEED</Text>
                <View className="flex-row items-center gap-1.5">
                  <LiveDot size={6} />
                  <Text className="font-body text-[10px] text-emerald">LIVE</Text>
                </View>
              </View>

              {previewLobbies.map((lobby) => {
                const openSlots = lobby.capacity - lobby.players.length;

                return (
                  <View key={lobby.title} className="mb-3 rounded-[18px] border border-hairline bg-raised p-4">
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center gap-2">
                        <GameBadge realm={lobby.realm} small />
                        <Text className="font-body text-[10px] text-muted">{lobby.tag}</Text>
                      </View>
                      <View className="flex-row items-center gap-1">
                        <View className="h-1.5 w-1.5 rounded-full bg-emerald" />
                        <Text className="font-mono text-[9px] text-muted">Expires in {lobby.expiry}</Text>
                      </View>
                    </View>

                    <Text className="mt-3 font-body-bold text-[15px] leading-5 text-ink">{lobby.title}</Text>

                    <View className="mt-3 flex-row items-center justify-between">
                      <View className="flex-row items-center gap-2.5">
                        <View className="flex-row items-center">
                          {lobby.players.map((player, index) => (
                            <View key={player} style={{ marginLeft: index === 0 ? 0 : -9 }}>
                              <Avatar username={player} size={24} ringClassName="bg-raised" />
                            </View>
                          ))}

                          {Array.from({ length: openSlots }).map((_, index) => (
                            <View
                              key={`open-${index}`}
                              style={{
                                width: 24,
                                height: 24,
                                marginLeft: -9,
                                borderRadius: 12,
                                borderWidth: 1,
                                borderStyle: "dashed",
                                borderColor: "rgba(148,163,184,0.45)",
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: colors.raised,
                              }}
                            >
                              <Text style={{ color: colors.faint, fontSize: 12, lineHeight: 14 }}>+</Text>
                            </View>
                          ))}
                        </View>

                        <Text className="font-mono text-[10px] tracking-[1px] text-faint">
                          {lobby.players.length}/{lobby.capacity} JOINED
                        </Text>
                      </View>

                      <View className="rounded-full bg-lime px-4 py-1.5">
                        <Text className="font-body-bold text-[10px] tracking-[0.5px] text-canvas">JOIN SQUAD</Text>
                      </View>
                    </View>
                  </View>
                );
              })}

              <View className="flex-row items-center gap-3 rounded-[18px] border border-lime/40 bg-lime/10 p-4">
                <View className="h-10 w-10 items-center justify-center rounded-full border border-lime/50">
                  <Text className="font-mono-bold text-[11px] text-lime">98</Text>
                </View>
                <View>
                  <Text className="font-body-bold text-[13px] text-ink">98% Squad Trust Score</Text>
                  <Text className="font-body text-[11px] text-muted">Peer-endorsed • Non-Toxic • Clutch Player</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View className="mt-16 flex-col gap-5 rounded-[22px] border border-hairline bg-surface px-6 py-6 md:flex-row md:items-center md:justify-between">
          <View>
            <Text className="font-mono text-[10px] tracking-[1.8px] text-faint">SUPPORTED ARENAS</Text>
            <Text className="mt-1.5 font-body text-[13px] text-muted">Five realms. One squad finder.</Text>
          </View>

          <View className="flex-row flex-wrap items-center gap-2.5">
            {arenas.map((arena) => (
              <View
                key={arena.name}
                className="flex-row items-center gap-2 rounded-full border border-hairline bg-raised px-3.5 py-2"
              >
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: arena.color }} />
                <Text className="font-body-bold text-[10px] tracking-[1.1px] text-ink">{arena.name}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="mt-6 flex-col gap-4 md:flex-row">
          {features.map((feature) => (
            <View key={feature.title} className="flex-1 rounded-[22px] border border-hairline bg-surface p-7">
              <View className="mb-4 h-11 w-11 items-center justify-center rounded-2xl border border-hairline bg-raised">
                <Text style={{ fontSize: 18 }}>{feature.icon}</Text>
              </View>
              <Text className="font-display text-[17px] leading-6 text-ink">{feature.title}</Text>
              <Text className="mt-2 font-body text-[13px] leading-5 text-muted">{feature.body}</Text>
            </View>
          ))}
        </View>

        <View className="mt-16">
          <View className="flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <View>
              <Text className="font-mono text-[10px] tracking-[1.8px] text-faint">HOW SQUADUP WORKS</Text>
              <Text className="mt-3 font-display text-[26px] leading-9 tracking-tight text-ink md:text-[30px] md:leading-[38px]">
                Three steps from solo queue to launch.
              </Text>
            </View>
            <Text className="max-w-[320px] font-body text-[13px] leading-5 text-muted">
              No invites, no Discord scavenging. Every squad is one tap away.
            </Text>
          </View>

          <View
            className="mt-8 flex-col overflow-hidden rounded-[22px] border border-hairline md:flex-row"
            style={{ backgroundColor: colors.hairline, gap: 1 }}
          >
            {steps.map((item) => (
              <View key={item.step} className="flex-1 bg-surface p-7">
                <View className="mb-4 self-start rounded-full border border-lime/40 bg-lime/10 px-3 py-1">
                  <Text className="font-mono-bold text-[11px] tracking-[1px] text-lime">STEP {item.step}</Text>
                </View>
                <Text className="font-display text-[17px] leading-6 text-ink">{item.title}</Text>
                <Text className="mt-2 font-body text-[13px] leading-5 text-muted">{item.body}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="mt-14 items-center rounded-[24px] border border-hairline bg-surface px-6 py-10">
          <BrandEmblem size={34} />
          <Text className="mt-4 text-center font-display text-[24px] leading-8 text-ink">
            Your next squad is already online.
          </Text>
          <Text className="mt-2 text-center font-body text-[13px] text-muted">
            Free forever for campus gamers. No credit card, no stale lobbies.
          </Text>
          <Pressable
            onPress={() => router.push("/(auth)/signup")}
            className="mt-6 rounded-full bg-lime px-8 py-3.5"
            style={{ shadowColor: colors.lime, shadowOpacity: 0.4, shadowRadius: 22, shadowOffset: { width: 0, height: 6 } }}
          >
            <Text className="font-display text-[15px] text-canvas">Create Gamer Identity</Text>
          </Pressable>
        </View>
      </View>

      <View
        className="mt-20 w-full"
        style={{ backgroundColor: "#0A0D0C", borderTopWidth: 1, borderTopColor: colors.hairline }}
      >
        <View style={containerStyle} className="py-12">
          <View className="flex-col gap-10 md:flex-row md:items-start md:justify-between md:gap-8">
            <View className="md:max-w-[320px]">
              <View className="flex-row items-center gap-2">
                <BrandEmblem size={28} />
                <Text className="font-display text-[18px] tracking-tight text-ink">SquadUp</Text>
              </View>
              <Text className="mt-4 font-body text-[13px] leading-5 text-muted">
                Ephemeral LFG lobbies, live voice comms and verified squad trust scores.
              </Text>
              <View className="mt-5 flex-row items-center gap-2 self-start rounded-full border border-hairline bg-surface px-3 py-2">
                <View className="h-1.5 w-1.5 rounded-full bg-emerald" />
                <Text className="font-body text-[11px] text-muted">All Systems Operational</Text>
              </View>
            </View>

            <View className="flex-row gap-14">
              <View>
                <Text className="font-mono text-[10px] tracking-[1.6px] text-faint">PLATFORM</Text>
                <View className="mt-4 gap-1">
                  {platformLinks.map((link) => (
                    <FooterLink key={link.label} label={link.label} onPress={() => router.push(link.route)} />
                  ))}
                </View>
              </View>

              <View>
                <Text className="font-mono text-[10px] tracking-[1.6px] text-faint">ARENAS</Text>
                <View className="mt-4 gap-1">
                  {arenaLinks.map((link) => (
                    <FooterLink key={link.label} label={link.label} onPress={() => router.push(link.route)} />
                  ))}
                </View>
              </View>
            </View>

            <View className="md:items-end">
              <Pressable
                onPress={() => router.push("/(auth)/signup")}
                className="rounded-full bg-lime px-6 py-3"
                style={{ shadowColor: colors.lime, shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 5 } }}
              >
                <Text className="text-center font-body-bold text-[13px] text-canvas">Get Started</Text>
              </Pressable>

              <View className="mt-4 flex-row items-center gap-2">
                {socials.map((social) => (
                  <View
                    key={social.label}
                    accessible
                    accessibilityRole="button"
                    accessibilityLabel={social.label}
                    className="h-9 w-9 items-center justify-center rounded-full border border-hairline bg-raised"
                  >
                    <Svg width={15} height={15} viewBox="0 0 24 24">
                      <Path d={social.path} fill={colors.muted} />
                    </Svg>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View className="mt-10 h-px w-full" style={{ backgroundColor: colors.raised }} />

          <View className="mt-5 flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <Text className="font-body text-[11px] text-faint">© 2026 SquadUp. All rights reserved.</Text>
            <Text className="font-body text-[11px] text-faint">Privacy • Terms</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
