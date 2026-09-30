import { Link, router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { PasswordField } from "@/components/PasswordField";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";

export default function RegisterScreen() {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit() {
    setPending(true);
    setError("");
    try {
      await register({
        username: email.trim(),
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        phone: phone.trim(),
        location: location.trim(),
        accountType: "buyer",
        shopName: "",
      });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the account");
    } finally {
      setPending(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.screenPad} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.navigate("/")}><Text style={styles.home}>Back home</Text></Pressable>
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.copy}>Buy on Lensh with the same account as the website.</Text>
        <TextInput value={fullName} onChangeText={setFullName} placeholder="Full name" placeholderTextColor="#a1a1aa" style={styles.input} />
        <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email" placeholderTextColor="#a1a1aa" style={styles.input} />
        <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Phone" placeholderTextColor="#a1a1aa" style={styles.input} />
        <TextInput value={location} onChangeText={setLocation} placeholder="Area of residence" placeholderTextColor="#a1a1aa" style={styles.input} />
        <PasswordField value={password} onChangeText={setPassword} placeholder="Password" />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable disabled={pending} style={styles.button} onPress={onSubmit}>
          <Text style={styles.buttonLabel}>{pending ? "Creating account…" : "Create account"}</Text>
        </Pressable>
        <Link href="/login" style={styles.link}>I already have an account</Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  screenPad: { flexGrow: 1, justifyContent: "center", padding: 22, gap: 12, paddingBottom: 36 },
  home: { fontFamily: font.bold, color: colors.orange },
  title: { fontFamily: font.bold, fontSize: 30, color: colors.ink },
  copy: { fontFamily: font.regular, color: colors.muted, lineHeight: 22, marginBottom: 6 },
  input: { height: 50, borderRadius: 14, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, paddingHorizontal: 14, fontFamily: font.regular, fontSize: 16, color: colors.ink },
  error: { color: colors.danger, fontFamily: font.medium },
  button: { height: 52, borderRadius: 26, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center", marginTop: 4 },
  buttonLabel: { color: colors.white, fontFamily: font.bold, fontSize: 16 },
  link: { textAlign: "center", color: colors.orange, fontFamily: font.bold },
});
