import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { colors, font } from "@/constants/brand";

export function PasswordField({ value, onChangeText, placeholder }: { value: string; onChangeText: (value: string) => void; placeholder: string }) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrap}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!visible}
        placeholder={placeholder}
        placeholderTextColor="#a1a1aa"
        style={styles.input}
      />
      <Pressable accessibilityLabel={visible ? "Hide password" : "Show password"} onPress={() => setVisible((current) => !current)} style={styles.eye}>
        <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { justifyContent: "center" },
  input: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    backgroundColor: colors.white,
    paddingLeft: 14,
    paddingRight: 46,
    fontFamily: font.regular,
    fontSize: 16,
    color: colors.ink,
  },
  eye: { position: "absolute", right: 12, height: 50, justifyContent: "center" },
});
