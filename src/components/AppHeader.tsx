import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LenshMark } from "@/components/LenshMark";
import { colors, font } from "@/constants/brand";
import { api } from "@/lib/api";
import { BUILTIN_CATEGORIES, orderCategories } from "@/lib/categories";

const SOCIALS = [
  { name: "X", icon: "logo-twitter" as const, href: "https://x.com/lenshgroupug" },
  { name: "TikTok", icon: "logo-tiktok" as const, href: "https://www.tiktok.com/@lenshgroup" },
  { name: "WhatsApp", icon: "logo-whatsapp" as const, href: "https://wa.me/256775565801" },
];

export function AppHeader() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState(BUILTIN_CATEGORIES);

  useEffect(() => {
    api<{ data: string[] }>("/marketplace/categories")
      .then((result) => setCategories(orderCategories(result.data || [])))
      .catch(() => setCategories(BUILTIN_CATEGORIES));
  }, []);

  function search() {
    setOpen(false);
    router.navigate({ pathname: "/", params: { q: query.trim(), category: "" } });
  }

  function chooseCategory(category: string) {
    setOpen(false);
    setQuery("");
    router.navigate({ pathname: "/", params: { category, q: "" } });
  }

  function go(path: "/guide" | "/terms/buyers" | "/terms/sellers" | "/privacy" | "/seller-register" | "/seller" | "/login" | "/register") {
    setOpen(false);
    router.push(path);
  }

  return (
    <View>
      <SafeAreaView edges={["top"]} style={styles.socialBar}>
        <View style={styles.socials}>
          {SOCIALS.map((item) => (
            <Pressable key={item.name} accessibilityLabel={item.name} onPress={() => Linking.openURL(item.href)} hitSlop={6}>
              <Ionicons name={item.icon} size={18} color={colors.white} />
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
      <View style={styles.brandRow}>
        <LenshMark />
        <Pressable accessibilityLabel={open ? "Close categories" : "Open categories"} onPress={() => setOpen(true)} style={styles.menu}>
          <Ionicons name="menu" size={24} color={colors.ink} />
        </Pressable>
      </View>
      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={search}
          placeholder="Search products"
          placeholderTextColor="#a1a1aa"
          returnKeyType="search"
          style={styles.search}
        />
        <Pressable style={styles.searchButton} onPress={search}>
          <Text style={styles.searchLabel}>Search</Text>
        </Pressable>
      </View>
      <Modal visible={open} animationType="fade" transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.drawerWrap}>
          <SafeAreaView style={styles.drawer}>
            <View style={styles.drawerHead}>
              <Text style={styles.drawerTitle}>Menu</Text>
              <Pressable onPress={() => setOpen(false)} accessibilityLabel="Close">
                <Ionicons name="close" size={22} color={colors.ink} />
              </Pressable>
            </View>
            <ScrollView>
              <Text style={styles.section}>Lensh</Text>
              <Pressable style={styles.drawerItem} onPress={() => go("/guide")}><Text style={styles.drawerLabel}>User guide</Text></Pressable>
              <Pressable style={styles.drawerItem} onPress={() => go("/seller-register")}><Text style={styles.drawerLabel}>Sell on Lensh</Text></Pressable>
              <Pressable style={styles.drawerItem} onPress={() => go("/seller")}><Text style={styles.drawerLabel}>Seller dashboard</Text></Pressable>
              <Pressable style={styles.drawerItem} onPress={() => go("/terms/buyers")}><Text style={styles.drawerLabel}>Buyer terms</Text></Pressable>
              <Pressable style={styles.drawerItem} onPress={() => go("/terms/sellers")}><Text style={styles.drawerLabel}>Seller terms</Text></Pressable>
              <Pressable style={styles.drawerItem} onPress={() => go("/privacy")}><Text style={styles.drawerLabel}>Privacy policy</Text></Pressable>
              <Pressable style={styles.drawerItem} onPress={() => go("/login")}><Text style={styles.drawerLabel}>Log in</Text></Pressable>
              <Pressable style={styles.drawerItem} onPress={() => go("/register")}><Text style={styles.drawerLabel}>Create account</Text></Pressable>
              <Text style={styles.section}>Categories</Text>
              <Pressable style={styles.drawerItem} onPress={() => chooseCategory("")}>
                <Text style={styles.drawerLabel}>All products</Text>
              </Pressable>
              {categories.map((category) => (
                <Pressable key={category} style={styles.drawerItem} onPress={() => chooseCategory(category)}>
                  <Text style={styles.drawerLabel}>{category}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </SafeAreaView>
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  socialBar: { backgroundColor: colors.orange, alignItems: "center", paddingBottom: 10 },
  socials: { flexDirection: "row", gap: 16, paddingTop: 8 },
  brandRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingTop: 8, backgroundColor: colors.white },
  menu: { padding: 8 },
  searchRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingBottom: 12, paddingTop: 8, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: "#f4e6dc" },
  search: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderTopLeftRadius: 22,
    borderBottomLeftRadius: 22,
    borderRightWidth: 0,
    paddingHorizontal: 16,
    fontFamily: font.regular,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.white,
  },
  searchButton: { height: 44, paddingHorizontal: 16, borderTopRightRadius: 22, borderBottomRightRadius: 22, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  searchLabel: { color: colors.white, fontFamily: font.bold, fontSize: 14 },
  drawerWrap: { flex: 1, flexDirection: "row" },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  drawer: { width: "78%", maxWidth: 320, backgroundColor: colors.white, paddingHorizontal: 8 },
  drawerHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 12 },
  drawerTitle: { fontFamily: font.bold, fontSize: 16, color: colors.orangeDeep, textTransform: "uppercase", letterSpacing: 0.6 },
  section: { marginTop: 10, paddingHorizontal: 12, paddingVertical: 8, fontFamily: font.bold, fontSize: 12, color: colors.muted, textTransform: "uppercase", letterSpacing: 0.6 },
  drawerItem: { paddingHorizontal: 12, paddingVertical: 14, borderTopWidth: 1, borderTopColor: "#f4f4f5" },
  drawerLabel: { fontFamily: font.medium, fontSize: 16, color: colors.ink },
});
