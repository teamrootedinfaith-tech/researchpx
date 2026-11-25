/**
 * Owner switches. Fill these in before a public launch.
 * See LAUNCH.md for the full placeholder list.
 */
export const site = {
  name: "ResearchPX",
  domainLabel: "researchpx.com",
  /** Public origin used for canonical URLs, Open Graph, and the sitemap. Confirmed by the owner. */
  url: "https://researchpx.com",
  /**
   * Leave empty until a real inbox exists.
   * The inquiry form will not offer a mailto link while this is blank.
   */
  supportEmail: "",
  /** Flip to true only when payments are live and copy has been reviewed. */
  readyForIndexing: false,
  /**
   * Card checkout uses Stripe when the env keys are set.
   * This flag stays false until a live (non-test) processor is confirmed.
   */
  paymentsLive: false,
  description:
    "ResearchPX is a laboratory catalog of research peptides, blends, and supplies. Compare vial sizes and pack counts. For laboratory research only. Not for human or veterinary use.",
} as const;

export const inquiryTopics = [
  "Product question",
  "Lot documentation",
  "Delivery question",
  "Item issue",
] as const;

export type InquiryTopic = (typeof inquiryTopics)[number];

export const topicPrompts: Record<InquiryTopic, string> = {
  "Product question": "Product or pack size (optional)",
  "Lot documentation": "Product and lot number (if available)",
  "Delivery question": "Order or tracking number (if available)",
  "Item issue": "Order number and affected item (if available)",
};
