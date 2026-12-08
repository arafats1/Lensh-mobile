import { Link, router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { PasswordField } from "@/components/PasswordField";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";

export default function SellerRegisterScreen() {
  const { register } = useAuth();
  const [shopName, setShopName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit() {
    if (!accepted) {
      setError("Agree to the seller terms and privacy policy.");
      return;
    }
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
        accountType: "seller",
        shopName: shopName.trim(),
      });
      router.replace("/seller");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open the shop");
    } finally {
      setPending(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.pad} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.navigate("/")}><Text style={styles.home}>Back home</Text></Pressable>
        <Text style={styles.kicker}>Sell on Lensh</Text>
        <Text style={styles.title}>Open your shop</Text>
        <Text style={styles.copy}>List products, manage orders, and grow with the same account as the website.</Text>
        <TextInput value={shopName} onChangeText={setShopName} placeholder="Shop name" placeholderTextColor="#a1a1aa" style={styles.input} />
        <TextInput value={fullName} onChangeText={setFullName} placeholder="Your name" placeholderTextColor="#a1a1aa" style={styles.input} />
        <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email" placeholderTextColor="#a1a1aa" style={styles.input} />
        <PasswordField value={password} onChangeText={setPassword} placeholder="Password" />
        <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Contact number" placeholderTextColor="#a1a1aa" style={styles.input} />
        <TextInput value={location} onChangeText={setLocation} placeholder="Shop location eg Kampala, Online" placeholderTextColor="#a1a1aa" style={styles.input} />
        <Pressable style={styles.accept} onPress={() => setAccepted((value) => !value)}>
          <View style={[styles.box, accepted && styles.boxOn]} />
          <Text style={styles.acceptCopy}>
            I agree to the <Text style={styles.linkInline} onPress={() => router.push("/terms/sellers")}>seller terms</Text> and the <Text style={styles.linkInline} onPress={() => router.push("/privacy")}>privacy policy</Text>.
          </Text>
        </Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable disabled={pending} style={styles.button} onPress={onSubmit}>
          <Text style={styles.buttonLabel}>{pending ? "Creating…" : "Open my shop"}</Text>
        </Pressable>
        <Link href="/guide?for=seller" style={styles.link}>Read the seller user guide</Link>
        <Link href="/register" style={styles.link}>Create a buyer account instead</Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  pad: { flexGrow: 1, justifyContent: "center", padding: 22, gap: 12, paddingBottom: 36 },
  home: { fontFamily: font.bold, color: colors.orange },
  kicker: { fontFamily: font.bold, color: colors.orange },
  title: { fontFamily: font.bold, fontSize: 30, color: colors.ink },
  copy: { fontFamily: font.regular, color: colors.muted, lineHeight: 22, marginBottom: 4 },
  input: { height: 50, borderRadius: 14, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, paddingHorizontal: 14, fontFamily: font.regular, fontSize: 16, color: colors.ink },
  accept: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  box: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: "#d4d4d8", marginTop: 2, backgroundColor: colors.white },
  boxOn: { backgroundColor: colors.orange, borderColor: colors.orange },
  acceptCopy: { flex: 1, fontFamily: font.regular, color: colors.muted, lineHeight: 20 },
  linkInline: { color: colors.orange, fontFamily: font.bold },
  error: { color: colors.danger, fontFamily: font.medium },
  button: { height: 52, borderRadius: 26, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  buttonLabel: { color: colors.white, fontFamily: font.bold, fontSize: 16 },
  link: { textAlign: "center", color: colors.orange, fontFamily: font.bold },
});
