export type SocialKey = "facebook" | "instagram" | "linkedin" | "x";

export type SocialItem = {
  key: SocialKey;
  label: string;
  href: string | null;
};

const clean = (v: string | undefined) => (v ?? "").trim();

const safeUrl = (v: string | undefined): string | null => {
  const s = clean(v);
  if (!s) return null;
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
};

export const SITE_CONFIG = {
  name: "FarmIQ",
  description:
    "FarmIQ empowers farmers with intelligent agricultural insights, crop disease detection, weather intelligence and practical farming guidance.",
  tagline: "Smarter Farming. Better Decisions. Stronger Harvests.",
  contact: {
    email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL) || null,
    phone: clean(process.env.NEXT_PUBLIC_CONTACT_PHONE) || null,
    address: clean(process.env.NEXT_PUBLIC_CONTACT_ADDRESS) || null,
  },
  socials: [
    { key: "facebook", label: "Facebook", href: safeUrl(process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK) },
    { key: "instagram", label: "Instagram", href: safeUrl(process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM) },
    { key: "linkedin", label: "LinkedIn", href: safeUrl(process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN) },
    { key: "x", label: "X", href: safeUrl(process.env.NEXT_PUBLIC_SOCIAL_X) },
  ] satisfies SocialItem[],
};

export const hasAnyContactDetail = () =>
  Boolean(SITE_CONFIG.contact.email || SITE_CONFIG.contact.phone || SITE_CONFIG.contact.address);

export const activeSocials = () => SITE_CONFIG.socials.filter((s): s is SocialItem & { href: string } => Boolean(s.href));
