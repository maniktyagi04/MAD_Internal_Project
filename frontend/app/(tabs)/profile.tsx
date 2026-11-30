import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { LogOut, Pencil, ShieldCheck } from "lucide-react-native";
import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { Avatar } from "../../components/Avatar";
import { BrandEmblem } from "../../components/BrandEmblem";
import { LimeButton } from "../../components/LimeButton";
import { useAuth } from "../../context/AuthContext";
import { colors, endorsementIcons, realmStyles } from "../../theme/tokens";
import { formatPercent } from "../../utils/format";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      router.replace("/(auth)/login");
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!user) {
    return <View className="flex-1 bg-canvas" />;
  }

  return (
    <View className="flex-1 bg-canvas">
      <View className="flex-row items-center justify-between border-b border-hairline px-4 py-3">
        <View className="flex-row items-center gap-2">
          <BrandEmblem size={26} />
          <Text className="font-display text-[16px] text-ink">SquadUp</Text>
          <View className="h-4 w-px bg-hairline" />
          <Text className="font-mono text-[10px] tracking-[1.6px] text-faint">PROFILE</Text>
        </View>
        <Pressable onPress={() => router.push("/(onboarding)/setup")} hitSlop={8} accessibilityLabel="Edit setup">
          <Pencil size={17} color={colors.muted} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View className="mx-4 mt-4 overflow-hidden rounded-[22px] border border-hairline bg-surface">
          <View style={{ height: 120 }}>
            <Image
              source={require("../../assets/images/banner-arena.jpg")}
              style={{ width: "100%", height: "100%", opacity: 0.85 }}
              resizeMode="cover"
            />
            <LinearGradient
              colors={["rgba(13,17,16,0)", "rgba(13,17,16,0.9)", "#181F1C"]}
              style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 0 }}
            />
          </View>

          <View className="px-4 pb-4" style={{ marginTop: -40 }}>
            <View className="flex-row items-end justify-between">
              <Avatar username={user.username} size={78} isOnline showStatus ringClassName="bg-surface" />
              <View className="mb-2 rounded-full bg-emerald/15 px-2.5 py-1">
                <Text className="font-mono text-[9px] text-emerald">{user.isOnline ? "ONLINE" : "OFFLINE"}</Text>
              </View>
            </View>

            <View className="mt-3 flex-row items-center gap-2">
              <Text className="font-display text-[24px] text-ink">{user.username}</Text>
              {user.gamerTag ? <Text className="font-mono text-[11px] text-muted">{user.gamerTag}</Text> : null}
            </View>
            <Text className="mt-1 font-body text-[12px] text-muted">{user.bioSubtitle ?? "SquadUp player"}</Text>

            <View className="mt-3 flex-row flex-wrap gap-2">
              {(user.preferredRealms.length > 0 ? user.preferredRealms : ["NO REALMS"]).map((realm) => (
                <View
                  key={realm}
                  className={`rounded-full px-2.5 py-1 ${realmStyles[realm]?.badgeClass ?? "bg-raised"}`}
                >
                  <Text
                    className={`font-mono text-[8px] tracking-[0.8px] ${realmStyles[realm]?.textClass ?? "text-muted"}`}
                  >
                    {realm}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View className="mx-4 mt-4 flex-row gap-2">
          <View className="flex-1 items-center rounded-[18px] border border-hairline bg-surface px-2 py-3">
            <Text className="font-mono text-[8px] tracking-[0.8px] text-faint">WIN RATE</Text>
            <Text className="mt-1 font-mono-bold text-[16px] text-ink">{formatPercent(user.winRate)}</Text>
          </View>
          <View className="flex-1 items-center rounded-[18px] border border-hairline bg-surface px-2 py-3">
            <Text className="font-mono text-[8px] tracking-[0.8px] text-faint">K/D RATIO</Text>
            <Text className="mt-1 font-mono-bold text-[16px] text-ink">{user.kdRatio.toFixed(2)}</Text>
          </View>
          <View className="flex-1 items-center rounded-[18px] border border-hairline bg-surface px-2 py-3">
            <Text className="font-mono text-[8px] tracking-[0.8px] text-faint">PING</Text>
            <Text className="mt-1 font-mono-bold text-[16px] text-lime">{user.pingMs}ms</Text>
          </View>
        </View>

        <View className="mx-4 mt-4 rounded-[22px] border border-hairline bg-surface p-4">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="font-mono text-[8px] tracking-[0.8px] text-faint">CURRENT RANK</Text>
              <Text className="mt-1 font-display text-[18px] text-ink">{user.rankTier ?? "Unranked"}</Text>
              <Text className="mt-1 font-body text-[11px] text-muted">{user.primaryRole ?? "Flex"} • {user.rankRr} RR</Text>
            </View>
            <View className="items-end">
              <Text className="font-mono text-[8px] tracking-[0.8px] text-faint">PEAK</Text>
              <Text className="font-body-bold text-[12px] text-hackathon">{user.peakRank ?? "Unranked"}</Text>
            </View>
          </View>

          <View className="mt-3 h-2 w-full overflow-hidden rounded-full bg-raised">
            <View className="h-full rounded-full bg-lime" style={{ width: `${Math.min(user.rankRr, 100)}%` }} />
          </View>
        </View>

        <View className="mx-4 mt-4 rounded-[22px] border border-hairline bg-surface p-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <ShieldCheck size={16} color={colors.emerald} />
              <Text className="font-body-bold text-[15px] text-ink">Squad Trust Score</Text>
            </View>
            <View className="rounded-full bg-emerald/15 px-2.5 py-1">
              <Text className="font-mono text-[10px] text-emerald">{user.trustScore}% (HIGH)</Text>
            </View>
          </View>

          <View className="mt-3 flex-row flex-wrap gap-2">
            {user.endorsements.length === 0 ? (
              <Text className="font-body text-[11px] text-faint">Play a few matches to earn endorsements.</Text>
            ) : (
              user.endorsements.map((endorsement) => (
                <View key={endorsement} className="flex-row items-center gap-1.5 rounded-full bg-raised px-3 py-1.5">
                  <Text className="text-[10px]">{endorsementIcons[endorsement] ?? "✨"}</Text>
                  <Text className="font-body text-[11px] text-muted">{endorsement}</Text>
                </View>
              ))
            )}
          </View>
        </View>

        <View className="mx-4 mt-4 rounded-[22px] border border-hairline bg-surface p-4">
          <Text className="font-mono text-[8px] tracking-[0.8px] text-faint">SQUAD DETAILS</Text>
          <View className="mt-2 gap-1.5">
            <Text className="font-body text-[12px] text-muted">🎓 {user.universityOrg ?? "No campus linked"}</Text>
            <Text className="font-body text-[12px] text-muted">🎧 {user.discordHandle ?? "No discord linked"}</Text>
            <Text className="font-body text-[12px] text-muted">
              🎙️ {user.micAvailable ? "Microphone ready" : "Mic off"}
            </Text>
          </View>
        </View>

        <View className="mx-4 mt-6">
          <LimeButton
            label="Log Out"
            variant="dark"
            onPress={handleSignOut}
            loading={isSigningOut}
            icon={<LogOut size={16} color={colors.ink} />}
          />
        </View>
      </ScrollView>
    </View>
  );
}
