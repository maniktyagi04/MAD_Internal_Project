import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, demoCredentials, setAuthToken } from "../services/api";
import { clearSessionToken, persistSessionToken, readSessionToken } from "../services/session";
import { connectLobbySocket, disconnectLobbySocket } from "../services/socket";
import type { AuthSession, OnboardingInput, SquadUser } from "../services/types";

type SignUpInput = {
  username: string;
  email: string;
  password: string;
  universityOrg?: string;
  onboarding?: OnboardingInput;
};

type AuthContextValue = {
  user: SquadUser | null;
  token: string | null;
  isBooting: boolean;
  signUp: (input: SignUpInput) => Promise<SquadUser>;
  signIn: (input: { email: string; password: string }) => Promise<SquadUser>;
  signInWithDemo: () => Promise<SquadUser>;
  completeOnboarding: (input: OnboardingInput) => Promise<SquadUser>;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SquadUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isBooting, setIsBooting] = useState(true);

  const activateSession = useCallback(async (session: AuthSession) => {
    setAuthToken(session.token);
    await persistSessionToken(session.token);
    connectLobbySocket(session.token);
    setToken(session.token);
    setUser(session.user);
    return session.user;
  }, []);

  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      const storedToken = await readSessionToken();
      if (!storedToken) {
        setIsBooting(false);
        return;
      }

      setAuthToken(storedToken);
      connectLobbySocket(storedToken);

      try {
        const { user: currentUser } = await api.me(storedToken);
        if (!cancelled) {
          setToken(storedToken);
          setUser(currentUser);
        }
      } catch {
        setAuthToken(null);
        disconnectLobbySocket();
        await clearSessionToken();
      } finally {
        if (!cancelled) {
          setIsBooting(false);
        }
      }
    };

    void restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const signUp = useCallback(
    async (input: SignUpInput) => {
      const session = await api.signup(input);
      return activateSession(session);
    },
    [activateSession],
  );

  const signIn = useCallback(
    async (input: { email: string; password: string }) => {
      const session = await api.login(input);
      return activateSession(session);
    },
    [activateSession],
  );

  const signInWithDemo = useCallback(async () => {
    const session = await api.login(demoCredentials);
    return activateSession(session);
  }, [activateSession]);

  const completeOnboarding = useCallback(async (input: OnboardingInput) => {
    const { user: updatedUser } = await api.updateOnboarding(input);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const refreshUser = useCallback(async () => {
    const { user: currentUser } = await api.me();
    setUser(currentUser);
  }, []);

  const signOut = useCallback(async () => {
    setAuthToken(null);
    disconnectLobbySocket();
    await clearSessionToken();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, isBooting, signUp, signIn, signInWithDemo, completeOnboarding, refreshUser, signOut }),
    [user, token, isBooting, signUp, signIn, signInWithDemo, completeOnboarding, refreshUser, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
