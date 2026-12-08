import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";

export function InfoDoc({ title, paragraphs }: { title: string; paragraphs: string[] }) {
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>Back</Text></Pressable>
        <Text style={styles.title}>{title}</Text>
        {paragraphs.map((paragraph) => (
          <Text key={paragraph.slice(0, 40)} style={styles.body}>{paragraph}</Text>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 40, gap: 12 },
  back: { fontFamily: font.bold, color: colors.orange },
  title: { fontFamily: font.bold, fontSize: 28, color: colors.ink, marginBottom: 4 },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 24, color: "#3f3f46" },
});
