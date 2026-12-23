import { FaqAccordion } from "@/components/ui/faq-accordion";
import type { FAQ } from "@/types/api";

interface TourFaqProps {
  faqs: FAQ[];
}

/**
 * The questions a programme can answer from its own record. Answers are
 * generated in `lib/tours/tour-faq.ts` and rendered exactly as they appear in
 * the FAQPage structured data, so the markup can never describe more than the
 * page says.
 */
export function TourFaq({ faqs }: TourFaqProps) {
  if (faqs.length === 0) return null;

  return (
    <section id="questions" className="container-page py-16 lg:py-[72px]">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
        <div>
          <p className="type-eyebrow text-clay">Before you ask</p>

          <h2 className="type-section-title mt-3 text-ink">
            Questions this safari answers
          </h2>

          <p className="mt-3 max-w-[42ch] text-[0.875rem] leading-relaxed text-ink-muted">
            Answered from the details on this page: what the price covers, how
            hard the route is and how the quotation is built. Anything else, ask
            a planner directly.
          </p>
        </div>

        {/* Nothing is expanded on arrival — the visitor opens what they need. */}
        <FaqAccordion faqs={faqs} defaultOpenIndex={null} />
      </div>
    </section>
  );
}
