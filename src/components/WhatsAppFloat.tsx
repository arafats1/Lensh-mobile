import Ionicons from "@expo/vector-icons/Ionicons";
import { Linking, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const WHATSAPP_HREF = "https://wa.me/256775565801?text=" + encodeURIComponent("Hello Lensh, I need help.");

export function WhatsAppFloat() {
  const insets = useSafeAreaInsets();

  return (
    <Pressable
      accessibilityLabel="Chat with Lensh on WhatsApp"
      onPress={() => Linking.openURL(WHATSAPP_HREF)}
      style={[styles.button, { bottom: Math.max(insets.bottom, 8) + 70, right: 16 }]}
    >
      <Ionicons name="logo-whatsapp" size={30} color="#ffffff" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: "absolute",
    zIndex: 50,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#25D366",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
});
