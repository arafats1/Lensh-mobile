import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { api } from "@/lib/api";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit() {
    setPending(true);
    setError("");
    try {
      await api("/auth/forgot-password", { method: "POST", body: { email: email.trim() } });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reset email");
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
        <Text style={styles.title}>Forgot password</Text>
        {sent ? (
          <Text style={styles.copy}>If that email is registered, a reset link is on its way. Open it to choose a new password.</Text>
        ) : (
          <>
            <Text style={styles.copy}>Enter your account email and we will send a link to choose a new password.</Text>
            <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email" placeholderTextColor="#a1a1aa" style={styles.input} />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable disabled={pending || !email.trim()} style={styles.button} onPress={onSubmit}>
              <Text style={styles.buttonLabel}>{pending ? "Sending…" : "Send reset email"}</Text>
            </Pressable>
          </>
        )}
        <Pressable onPress={() => router.back()}><Text style={styles.link}>Back to log in</Text></Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, justifyContent: "center", padding: 22, gap: 12 },
  home: { fontFamily: font.bold, color: colors.orange },
  title: { fontFamily: font.bold, fontSize: 30, color: colors.ink },
  copy: { fontFamily: font.regular, color: colors.muted, lineHeight: 22 },
  input: { height: 50, borderRadius: 14, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, paddingHorizontal: 14, fontFamily: font.regular, fontSize: 16, color: colors.ink },
  error: { color: colors.danger, fontFamily: font.medium },
  button: { height: 52, borderRadius: 26, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  buttonLabel: { color: colors.white, fontFamily: font.bold, fontSize: 16 },
  link: { textAlign: "center", color: colors.orange, fontFamily: font.bold },
});
