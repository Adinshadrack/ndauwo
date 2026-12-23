import { CtaLink } from "@/components/ui/cta";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";

interface TourNextStepsProps {
  tourName: string;
  enquiryHref: string;
}

const STEPS = [
  {
    title: "You send your dates",
    body: "Tell us when you can travel, how many of you there are and anything the programme should change.",
  },
  {
    title: "A planner replies in writing",
    body: "The person who would run the safari sends a programme, the lodge options and a final quotation.",
  },
  {
    title: "You confirm when it is right",
    body: "Nothing is paid online. We hold the plan and confirm the details with you before anything is booked.",
  },
] as const;

/**
 * The step most enquiry forms skip: what actually happens after the button.
 * Every line here describes the process the site already states elsewhere
 * (the closing band and the contact page), so nothing new is being promised.
 */
export function TourNextSteps({ tourName, enquiryHref }: TourNextStepsProps) {
  return (
    <section className="bg-canvas py-16 lg:py-[72px]">
      <div className="container-page">
        <div className="surface-card px-6 py-8 sm:px-9 sm:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="type-eyebrow text-clay">After you enquire</p>

              <h2 className="type-section-title mt-3 text-ink">
                How the reply works
              </h2>
            </div>

            <CtaLink
              href={enquiryHref}
              shape="pill"
              analytics={{
                event: ANALYTICS_EVENTS.tourInquiryClick,
                label: "tour_next_steps",
                tourName,
              }}
            >
              Start this enquiry
            </CtaLink>
          </div>

          <ol className="mt-8 grid gap-7 sm:grid-cols-3 sm:gap-6">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-3.5">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-forest-900 font-[family-name:var(--font-primary)] text-[11px] font-bold text-white">
                  {index + 1}
                </span>

                <div className="min-w-0">
                  <h3 className="text-[0.9375rem] font-bold leading-snug text-ink">
                    {step.title}
                  </h3>

                  <p className="mt-1.5 text-[0.8125rem] leading-[1.7] text-ink-muted">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
