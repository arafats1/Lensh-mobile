import { ActionSheetIOS, Alert, Platform } from "react-native";
import { api } from "@/lib/api";

export type ReportTarget = { type: "product" | "review"; id: string; label: string };

export const REPORT_REASONS = [
  { value: "scam", label: "Scam or fraud" },
  { value: "offensive", label: "Offensive or abusive" },
  { value: "counterfeit", label: "Fake or counterfeit" },
  { value: "prohibited", label: "Prohibited item" },
  { value: "other", label: "Something else" },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["value"];

export function reportContent(token: string, target: ReportTarget, reason: ReportReason, details: string) {
  return api("/content-reports", {
    method: "POST",
    token,
    body: { targetType: target.type, targetId: target.id, reason, details },
  });
}

export type BlockBy = { productId: string } | { reviewId: string } | { shopSlug: string };

// Screens that list content listen here and reload when someone is blocked or unblocked.
const listeners = new Set<() => void>();
export function onBlocksChanged(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function blocksChanged() {
  listeners.forEach((listener) => listener());
}

export async function blockUser(token: string, by: BlockBy) {
  const result = await api<{ data: { id: number; name: string } }>("/blocks", { method: "POST", token, body: by });
  blocksChanged();
  return result.data;
}

export async function unblockUser(token: string, id: number) {
  await api(`/blocks/${id}`, { method: "DELETE", token });
  blocksChanged();
}

/** A native menu of actions: an action sheet on iOS, an alert on Android. */
export function showActions(title: string, actions: { label: string; destructive?: boolean; onPress: () => void }[]) {
  if (Platform.OS === "ios") {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title,
        options: [...actions.map((action) => action.label), "Cancel"],
        cancelButtonIndex: actions.length,
        destructiveButtonIndex: actions.map((action, index) => (action.destructive ? index : -1)).filter((index) => index >= 0),
      },
      (index) => actions[index]?.onPress(),
    );
    return;
  }
  Alert.alert(title, undefined, [
    ...actions.map((action) => ({ text: action.label, style: action.destructive ? ("destructive" as const) : ("default" as const), onPress: action.onPress })),
    { text: "Cancel", style: "cancel" as const },
  ]);
}

/** Ask before blocking, then block. Resolves true when the person was blocked. */
export function confirmBlock(token: string, name: string, by: BlockBy, what: string): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      `Block ${name || "this user"}?`,
      `You will no longer see ${what}. You can unblock them any time from Account > Blocked users.`,
      [
        { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
        {
          text: "Block",
          style: "destructive",
          onPress: async () => {
            try {
              await blockUser(token, by);
              resolve(true);
            } catch (error) {
              Alert.alert("Could not block", error instanceof Error ? error.message : "Try again in a moment.");
              resolve(false);
            }
          },
        },
      ],
    );
  });
}
