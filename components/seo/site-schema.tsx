import { JsonLd } from "@/components/seo/json-ld";
import { organizationSchema, websiteSchema } from "@/lib/seo/schema";
import type { SiteSettings } from "@/types/api";

/**
 * Site-wide structured data, rendered once in the root layout. Both nodes are
 * linked by `@id` so page-level schemas can reference the publisher without
 * repeating it.
 */
export function SiteSchema({
  settings,
  locale,
}: {
  settings: SiteSettings;
  locale: string;
}) {
  return (
    <>
      <JsonLd data={organizationSchema(settings)} />
      <JsonLd data={websiteSchema(locale)} />
    </>
  );
}
