import { normalizePhone } from "@/lib/phone";
import { isResearcherType } from "@/lib/researcher";

export { afterGoogleDestination } from "@/lib/after-google";

export function isProfileComplete(user: {
  phone: string | null;
  researcherType: string;
  ruoAttestedAt: Date | null;
}) {
  return Boolean(normalizePhone(user.phone || "") && isResearcherType(user.researcherType) && user.ruoAttestedAt);
}
