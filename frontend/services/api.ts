import Constants from "expo-constants";
import { Platform } from "react-native";
import type {
  AuthSession,
  CreateLobbyInput,
  Lobby,
  LobbyFeed,
  LobbyRoom,
  OnboardingInput,
  PlayerProfile,
  SquadUser,
} from "./types";

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

function resolveApiBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(":")[0];
  if (host && Platform.OS !== "web") {
    return `http://${host}:5000`;
  }

  return "http://127.0.0.1:5000";
}

export const API_BASE_URL = resolveApiBaseUrl();

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = options.token ?? authToken;
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the SquadUp API. Is the backend running?", 0, "NETWORK_ERROR");
  }

  const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;

  if (!response.ok) {
    const message = typeof payload?.message === "string" ? payload.message : "Something went wrong. Try again.";
    const code = typeof payload?.error === "string" ? payload.error : "REQUEST_FAILED";
    throw new ApiError(message, response.status, code);
  }

  return payload as T;
}

export const api = {
  signup: (input: {
    username: string;
    email: string;
    password: string;
    universityOrg?: string;
    onboarding?: OnboardingInput;
  }) => request<AuthSession>("/api/auth/signup", { method: "POST", body: input, token: null }),

  login: (input: { email: string; password: string }) =>
    request<AuthSession>("/api/auth/login", { method: "POST", body: input, token: null }),

  me: (token?: string) => request<{ user: SquadUser }>("/api/auth/me", { token }),

  updateOnboarding: (input: OnboardingInput) =>
    request<{ user: SquadUser }>("/api/users/onboarding", { method: "PATCH", body: input }),

  player: (userId: string) => request<PlayerProfile>(`/api/users/${userId}`),

  lobbies: (query: { category?: string; search?: string; mic?: boolean; ranked?: boolean } = {}) => {
    const params = new URLSearchParams();
    if (query.category && query.category !== "ALL") params.set("category", query.category);
    if (query.search) params.set("search", query.search);
    if (query.mic) params.set("mic", "true");
    if (query.ranked) params.set("ranked", "true");
    const suffix = params.toString();
    return request<LobbyFeed>(`/api/lobbies${suffix ? `?${suffix}` : ""}`);
  },

  lobby: (lobbyId: string) => request<{ lobby: LobbyRoom }>(`/api/lobbies/${lobbyId}`),

  createLobby: (input: CreateLobbyInput) =>
    request<{ lobby: LobbyRoom }>("/api/lobbies", { method: "POST", body: input }),

  joinLobby: (lobbyId: string) => request<{ lobby: LobbyRoom }>(`/api/lobbies/${lobbyId}/join`, { method: "POST" }),

  setReady: (lobbyId: string, isReady: boolean) =>
    request<{ lobby: LobbyRoom }>(`/api/lobbies/${lobbyId}/ready`, { method: "PATCH", body: { isReady } }),
};

export const demoCredentials = {
  email: "kai@squadup.gg",
  password: "SquadUp123!",
};
