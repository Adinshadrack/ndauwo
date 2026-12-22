/**
 * Contact details used when the settings API has not supplied them.
 *
 * The header, footer, mobile menu and WhatsApp bubble all need a phone number
 * to render, and each previously carried its own hardcoded fallback. Two of
 * those fallbacks (`+255 743 913 002`, `info@ndauwosafaris.com`) did not match
 * the number and address the live settings API returns, so a visitor with a
 * cold cache or a failed settings call could be shown the wrong number. These
 * are the values from the published site and the email signature.
 */
export const CONTACT_FALLBACK = {
  phoneDisplay: "+255 799 729 889",
  phoneDial: "+255799729889",
  email: "info@ndauwosafaris.co.tz",
} as const;

/** Digits only, for `wa.me` links. */
export function whatsappDigits(value?: string | null): string {
  return (value ?? "").replace(/\D/g, "");
}

/**
 * A dialable number.
 *
 * The settings API stores the office number in local Tanzanian form
 * (`0799 729 889`). Pasting that straight into `tel:` produces a link that only
 * resolves from inside Tanzania — useless to the visitors in the US, Germany
 * and Canada, who are the ones most likely to be planning from abroad. A
 * leading `0` is therefore rewritten as the +255 country code.
 */
export function phoneHref(value?: string | null): string {
  const raw = (value ?? "").trim();

  if (!raw) {
    return `tel:${CONTACT_FALLBACK.phoneDial}`;
  }

  const digits = raw.replace(/\D/g, "");

  if (!digits) {
    return `tel:${CONTACT_FALLBACK.phoneDial}`;
  }

  if (raw.startsWith("+") || digits.startsWith("255")) {
    return `tel:+${digits}`;
  }

  if (digits.startsWith("0")) {
    return `tel:+255${digits.slice(1)}`;
  }

  return `tel:${digits}`;
}

export function emailHref(value?: string | null): string {
  const address = (value ?? "").trim();

  return `mailto:${address || CONTACT_FALLBACK.email}`;
}
