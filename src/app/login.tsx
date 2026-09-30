import { Link, router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { PasswordField } from "@/components/PasswordField";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";

export default function LoginScreen() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit() {
    setPending(true);
    setError("");
    try {
      await login(identifier.trim(), password);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in");
    } finally {
      setPending(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.navigate("/")}><Text style={styles.home}>Back home</Text></Pressable>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.copy}>Use the email and password from your Lensh account.</Text>
        <TextInput value={identifier} onChangeText={setIdentifier} autoCapitalize="none" keyboardType="email-address" placeholder="Email" placeholderTextColor="#a1a1aa" style={styles.input} />
        <PasswordField value={password} onChangeText={setPassword} placeholder="Password" />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable disabled={pending} style={styles.button} onPress={onSubmit}>
          <Text style={styles.buttonLabel}>{pending ? "Logging in…" : "Log in"}</Text>
        </Pressable>
        <Link href="/forgot-password" style={styles.link}>Forgot password</Link>
        <Link href="/register" style={styles.link}>Create an account</Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, justifyContent: "center", padding: 22, gap: 12 },
  home: { fontFamily: font.bold, color: colors.orange },
  title: { fontFamily: font.bold, fontSize: 30, color: colors.ink },
  copy: { fontFamily: font.regular, color: colors.muted, lineHeight: 22, marginBottom: 6 },
  input: { height: 50, borderRadius: 14, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, paddingHorizontal: 14, fontFamily: font.regular, fontSize: 16, color: colors.ink },
  error: { color: colors.danger, fontFamily: font.medium },
  button: { height: 52, borderRadius: 26, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center", marginTop: 4 },
  buttonLabel: { color: colors.white, fontFamily: font.bold, fontSize: 16 },
  link: { textAlign: "center", color: colors.orange, fontFamily: font.bold },
});
