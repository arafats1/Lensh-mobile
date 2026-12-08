import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";
import { api } from "@/lib/api";
import type { LenshUser } from "@/lib/types";

const TOKEN_KEY = "lensh_token";

async function readToken() {
  if (Platform.OS === "web") return AsyncStorage.getItem(TOKEN_KEY);
  return SecureStore.getItemAsync(TOKEN_KEY);
}

async function writeToken(token: string | null) {
  if (Platform.OS === "web") {
    if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
    else await AsyncStorage.removeItem(TOKEN_KEY);
    return;
  }
  if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
}

type AuthState = {
  user: LenshUser | null;
  token: string | null;
  ready: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (payload: Record<string, string>) => Promise<void>;
  logout: () => void;
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<LenshUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    readToken()
      .then(async (saved) => {
        if (!saved) return;
        setToken(saved);
        const me = await api<LenshUser>("/users/me", { token: saved });
        setUser(me);
      })
      .catch(async () => {
        await writeToken(null);
        setToken(null);
        setUser(null);
      })
      .finally(() => setReady(true));
  }, []);

  const value = useMemo<AuthState>(() => ({
    user,
    token,
    ready,
    async login(identifier, password) {
      const result = await api<{ jwt: string }>("/auth/local", {
        method: "POST",
        body: { identifier, password },
      });
      await writeToken(result.jwt);
      const me = await api<LenshUser>("/users/me", { token: result.jwt });
      setToken(result.jwt);
      setUser(me);
    },
    async register(payload) {
      const result = await api<{ jwt: string }>("/auth/local/register", {
        method: "POST",
        body: payload,
      });
      await writeToken(result.jwt);
      const me = await api<LenshUser>("/users/me", { token: result.jwt });
      setToken(result.jwt);
      setUser(me);
    },
    logout() {
      writeToken(null).catch(() => undefined);
      setToken(null);
      setUser(null);
    },
    async deleteAccount() {
      await api("/account", { method: "DELETE", token });
      await writeToken(null);
      setToken(null);
      setUser(null);
    },
  }), [ready, token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("Auth is unavailable");
  return value;
}
