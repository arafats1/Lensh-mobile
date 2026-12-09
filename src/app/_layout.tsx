import { Ubuntu_400Regular, Ubuntu_500Medium, Ubuntu_700Bold, useFonts } from "@expo-google-fonts/ubuntu";
import { Image } from "expo-image";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { colors } from "@/constants/brand";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    Ubuntu_400Regular,
    Ubuntu_500Medium,
    Ubuntu_700Bold,
  });
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), 1600);
    return () => clearTimeout(timer);
  }, []);

  const ready = loaded && splashDone;

  if (!ready) {
    return (
      <View
        style={styles.splash}
        onLayout={() => {
          SplashScreen.hideAsync().catch(() => undefined);
        }}
      >
        <StatusBar style="dark" />
        <Image source={require("../../assets/images/lensh-splash.png")} style={styles.splashMark} contentFit="contain" />
      </View>
    );
  }

  return (
    <AuthProvider>
      <CartProvider>
        <View style={styles.root}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.paper },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="product/[id]" options={{ headerShown: false }} />
            <Stack.Screen name="checkout" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="register" options={{ headerShown: false }} />
            <Stack.Screen name="seller-register" options={{ headerShown: false }} />
            <Stack.Screen name="seller/index" options={{ headerShown: false }} />
            <Stack.Screen name="seller/listings" options={{ headerShown: false }} />
            <Stack.Screen name="seller/orders" options={{ headerShown: false }} />
            <Stack.Screen name="seller/product/new" options={{ headerShown: false }} />
            <Stack.Screen name="seller/product/[id]" options={{ headerShown: false }} />
            <Stack.Screen name="guide" options={{ headerShown: false }} />
            <Stack.Screen name="terms/buyers" options={{ headerShown: false }} />
            <Stack.Screen name="terms/sellers" options={{ headerShown: false }} />
            <Stack.Screen name="privacy" options={{ headerShown: false }} />
            <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
            <Stack.Screen name="blocked" options={{ headerShown: false }} />
          </Stack>
          <WhatsAppFloat />
        </View>
      </CartProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  splash: {
    flex: 1,
    backgroundColor: "#F9AE07",
    alignItems: "center",
    justifyContent: "center",
  },
  splashMark: {
    width: 280,
    height: 300,
  },
});
