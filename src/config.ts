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
  /**
   * Leave empty until Rob wants a personal sign-off.
   * The confirmation uses "The ResearchPX team" while this is blank.
   */
  founderName: "",
  /** Public path or absolute URL. Hidden when blank. */
  founderPhoto: "",
  /**
   * Not verified. Leave false. The confirmation says "Tracked shipping on every order"
   * until a real handling-time promise exists.
   */
  shipsNextBusinessDay: false,
  /** Flip to true only when payments are live and copy has been reviewed. */
  readyForIndexing: false,
  /**
   * Card checkout uses Stripe when the env keys are set.
   * This flag stays false until a live (non-test) processor is confirmed.
   */
  paymentsLive: false,
  description:
    "Research-grade peptides, blends, and supplies. Vial prices, pack prices, and posted COAs. Research use only. Not for human or veterinary use.",
} as const;

/** Leave empty until real profiles exist. Hidden on the confirmation when this list is empty. */
export const socialLinks: { label: string; href: string }[] = [];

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
