import Ionicons from "@expo/vector-icons/Ionicons";
import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, font } from "@/constants/brand";

const MOVIES_URL = "https://www.lenshh.com/movies";

export function MoviesBanner() {
  // Lensh Movies sells a streaming subscription on the website. App Store rules
  // do not allow a link or button that sends iOS users to buy digital content
  // outside Apple's in-app purchase, so iOS gets a plain mention of the website
  // with nothing to tap, and no talk of plans or prices.
  if (Platform.OS === "ios") {
    return (
      <View style={styles.card}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="film-outline" size={16} color="#fff1e6" />
          <Text style={styles.eyebrow}>Lensh Movies</Text>
        </View>
        <Text style={[styles.title, styles.spaced]}>Entertainment on Lensh</Text>
        <Text style={styles.body}>Movies and series from Lensh are on our website, lenshh.com.</Text>
      </View>
    );
  }
  return (
    <View style={styles.card}>
      <View style={styles.eyebrowRow}>
        <Ionicons name="film-outline" size={16} color="#fff1e6" />
        <Text style={styles.eyebrow}>Lensh Movies</Text>
      </View>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Trending</Text>
        <View style={styles.hot}>
          <Ionicons name="trending-up" size={14} color={colors.white} />
          <Text style={styles.hotLabel}>Hot</Text>
        </View>
      </View>
      <Text style={styles.body}>Trending on Lensh Movies — stream movies and series with the same quality guarantee.</Text>
      <Pressable
        style={styles.button}
        accessibilityRole="link"
        accessibilityLabel="Go to Lensh Movies"
        onPress={() => Linking.openURL(MOVIES_URL)}
      >
        <Text style={styles.buttonLabel}>Go to Lensh Movies</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#1a120e",
    padding: 18,
    overflow: "hidden",
  },
  eyebrowRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  eyebrow: {
    color: "#fff1e6",
    fontFamily: font.bold,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  title: { color: colors.white, fontFamily: font.bold, fontSize: 26 },
  hot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 999,
    backgroundColor: colors.orange,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  hotLabel: { color: colors.white, fontFamily: font.bold, fontSize: 11, letterSpacing: 0.6, textTransform: "uppercase" },
  spaced: { marginTop: 6 },
  body: { marginTop: 8, color: "rgba(255,255,255,0.8)", fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
  button: {
    alignSelf: "flex-start",
    marginTop: 16,
    height: 44,
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: colors.orange,
    paddingHorizontal: 18,
  },
  buttonLabel: { color: colors.white, fontFamily: font.bold, fontSize: 14 },
});
