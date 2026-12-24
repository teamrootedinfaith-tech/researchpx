import { noticeText } from "@/app/admin/format";

function tone(notice: string | undefined) {
  if (notice === "sent" || notice === "stock" || notice === "paid") return "border-[#b7e4c7] bg-[#e7f6ee] text-[#146c43]";
  if (notice === "already" || notice === "unconfigured" || notice === "saved" || notice === "already-paid") return "border-[#f0ddb0] bg-[#fff4df] text-[#8a5a12]";
  if (notice === "missing" || notice === "invalid" || notice === "compare" || notice === "price" || notice === "unpaid") return "border-[#f3c1c1] bg-[#fdecec] text-[#9b2c2c]";
  return "";
}

export function NoticeBanner({ notice }: { notice?: string }) {
  const text = noticeText(notice);
  const color = tone(notice);
  if (!text || !color) return null;
  return <p className={`rounded-xl border px-3 py-2 text-sm ${color}`}>{text}</p>;
}
