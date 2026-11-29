import { certificatesForSku } from "@/data/certificates";
import { baseSku } from "@/lib/packs";

export function lotForSku(sku: string) {
  const direct = certificatesForSku(sku);
  const reports = direct.length ? direct : certificatesForSku(baseSku(sku));
  const certificate = reports[0];
  if (!certificate) return { lot: "", coaPath: "" };
  return { lot: certificate.lot, coaPath: certificate.file };
}
