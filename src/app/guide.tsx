import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { GuideVideoPlayer } from "@/components/GuideVideoPlayer";
import { GUIDE_VIDEOS } from "@/lib/guide-videos";
import { BUYER_GUIDE, SELLER_GUIDE } from "@/lib/legal";

export default function GuideScreen() {
  const { for: audience } = useLocalSearchParams<{ for?: string }>();
  const [guide, setGuide] = useState<"buyer" | "seller">(audience === "seller" ? "seller" : "buyer");
  const steps = guide === "buyer" ? BUYER_GUIDE : SELLER_GUIDE;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>Back</Text></Pressable>
        <View style={styles.hero}>
          <Text style={styles.kicker}>User guide</Text>
          <Text style={styles.heroTitle}>How to use Lensh</Text>
          <Text style={styles.heroCopy}>Follow the steps for customers or sellers. Quality guaranteed from browsing to delivery.</Text>
        </View>
        <View style={styles.tabs}>
          <Pressable style={[styles.tab, guide === "buyer" && styles.tabOn]} onPress={() => setGuide("buyer")}>
            <Text style={[styles.tabTitle, guide === "buyer" && styles.tabTitleOn]}>Customer user guide</Text>
            <Text style={styles.tabCopy}>From picking a product to placing an order</Text>
          </Pressable>
          <Pressable style={[styles.tab, guide === "seller" && styles.tabOn]} onPress={() => setGuide("seller")}>
            <Text style={[styles.tabTitle, guide === "seller" && styles.tabTitleOn]}>Seller user guide</Text>
            <Text style={styles.tabCopy}>From opening a shop to delivering an order</Text>
          </Pressable>
        </View>
        <GuideVideoPlayer
          key={guide}
          title={guide === "buyer" ? "Watch the buyer journey" : "Watch the seller journey"}
          uri={GUIDE_VIDEOS[guide]}
        />
        <Text style={styles.section}>{guide === "buyer" ? "Customer steps" : "Seller steps"}</Text>
        {steps.map((step, index) => (
          <View key={step.title} style={styles.step}>
            <View style={styles.badge}><Text style={styles.badgeLabel}>{index + 1}</Text></View>
            <View style={styles.stepBody}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepCopy}>{step.body}</Text>
            </View>
          </View>
        ))}
        <View style={styles.actions}>
          {guide === "buyer" ? (
            <>
              <Pressable style={styles.primary} onPress={() => router.push("/register")}><Text style={styles.primaryLabel}>Create buyer account</Text></Pressable>
              <Pressable style={styles.secondary} onPress={() => router.push("/")}><Text style={styles.secondaryLabel}>Start shopping</Text></Pressable>
            </>
          ) : (
            <>
              <Pressable style={styles.primary} onPress={() => router.push("/seller-register")}><Text style={styles.primaryLabel}>Open a shop</Text></Pressable>
              <Pressable style={styles.secondary} onPress={() => router.push("/seller")}><Text style={styles.secondaryLabel}>Seller dashboard</Text></Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 40, gap: 12 },
  back: { fontFamily: font.bold, color: colors.orange },
  hero: { borderRadius: 24, backgroundColor: colors.orange, padding: 20, gap: 8 },
  kicker: { fontFamily: font.bold, color: colors.cream, fontSize: 13 },
  heroTitle: { fontFamily: font.bold, fontSize: 28, color: colors.white },
  heroCopy: { fontFamily: font.regular, color: "rgba(255,255,255,0.9)", lineHeight: 22 },
  tabs: { gap: 10 },
  tab: { borderRadius: 18, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, padding: 14, gap: 4 },
  tabOn: { borderColor: colors.orange, backgroundColor: colors.cream },
  tabTitle: { fontFamily: font.bold, color: colors.ink, fontSize: 16 },
  tabTitleOn: { color: colors.orangeDeep },
  tabCopy: { fontFamily: font.regular, color: colors.muted, fontSize: 13 },
  section: { marginTop: 6, fontFamily: font.bold, fontSize: 20, color: colors.ink },
  step: { flexDirection: "row", gap: 12, borderRadius: 18, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.cream, padding: 14 },
  badge: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  badgeLabel: { color: colors.white, fontFamily: font.bold },
  stepBody: { flex: 1, gap: 4 },
  stepTitle: { fontFamily: font.bold, color: colors.ink, fontSize: 16 },
  stepCopy: { fontFamily: font.regular, color: "#3f3f46", lineHeight: 21 },
  actions: { gap: 10, marginTop: 8 },
  primary: { height: 48, borderRadius: 24, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  primaryLabel: { color: colors.white, fontFamily: font.bold },
  secondary: { height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: colors.orange, alignItems: "center", justifyContent: "center" },
  secondaryLabel: { color: colors.orange, fontFamily: font.bold },
});
