import { Link, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { BrandEmblem } from "../../components/BrandEmblem";
import { LimeButton } from "../../components/LimeButton";
import { useAuth } from "../../context/AuthContext";
import { ApiError } from "../../services/api";
import { setSignupDraft } from "../../services/signupDraft";
import { colors } from "../../theme/tokens";

export default function SignupScreen() {
  const router = useRouter();
  const { signInWithDemo } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [campusOrg, setCampusOrg] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const routeAfterAuth = (onboardingCompleted: boolean) => {
    router.replace(onboardingCompleted ? "/(tabs)" : "/(onboarding)/setup");
  };

  const handleContinue = () => {
    setErrorMessage(null);

    if (username.trim().length < 3) {
      setErrorMessage("Pick a gamer handle with at least 3 characters.");
      return;
    }
    if (!email.includes("@")) {
      setErrorMessage("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Passwords need at least 8 characters.");
      return;
    }

    setSignupDraft({
      username: username.trim(),
      email: email.trim(),
      password,
      universityOrg: campusOrg.trim() || undefined,
    });
    router.push("/(onboarding)/setup");
  };

  const handleDemoLogin = async () => {
    setErrorMessage(null);
    setIsDemoLoading(true);
    try {
      const demoUser = await signInWithDemo();
      routeAfterAuth(demoUser.onboardingCompleted);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Demo login failed. Try again.");
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-canvas">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: 20, paddingBottom: 32 }}>
        <View className="mx-auto w-full max-w-[440px] px-5">
          <Pressable
            onPress={() => router.replace("/")}
            accessibilityRole="button"
            accessibilityLabel="Back to landing page"
            className="flex-row items-center gap-1.5 self-start rounded-full border border-hairline bg-surface px-3 py-2"
          >
            <ChevronLeft size={15} color={colors.muted} />
            <Text className="font-body-medium text-[12px] text-muted">Back</Text>
          </Pressable>
        </View>

        <View className="flex-1 justify-center py-8">
          <View className="mx-auto w-full max-w-[440px] px-5">
            <View className="mb-8 items-center">
              <BrandEmblem size={44} />
              <Text className="mt-4 font-display text-[26px] text-ink">Create Gamer Identity</Text>
              <Text className="mt-2 text-center font-body text-[13px] text-muted">
                One profile. Every arena. Verified rank and trust score included.
              </Text>
            </View>

            {errorMessage ? (
              <View className="mb-4 rounded-2xl border border-valorant/40 bg-valorant/10 px-4 py-3">
                <Text className="font-body-medium text-[12px] text-valorant">{errorMessage}</Text>
              </View>
            ) : null}

            <View className="gap-4 rounded-[24px] border border-hairline bg-surface p-5">
              <View>
                <Text className="mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">GAMER HANDLE / USERNAME</Text>
                <TextInput
                  value={username}
                  onChangeText={setUsername}
                  placeholder="KAI_VALO"
                  placeholderTextColor={colors.faint}
                  autoCapitalize="characters"
                  autoComplete="username"
                  className="rounded-2xl border border-hairline bg-raised px-4 py-3.5 font-body text-[15px] text-ink"
                />
              </View>

              <View>
                <Text className="mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">EMAIL ADDRESS</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@squadup.gg"
                  placeholderTextColor={colors.faint}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  className="rounded-2xl border border-hairline bg-raised px-4 py-3.5 font-body text-[15px] text-ink"
                />
              </View>

              <View>
                <Text className="mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">PASSWORD</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Minimum 8 characters"
                  placeholderTextColor={colors.faint}
                  secureTextEntry
                  className="rounded-2xl border border-hairline bg-raised px-4 py-3.5 font-body text-[15px] text-ink"
                />
              </View>

              <View>
                <Text className="mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">CAMPUS / ESPORTS ORG (OPTIONAL)</Text>
                <TextInput
                  value={campusOrg}
                  onChangeText={setCampusOrg}
                  placeholder="UC Berkeley Esports"
                  placeholderTextColor={colors.faint}
                  className="rounded-2xl border border-hairline bg-raised px-4 py-3.5 font-body text-[15px] text-ink"
                />
              </View>

              <LimeButton label="Continue to Setup" onPress={handleContinue} disabled={isDemoLoading} />

              <Text className="text-center font-body text-[11px] leading-4 text-faint">
                Next: 3 quick questions about your realms and rank. Your account is created after them.
              </Text>

              <Pressable
                onPress={handleDemoLogin}
                disabled={isDemoLoading}
                className="h-[46px] flex-row items-center justify-center gap-2 rounded-full border border-hairline bg-raised"
              >
                {isDemoLoading ? (
                  <ActivityIndicator color={colors.lime} />
                ) : (
                  <Text className="font-body-medium text-[13px] text-lime">Quick Demo Login (KAI_VALO)</Text>
                )}
              </Pressable>
            </View>

            <View className="mt-6 flex-row items-center justify-center gap-1">
              <Text className="font-body text-[13px] text-muted">Already have a squad?</Text>
              <Link href="/(auth)/login" className="font-body-bold text-[13px] text-lime">
                Log In
              </Link>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
