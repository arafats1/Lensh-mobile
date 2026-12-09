import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { unblockUser } from "@/lib/moderation";

type Block = { id: number; name: string };

export default function BlockedScreen() {
  const { token } = useAuth();
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    if (!token) return;
    api<{ data: Block[] }>("/blocks", { token })
      .then((result) => setBlocks(result.data || []))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load blocked users"));
  }, [token]);

  useFocusEffect(load);

  function unblock(block: Block) {
    if (!token) return;
    Alert.alert(`Unblock ${block.name}?`, "Their listings and reviews will show again.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Unblock",
        onPress: async () => {
          try {
            await unblockUser(token, block.id);
            setBlocks((current) => (current || []).filter((item) => item.id !== block.id));
          } catch (err) {
            Alert.alert("Could not unblock", err instanceof Error ? err.message : "Try again in a moment.");
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>Back to account</Text></Pressable>
        <Text style={styles.title}>Blocked users</Text>
        <Text style={styles.muted}>You don’t see listings or reviews from people you block.</Text>
        {!token ? <Text style={styles.muted}>Log in to manage blocked users.</Text> : null}
        {token && !blocks && !error ? <ActivityIndicator color={colors.orange} style={{ marginTop: 20 }} /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {blocks && blocks.length > 0 ? (
          <View style={styles.list}>
            {blocks.map((block, index) => (
              <View key={block.id} style={[styles.row, index < blocks.length - 1 && styles.divider]}>
                <Text style={styles.name} numberOfLines={1}>{block.name}</Text>
                <Pressable style={styles.unblock} onPress={() => unblock(block)} accessibilityRole="button">
                  <Text style={styles.unblockLabel}>Unblock</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}
        {blocks && blocks.length === 0 ? <Text style={styles.empty}>You haven’t blocked anyone.</Text> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 20, gap: 12, paddingBottom: 96 },
  back: { fontFamily: font.bold, color: colors.orange },
  title: { fontFamily: font.bold, fontSize: 28, color: colors.ink },
  muted: { fontFamily: font.regular, color: colors.muted, lineHeight: 20 },
  error: { fontFamily: font.medium, color: colors.danger },
  empty: { marginTop: 12, fontFamily: font.medium, color: colors.muted, textAlign: "center" },
  list: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: "#f4e6dc", overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, minHeight: 56 },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  name: { flex: 1, fontFamily: font.medium, fontSize: 16, color: colors.ink },
  unblock: { height: 34, borderRadius: 17, borderWidth: 1, borderColor: colors.orange, paddingHorizontal: 14, justifyContent: "center" },
  unblockLabel: { fontFamily: font.bold, color: colors.orange },
});
