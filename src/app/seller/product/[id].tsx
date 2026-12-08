import { useLocalSearchParams } from "expo-router";
import { SellerProductForm } from "@/components/SellerProductForm";

export default function EditSellerProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SellerProductForm productId={id} />;
}
