import { ArrowUpRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface RelatedLinkItem {
  /** Anchor text. Always names the destination page — never "read more". */
  label: string;
  href: string;
  /** Optional one-line reason the link is worth following. */
  description?: string;
}

interface RelatedLinksProps {
  title: string;
  links: RelatedLinkItem[];
  /** `card` sits in a sidebar, `plain` sits in the page flow. */
  tone?: "card" | "plain";
  className?: string;
}

/**
 * Contextual internal links. Editorial pages earn the traffic and these links
 * hand it to the pages that carry prices and the enquiry form, using
 * descriptive anchor text so the destination page's topic is unambiguous.
 */
export function RelatedLinks({
  title,
  links,
  tone = "plain",
  className,
}: RelatedLinksProps) {
  if (links.length === 0) return null;

  const headingId = `related-${title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;

  return (
    <nav
      aria-labelledby={headingId}
      className={cn(tone === "card" && "surface-card p-6", className)}
    >
      <h2
        id={headingId}
        className={cn(
          "font-[family-name:var(--font-primary)] text-ink",
          tone === "card"
            ? "type-section-title"
            : "text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-ink-soft",
        )}
      >
        {title}
      </h2>

      <ul
        className={cn(
          "divide-y divide-ink/10 border-t border-ink/10",
          tone === "card" ? "mt-4" : "mt-3",
        )}
      >
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group flex items-start justify-between gap-3 py-3 transition-colors"
            >
              <span className="min-w-0">
                <span className="block text-[0.84375rem] font-semibold text-ink transition-colors group-hover:text-pine">
                  {link.label}
                </span>

                {link.description ? (
                  <span className="mt-0.5 block text-[0.75rem] leading-relaxed text-ink-muted">
                    {link.description}
                  </span>
                ) : null}
              </span>

              <ArrowUpRight
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-soft transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-pine"
                strokeWidth={2}
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
