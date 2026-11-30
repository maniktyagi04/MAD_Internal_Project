import { Redirect, useRouter } from "expo-router";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { BrandEmblem } from "../../components/BrandEmblem";
import { LimeButton } from "../../components/LimeButton";
import { ToggleSwitch } from "../../components/ToggleSwitch";
import { useAuth } from "../../context/AuthContext";
import { ApiError } from "../../services/api";
import { getSignupDraft, setSignupDraft } from "../../services/signupDraft";
import { colors, rankTierOptions, realmOptions, roleOptions } from "../../theme/tokens";

const TOTAL_STEPS = 3;

export default function OnboardingSetupScreen() {
  const router = useRouter();
  const { user, isBooting, completeOnboarding, signUp } = useAuth();
  const draft = getSignupDraft();

  const [step, setStep] = useState(1);
  const [realms, setRealms] = useState<string[]>([]);
  const [gamerTag, setGamerTag] = useState("");
  const [rankTier, setRankTier] = useState<string | null>(null);
  const [primaryRole, setPrimaryRole] = useState<string | null>(null);
  const [micAvailable, setMicAvailable] = useState(true);
  const [competitive, setCompetitive] = useState(true);
  const [discordHandle, setDiscordHandle] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (isBooting) {
    return <View className="flex-1 bg-canvas" />;
  }

  if (!user && !draft) {
    return <Redirect href="/(auth)/login" />;
  }

  const toggleRealm = (realm: string) => {
    setRealms((current) => (current.includes(realm) ? current.filter((item) => item !== realm) : [...current, realm]));
  };

  const goForward = () => {
    setErrorMessage(null);
    if (step === 1 && realms.length === 0) {
      setErrorMessage("Pick at least one realm to continue.");
      return;
    }
    setStep((current) => Math.min(current + 1, TOTAL_STEPS));
  };

  const goBack = () => {
    setErrorMessage(null);
    setStep((current) => Math.max(current - 1, 1));
  };

  const handleFinish = async () => {
    setErrorMessage(null);

    if (realms.length === 0) {
      setErrorMessage("Pick at least one realm to continue.");
      return;
    }

    const onboarding = {
      preferredRealms: realms,
      gamerTag: gamerTag.trim() || undefined,
      rankTier: rankTier ?? undefined,
      primaryRole: primaryRole ?? undefined,
      micAvailable,
      discordHandle: discordHandle.trim() || undefined,
    };

    setIsSaving(true);
    try {
      if (draft && !user) {
        await signUp({
          username: draft.username,
          email: draft.email,
          password: draft.password,
          universityOrg: draft.universityOrg,
          onboarding,
        });
        setSignupDraft(null);
      } else {
        await completeOnboarding(onboarding);
      }
      router.replace("/(tabs)");
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Could not save your setup. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-canvas">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="mx-auto w-full max-w-[440px] px-5 pt-6">
          <View className="flex-row items-center gap-2">
            <BrandEmblem size={28} />
            <Text className="font-display text-[19px] text-ink">SquadUp</Text>
          </View>

          <View className="mt-6 flex-row items-center justify-between">
            <Text className="font-mono text-[10px] tracking-[1.6px] text-lime">STEP {step} OF {TOTAL_STEPS}</Text>
            <Text className="font-mono text-[10px] text-faint">{user?.username ?? draft?.username}</Text>
          </View>

          <View className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-raised">
            <View
              className="h-full rounded-full bg-lime"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%`, shadowColor: colors.lime, shadowOpacity: 0.6, shadowRadius: 8 }}
            />
          </View>

          {errorMessage ? (
            <View className="mt-4 rounded-2xl border border-valorant/40 bg-valorant/10 px-4 py-3">
              <Text className="font-body-medium text-[12px] text-valorant">{errorMessage}</Text>
            </View>
          ) : null}

          {step === 1 ? (
            <View className="mt-7">
              <Text className="font-display text-[24px] leading-8 text-ink">Select Your Realms</Text>
              <Text className="mt-2 font-body text-[13px] text-muted">
                Pick every arena you squad up in. We surface lobbies that match your realms first.
              </Text>

              <View className="mt-5 gap-3">
                {realmOptions.map((realm) => {
                  const isActive = realms.includes(realm);
                  return (
                    <Pressable
                      key={realm}
                      onPress={() => toggleRealm(realm)}
                      className={`flex-row items-center justify-between rounded-[18px] border px-4 py-4 ${
                        isActive ? "border-lime bg-lime/10" : "border-hairline bg-surface"
                      }`}
                    >
                      <Text className={`font-body-bold text-[15px] ${isActive ? "text-lime" : "text-ink"}`}>{realm}</Text>
                      <View
                        className={`h-6 w-6 items-center justify-center rounded-full border ${
                          isActive ? "border-lime bg-lime" : "border-hairline bg-raised"
                        }`}
                      >
                        {isActive ? <Check size={14} color={colors.canvas} strokeWidth={3} /> : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {step === 2 ? (
            <View className="mt-7">
              <Text className="font-display text-[24px] leading-8 text-ink">Competitive Rank & Primary Role</Text>
              <Text className="mt-2 font-body text-[13px] text-muted">
                Your rank tag and role power the squad matching and trust score.
              </Text>

              <View className="mt-5">
                <Text className="mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">GAMER TAG</Text>
                <TextInput
                  value={gamerTag}
                  onChangeText={setGamerTag}
                  placeholder="#NA1"
                  placeholderTextColor={colors.faint}
                  autoCapitalize="characters"
                  className="rounded-2xl border border-hairline bg-raised px-4 py-3.5 font-body text-[15px] text-ink"
                />
              </View>

              <Text className="mt-6 mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">CURRENT RANK TIER</Text>
              <View className="flex-row flex-wrap gap-2">
                {rankTierOptions.map((tier) => (
                  <Pressable
                    key={tier}
                    onPress={() => setRankTier(tier)}
                    className={`rounded-full border px-4 py-2.5 ${
                      rankTier === tier ? "border-lime bg-lime" : "border-hairline bg-raised"
                    }`}
                  >
                    <Text className={`font-body-medium text-[12px] ${rankTier === tier ? "text-canvas" : "text-muted"}`}>
                      {tier}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text className="mt-6 mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">PRIMARY ROLE</Text>
              <View className="flex-row flex-wrap gap-2">
                {roleOptions.map((role) => (
                  <Pressable
                    key={role}
                    onPress={() => setPrimaryRole(role)}
                    className={`rounded-full border px-4 py-2.5 ${
                      primaryRole === role ? "border-lime bg-lime" : "border-hairline bg-raised"
                    }`}
                  >
                    <Text className={`font-body-medium text-[12px] ${primaryRole === role ? "text-canvas" : "text-muted"}`}>
                      {role}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {step === 3 ? (
            <View className="mt-7">
              <Text className="font-display text-[24px] leading-8 text-ink">Voice & Playstyle Setup</Text>
              <Text className="mt-2 font-body text-[13px] text-muted">
                Squad voice is the difference between a good lobby and a win streak.
              </Text>

              <View className="mt-5 gap-3">
                <View className="flex-row items-center justify-between gap-4 rounded-[18px] border border-hairline bg-surface px-4 py-4">
                  <View className="flex-1">
                    <Text className="font-body-bold text-[15px] text-ink">Microphone Available</Text>
                    <Text className="mt-1 font-body text-[12px] leading-4 text-muted">
                      Auto-join party in SquadUp Voice Hub
                    </Text>
                  </View>
                  <ToggleSwitch value={micAvailable} onChange={setMicAvailable} label="Microphone available" />
                </View>

                <View className="flex-row items-center justify-between gap-4 rounded-[18px] border border-hairline bg-surface px-4 py-4">
                  <View className="flex-1">
                    <Text className="font-body-bold text-[15px] text-ink">Competitive / Ranked Preference</Text>
                    <Text className="mt-1 font-body text-[12px] leading-4 text-muted">
                      Strict MMR and tier matching rules
                    </Text>
                  </View>
                  <ToggleSwitch value={competitive} onChange={setCompetitive} label="Competitive preference" />
                </View>
              </View>

              <View className="mt-5">
                <Text className="mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">DISCORD HANDLE</Text>
                <TextInput
                  value={discordHandle}
                  onChangeText={setDiscordHandle}
                  placeholder="kai_choy#4412"
                  placeholderTextColor={colors.faint}
                  autoCapitalize="none"
                  className="rounded-2xl border border-hairline bg-raised px-4 py-3.5 font-body text-[15px] text-ink"
                />
              </View>

              <View className="mt-5 rounded-[18px] border border-hairline bg-surface px-4 py-4">
                <Text className="font-mono text-[10px] tracking-[1.4px] text-faint">SQUAD SNAPSHOT</Text>
                <Text className="mt-2 font-body text-[13px] leading-5 text-muted">
                  {realms.length > 0 ? realms.join(" • ") : "No realms selected"}
                </Text>
                <Text className="mt-1 font-body text-[13px] leading-5 text-muted">
                  {rankTier ?? "Unranked"} • {primaryRole ?? "Flex"} • {micAvailable ? "Mic on" : "Mic off"}
                </Text>
              </View>
            </View>
          ) : null}

          <View className="mt-8 flex-row items-center gap-3">
            {step > 1 ? (
              <Pressable
                onPress={goBack}
                className="h-[52px] flex-1 items-center justify-center rounded-full border border-hairline bg-surface"
              >
                <Text className="font-body-bold text-[14px] text-ink">Back</Text>
              </Pressable>
            ) : null}

            <View className="flex-[2]">
              {step < TOTAL_STEPS ? (
                <LimeButton label="Continue" onPress={goForward} />
              ) : (
                <LimeButton
                  label="🚀 Complete Setup & Enter Lobbies"
                  onPress={handleFinish}
                  loading={isSaving}
                />
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
