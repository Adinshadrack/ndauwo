import type { Thing, WithContext } from "schema-dts";

const JSON_LD_ESCAPES: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/**
 * Injects schema.org structured data.
 *
 * `JSON.stringify` alone can be broken out of with a `</script>` in any CMS
 * field, so the five characters that can terminate or corrupt a script element
 * are replaced with their unicode escapes. The output is still valid JSON-LD.
 */
export function JsonLd<T extends Thing>({ data }: { data: WithContext<T> }) {
  const json = JSON.stringify(data).replace(
    /[<>&\u2028\u2029]/g,
    (character) => JSON_LD_ESCAPES[character],
  );

  return (
    <script
      type="application/ld+json"
      // The payload is escaped above; this is the pattern Next's own docs use.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
