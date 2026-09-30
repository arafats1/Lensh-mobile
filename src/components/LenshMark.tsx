import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import { colors, font } from "@/constants/brand";

const WORD = "LENSH";
const CYCLE = WORD.length + 6;

export function LenshMark() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((current) => (current + 1) % CYCLE);
    }, 380);
    return () => clearInterval(timer);
  }, []);

  const visible = Math.min(step, WORD.length);
  const showTagline = visible >= WORD.length;

  return (
    <Pressable onPress={() => router.navigate("/")} style={styles.row} accessibilityLabel="LENSH, Quality guaranteed">
      <Text style={styles.word}>
        {WORD.split("").map((letter, index) => (
          <Text key={`${letter}-${index}`} style={{ opacity: index < visible ? 1 : 0 }}>{letter}</Text>
        ))}
      </Text>
      {showTagline ? (
        <Text style={styles.tagline}>
          <Text style={styles.quality}>Quality </Text>
          <Text style={styles.guaranteed}>guaranteed</Text>
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  word: {
    fontFamily: font.bold,
    fontSize: 26,
    color: colors.orange,
    letterSpacing: 0.5,
    textShadowColor: "rgba(204, 85, 0, 0.45)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  tagline: { flexShrink: 1, fontSize: 15 },
  quality: { color: colors.orange, fontStyle: "italic", fontFamily: font.medium },
  guaranteed: { color: colors.orangeDeep, fontStyle: "italic", fontFamily: font.medium, textDecorationLine: "underline" },
});
