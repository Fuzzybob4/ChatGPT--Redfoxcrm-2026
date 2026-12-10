/** Public marketing-site facts used in metadata and structured data. */
export const SITE_URL = "https://www.redfoxcrm.com";
export const SITE_NAME = "RedFox CRM";
export const FOUNDER = {
  name: "Christian Shirrell",
  company: "Lone Star Lighting Displays",
};
export const CONTACT_EMAIL = "redfoxcrm1@gmail.com";
/** Real plan prices (monthly). Keep in sync with /landing/pricing. */
export const PLANS = [
  { name: "Starter", price: 49, users: 3 },
  { name: "Professional", price: 120, users: 6 },
  { name: "Business", price: 199, users: 12 },
] as const;

/** JSON for a <script type="application/ld+json"> tag. */
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
