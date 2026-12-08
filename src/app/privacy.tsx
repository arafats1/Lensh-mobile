import { InfoDoc } from "@/components/InfoDoc";
import { PRIVACY_POLICY } from "@/lib/legal";

export default function PrivacyScreen() {
  return <InfoDoc title="Privacy policy" paragraphs={PRIVACY_POLICY} />;
}
