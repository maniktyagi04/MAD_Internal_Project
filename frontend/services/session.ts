import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const SESSION_TOKEN_KEY = "squadup.session.token";

function webStorage() {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage;
}

export async function readSessionToken(): Promise<string | null> {
  try {
    if (Platform.OS === "web") {
      return webStorage()?.getItem(SESSION_TOKEN_KEY) ?? null;
    }
    return await SecureStore.getItemAsync(SESSION_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function persistSessionToken(token: string): Promise<void> {
  try {
    if (Platform.OS === "web") {
      webStorage()?.setItem(SESSION_TOKEN_KEY, token);
      return;
    }
    await SecureStore.setItemAsync(SESSION_TOKEN_KEY, token);
  } catch {
    return;
  }
}

export async function clearSessionToken(): Promise<void> {
  try {
    if (Platform.OS === "web") {
      webStorage()?.removeItem(SESSION_TOKEN_KEY);
      return;
    }
    await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
  } catch {
    return;
  }
}
