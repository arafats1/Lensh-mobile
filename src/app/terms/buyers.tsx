import { InfoDoc } from "@/components/InfoDoc";
import { BUYER_TERMS } from "@/lib/legal";

export default function BuyerTermsScreen() {
  return <InfoDoc title="Buyer terms" paragraphs={BUYER_TERMS} />;
}
