import { Link, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { BrandEmblem } from "../../components/BrandEmblem";
import { LimeButton } from "../../components/LimeButton";
import { useAuth } from "../../context/AuthContext";
import { ApiError } from "../../services/api";
import { colors } from "../../theme/tokens";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, signInWithDemo } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const routeAfterAuth = (onboardingCompleted: boolean) => {
    router.replace(onboardingCompleted ? "/(tabs)" : "/(onboarding)/setup");
  };

  const handleLogin = async () => {
    setErrorMessage(null);

    if (!email.includes("@") || password.length === 0) {
      setErrorMessage("Enter your email and password to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      const signedInUser = await signIn({ email: email.trim(), password });
      routeAfterAuth(signedInUser.onboardingCompleted);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Login failed. Try again.");
    } finally {
      setIsSubmitting(false);
    }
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
              <Text className="mt-4 font-display text-[26px] text-ink">Welcome Back, Gamer</Text>
              <Text className="mt-2 text-center font-body text-[13px] text-muted">
                Your lobbies, squad comms and trust score are waiting.
              </Text>
            </View>

            {errorMessage ? (
              <View className="mb-4 rounded-2xl border border-valorant/40 bg-valorant/10 px-4 py-3">
                <Text className="font-body-medium text-[12px] text-valorant">{errorMessage}</Text>
              </View>
            ) : null}

            <View className="gap-4 rounded-[24px] border border-hairline bg-surface p-5">
              <View>
                <Text className="mb-2 font-mono text-[10px] tracking-[1.4px] text-faint">EMAIL ADDRESS</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="kai@squadup.gg"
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
                  placeholder="••••••••"
                  placeholderTextColor={colors.faint}
                  secureTextEntry
                  onSubmitEditing={handleLogin}
                  className="rounded-2xl border border-hairline bg-raised px-4 py-3.5 font-body text-[15px] text-ink"
                />
              </View>

              <LimeButton label="Sign In to SquadUp" onPress={handleLogin} loading={isSubmitting} disabled={isDemoLoading} />

              <Pressable
                onPress={handleDemoLogin}
                disabled={isDemoLoading || isSubmitting}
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
              <Text className="font-body text-[13px] text-muted">New to SquadUp?</Text>
              <Link href="/(auth)/signup" className="font-body-bold text-[13px] text-lime">
                Create an account
              </Link>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
