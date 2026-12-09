import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { REPORT_REASONS, reportContent, type ReportReason, type ReportTarget } from "@/lib/moderation";

export function ReportSheet({ target, onClose }: { target: ReportTarget | null; onClose: () => void }) {
  const { token } = useAuth();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  function close() {
    setReason(null);
    setDetails("");
    setSent(false);
    setError("");
    onClose();
  }

  async function submit() {
    if (!token || !target || !reason) return;
    setSending(true);
    setError("");
    try {
      await reportContent(token, target, reason, details.trim());
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the report");
    } finally {
      setSending(false);
    }
  }

  const noun = target?.type === "review" ? "review" : "listing";

  return (
    <Modal visible={Boolean(target)} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={styles.header}>
            <Text style={styles.title}>Report {noun}</Text>
            <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close" hitSlop={10}>
              <Ionicons name="close" size={26} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {target?.label ? <Text style={styles.subject} numberOfLines={2}>{target.label}</Text> : null}
            {!token ? (
              <>
                <Text style={styles.copy}>Log in to report content. Reports are tied to an account so we can follow up.</Text>
                <Pressable style={styles.button} onPress={() => { close(); router.push("/login"); }}>
                  <Text style={styles.buttonLabel}>Log in</Text>
                </Pressable>
              </>
            ) : sent ? (
              <>
                <View style={styles.done}>
                  <Ionicons name="checkmark-circle" size={44} color={colors.orange} />
                  <Text style={styles.doneTitle}>Thanks for reporting</Text>
                  <Text style={styles.copy}>The Lensh team reviews every report within 24 hours and removes content that breaks our terms.</Text>
                </View>
                <Pressable style={styles.button} onPress={close}><Text style={styles.buttonLabel}>Done</Text></Pressable>
              </>
            ) : (
              <>
                <Text style={styles.label}>Why are you reporting this {noun}?</Text>
                <View style={styles.list}>
                  {REPORT_REASONS.map((option, index) => (
                    <Pressable
                      key={option.value}
                      onPress={() => setReason(option.value)}
                      style={[styles.option, index < REPORT_REASONS.length - 1 && styles.divider]}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: reason === option.value }}
                    >
                      <Text style={styles.optionLabel}>{option.label}</Text>
                      <Ionicons name={reason === option.value ? "radio-button-on" : "radio-button-off"} size={22} color={reason === option.value ? colors.orange : colors.muted} />
                    </Pressable>
                  ))}
                </View>
                <Text style={styles.label}>Anything else we should know? (optional)</Text>
                <TextInput
                  value={details}
                  onChangeText={setDetails}
                  placeholder="Add details"
                  placeholderTextColor="#a1a1aa"
                  multiline
                  maxLength={1000}
                  style={styles.input}
                />
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <Pressable style={[styles.button, (!reason || sending) && styles.disabled]} disabled={!reason || sending} onPress={submit}>
                  <Text style={styles.buttonLabel}>{sending ? "Sending…" : "Send report"}</Text>
                </Pressable>
              </>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  title: { fontFamily: font.bold, fontSize: 20, color: colors.ink },
  content: { padding: 20, gap: 12 },
  subject: { fontFamily: font.medium, color: colors.muted },
  label: { marginTop: 4, fontFamily: font.bold, color: colors.ink, fontSize: 15 },
  list: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: "#f4e6dc", overflow: "hidden" },
  option: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, minHeight: 52 },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  optionLabel: { fontFamily: font.medium, fontSize: 16, color: colors.ink },
  input: { minHeight: 96, borderRadius: 16, borderWidth: 1, borderColor: "#f4e6dc", backgroundColor: colors.white, padding: 14, fontFamily: font.regular, color: colors.ink, textAlignVertical: "top" },
  copy: { fontFamily: font.regular, color: colors.muted, lineHeight: 21, textAlign: "center" },
  error: { fontFamily: font.medium, color: colors.danger },
  button: { height: 50, borderRadius: 25, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center", marginTop: 4 },
  disabled: { opacity: 0.5 },
  buttonLabel: { fontFamily: font.bold, color: colors.white, fontSize: 16 },
  done: { alignItems: "center", gap: 8, paddingVertical: 20 },
  doneTitle: { fontFamily: font.bold, fontSize: 20, color: colors.ink },
});
