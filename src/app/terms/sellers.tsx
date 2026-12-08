import { InfoDoc } from "@/components/InfoDoc";
import { SELLER_TERMS } from "@/lib/legal";

export default function SellerTermsScreen() {
  return <InfoDoc title="Seller terms" paragraphs={SELLER_TERMS} />;
}
