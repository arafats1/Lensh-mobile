import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

export function VerifiedBadge({ size = 16 }: { size?: number }) {
  return (
    <MaterialCommunityIcons
      name="check-decagram"
      size={size}
      color="#1d9bf0"
      accessibilityLabel="Verified seller"
    />
  );
}
