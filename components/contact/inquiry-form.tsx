"use client";

import type { ReactNode } from "react";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, MapPin, Pencil } from "lucide-react";

import { CtaButton } from "@/components/ui/cta";
import {
  ANALYTICS_EVENTS,
  trackEvent,
} from "@/lib/analytics/events";
import {
  inquirySchema,
  type InquiryFormValues,
} from "@/lib/validations/inquiry";
import { cn } from "@/lib/utils";

interface TourOption {
  id: number;
  name: string;
  slug: string;
  days?: number | null;
  price?: number | string | null;
  destination?: string | null;
}

interface InquiryFormProps {
  tours: TourOption[];
  selectedTourSlug?: string;
  selectedExperience?: string;
}

/** Spring-ish easing shared by every step transition. */
const EASE = [0.22, 1, 0.36, 1] as const;

const STEPS = ["Plan", "Trip", "You", "Send"] as const;

const EXPERIENCES = [
  "Wildlife Safari",
  "Big Five Safari",
  "Family Safari",
  "Luxury Safari",
  "Budget Safari",
  "Cultural Experience",
  "Beach & Safari",
] as const;

const LENGTHS = ["3–4 days", "5–7 days", "8–10 days", "More than 10 days"] as const;

const initialValues: InquiryFormValues = {
  name: "",
  email: "",
  phone: "",
  travelers: 2,
  preferred_date: "",
  experience: "",
  message: "",
  tour_id: null,
};

/** Which fields a step is allowed to complain about. */
const STEP_FIELDS: Array<Array<keyof InquiryFormValues>> = [
  [],
  ["travelers"],
  ["name", "email", "phone"],
  ["message"],
];

const fieldClass =
  "w-full rounded-[10px] border border-transparent bg-field px-3.5 py-3 text-[0.84rem] text-ink outline-none transition-[box-shadow,border-color] duration-200 placeholder:text-ink-soft focus:border-ember/55 focus:shadow-[0_0_0_3px_rgba(246,122,5,0.13)] aria-invalid:border-clay/50";

const labelClass = "mb-1.5 block text-[0.72rem] font-bold text-ink";

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatPrice(value: TourOption["price"]) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return "";

  return `from $${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

function tourMeta(tour: TourOption) {
  return [
    tour.days ? `${tour.days} days` : null,
    tour.destination,
    formatPrice(tour.price),
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * The API sleeps when idle, so a cold start can take far longer than a warm
 * request. Without a ceiling the button stayed on "Sending…" indefinitely and
 * the visitor had no way to tell a slow reply from a lost one.
 */
const SUBMIT_TIMEOUT_MS = 25_000;

interface InquiryResult {
  message?: string;
  email_sent?: boolean;
  confirmation_sent?: boolean;
}

async function postInquiry(values: InquiryFormValues): Promise<InquiryResult | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);

  try {
    const response = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
      signal: controller.signal,
    });

    const payload = (await response.json().catch(() => null)) as
      | InquiryResult
      | null;

    if (!response.ok) {
      throw new Error(
        payload?.message || "Something went wrong. Please try again."
      );
    }

    return payload;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(
        "That took longer than expected. Please try again, or message us on WhatsApp and we will pick it up straight away."
      );
    }

    // `fetch` rejects with a TypeError when the request never reached the
    // server; "Failed to fetch" is not something a traveller can act on.
    if (error instanceof TypeError) {
      throw new Error(
        "We could not reach the server. Check your connection and try again."
      );
    }

    throw error;
  } finally {
    window.clearTimeout(timer);
  }
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      {children}

      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[0.7rem] font-semibold text-clay">
          {error}
        </p>
      )}
    </div>
  );
}

function Route({
  step,
  furthest,
  onJump,
}: {
  step: number;
  furthest: number;
  onJump: (index: number) => void;
}) {
  return (
    <nav
      aria-label="Inquiry progress"
      className="flex items-center border-b border-ink/10 pb-3.5 pt-1"
    >
      {STEPS.map((label, index) => {
        const done = index < step;
        const current = index === step;
        const reachable = index <= furthest;

        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <button
              type="button"
              onClick={() => reachable && onJump(index)}
              disabled={!reachable}
              aria-current={current ? "step" : undefined}
              className="flex items-center gap-2 disabled:cursor-default"
            >
              <span
                className={cn(
                  "flex h-[13px] w-[13px] items-center justify-center rounded-full border-2 transition-colors duration-300",
                  done
                    ? "border-forest-900 bg-forest-900 text-white"
                    : current
                      ? "border-ember bg-ember text-white shadow-[0_0_0_4px_rgba(246,122,5,0.15)]"
                      : "border-ink/25 bg-white text-transparent"
                )}
              >
                {done && <Check className="h-2 w-2" strokeWidth={3.4} aria-hidden="true" />}
              </span>

              <span
                className={cn(
                  "text-[0.6rem] font-bold uppercase tracking-[0.14em] transition-colors duration-300",
                  current ? "text-ink" : done ? "text-ink-muted" : "text-ink-soft"
                )}
              >
                {label}
              </span>
            </button>

            {index < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  // At 360px the four labels plus full-width connectors pushed
                  // the last step past the card edge and scrolled the page
                  // sideways, so the connectors tighten on small screens.
                  "mx-1.5 h-0.5 min-w-2 flex-1 rounded-full transition-colors duration-500 sm:mx-2.5 sm:min-w-4",
                  index < step ? "bg-ember" : "bg-ink/10"
                )}
              />
            )}
          </div>
        );
      })}
    </nav>
  );
}

function ManifestRow({
  label,
  value,
  origin,
  onRemove,
  children,
}: {
  label: string;
  value?: ReactNode;
  origin?: string;
  onRemove?: () => void;
  children?: ReactNode;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.28, ease: EASE }}
      className={cn(
        "rounded-[9px] bg-white px-2.5 py-2.5",
        origin && "shadow-[inset_0_0_0_1px_rgba(246,122,5,0.35)]"
      )}
    >
      <span className="block text-[0.56rem] font-bold uppercase tracking-[0.13em] text-ink-soft">
        {label}
      </span>

      {value && (
        <span className="mt-0.5 block text-[0.78rem] font-bold leading-snug text-ink">
          {value}
        </span>
      )}

      {children}

      {origin && (
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="text-[0.55rem] font-bold uppercase leading-tight tracking-[0.08em] text-clay">
            {origin}
          </span>

          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="text-[0.6rem] font-bold text-ink-soft underline underline-offset-2 transition-colors hover:text-ink"
            >
              Remove
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */

export function InquiryForm({
  tours,
  selectedTourSlug,
  selectedExperience,
}: InquiryFormProps) {
  const prefilledTour = useMemo(
    () => tours.find((tour) => tour.slug === selectedTourSlug),
    [tours, selectedTourSlug]
  );

  /**
   * The "Send another message" reset used to drop the programme the visitor
   * arrived with, because the prefill only ran in the `useState` initialiser.
   * Restoring from one derived object keeps both paths identical.
   */
  const seededValues = useMemo<InquiryFormValues>(
    () => ({
      ...initialValues,
      tour_id: prefilledTour?.id ?? null,
      // A stray `?experience=` or `?category=` from an inbound link can exceed
      // the schema's 100-character limit. That used to fail validation on a
      // field with no visible control, so the submit button did nothing at all.
      experience: (selectedExperience ?? "").slice(0, 100),
    }),
    [prefilledTour, selectedExperience]
  );

  const [values, setValues] = useState<InquiryFormValues>(seededValues);
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [direction, setDirection] = useState(1);
  const [length, setLength] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState<{ message: string } | null>(null);
  const [manifestOpen, setManifestOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  /** `inquiry_form_start` is a first-touch event, not one per keystroke. */
  const startedRef = useRef(false);

  const selectedTour = useMemo(
    () => tours.find((tour) => tour.id === values.tour_id) ?? null,
    [tours, values.tour_id]
  );

  const experienceOptions = useMemo(() => {
    const extra =
      values.experience &&
      !(EXPERIENCES as readonly string[]).includes(values.experience)
        ? [values.experience]
        : [];

    return [...extra, ...EXPERIENCES];
  }, [values.experience]);

  /** The chosen package is lifted to the top; the rest stay reachable. */
  const packageOptions = useMemo(() => {
    if (!selectedTour) return tours;

    return [
      selectedTour,
      ...tours.filter((tour) => tour.id !== selectedTour.id),
    ];
  }, [selectedTour, tours]);

  function update<K extends keyof InquiryFormValues>(
    field: K,
    value: InquiryFormValues[K]
  ) {
    if (!startedRef.current) {
      startedRef.current = true;

      const startedFor = tours.find((tour) => tour.id === values.tour_id);

      trackEvent(ANALYTICS_EVENTS.inquiryFormStart, {
        form_type: "inquiry",
        button_location: "inquiry_form",
        ...(startedFor ? { tour_name: startedFor.name } : {}),
      });
    }

    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    setServerError("");
  }

  function canSubmit() {
    return Boolean(
      values.name.trim().length >= 2 &&
        values.email.trim() &&
        values.phone.trim().length >= 7 &&
        values.message.trim().length >= 10
    );
  }

  /** Collect only this step's problems, so later steps stay quiet. */
  function validateStep(index: number) {
    const result = inquirySchema.safeParse(values);

    if (result.success) return true;

    const next: Record<string, string> = {};

    result.error.issues.forEach((issue) => {
      const field = issue.path[0] as keyof InquiryFormValues;

      if (STEP_FIELDS[index]?.includes(field) && !next[field]) {
        next[field] = issue.message;
      }
    });

    setErrors(next);

    return Object.keys(next).length === 0;
  }

  /** Keep the new step's heading under the sticky header, not above it. */
  function revealTop() {
    const panel = topRef.current;

    if (panel && panel.getBoundingClientRect().top < 90) {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function goTo(next: number) {
    if (next === step) return;

    setDirection(next > step ? 1 : -1);
    setStep(next as 0 | 1 | 2 | 3);
    setFurthest((current) => Math.max(current, next));
    setManifestOpen(false);
    revealTop();
  }

  function advance() {
    if (!validateStep(step)) return;
    if (step === STEPS.length - 1) {
      void handleSubmit();
      return;
    }
    goTo(step + 1);
  }

  async function handleSubmit() {
    const result = inquirySchema.safeParse(values);

    if (!result.success) {
      const next: Record<string, string> = {};

      result.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (typeof field === "string" && !next[field]) {
          next[field] = issue.message;
        }
      });

      setErrors(next);

      // Send the visitor to the first step that actually has a problem.
      const firstBad = STEP_FIELDS.findIndex((fields) =>
        fields.some((field) => next[field])
      );

      if (firstBad > -1) {
        goTo(firstBad);
      } else {
        // No step owns the problem, so no field message can render. Surfacing it
        // in the alert beats a button that appears to do nothing.
        setServerError(
          Object.values(next)[0] ?? "Please check the form and try again."
        );
      }

      return;
    }

    // The trip length is prepended after validation, so the combined string has
    // to be measured against the same 2000-character limit the server enforces —
    // a long message plus the prefix used to be rejected after the visitor had
    // already passed every on-screen check.
    const prefix = length ? `Trip length: ${length}.\n\n` : "";
    const body = result.data.message.slice(0, Math.max(10, 2000 - prefix.length));
    const message = `${prefix}${body}`;

    try {
      setSubmitting(true);
      setServerError("");

      const response = await postInquiry({ ...result.data, message });

      // Only a 2xx from the backend reaches this line, so a rejected attempt
      // can never be reported as a completed enquiry.
      const confirmationSent = response?.email_sent === true;

      trackEvent(ANALYTICS_EVENTS.inquiryFormSubmit, {
        form_type: "inquiry",
        button_location: "inquiry_form",
        travelers: result.data.travelers,
        ...(selectedTour ? { tour_name: selectedTour.name } : {}),
        ...(result.data.preferred_date
          ? { preferred_date: result.data.preferred_date }
          : {}),
        ...(length ? { trip_length: length } : {}),
        ...(typeof response?.email_sent === "boolean"
          ? { email_confirmation: response.email_sent }
          : {}),
      });

      setSuccess({
        message:
          response?.message ||
          (confirmationSent
            ? "Your inquiry was sent. A confirmation is on its way to your inbox."
            : "Your inquiry reached the Arusha team. A planner will reply to the email address you gave us."),
      });
      setValues(seededValues);
      setLength("");
      setStep(0);
      setFurthest(0);
    } catch (error) {
      const text =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      // Failed attempts are recorded separately so they can never be counted as
      // an enquiry, and so a rising error rate is visible before it costs leads.
      trackEvent(ANALYTICS_EVENTS.inquiryFormError, {
        form_type: "inquiry",
        button_location: "inquiry_form",
        error_message: text.slice(0, 120),
      });

      setServerError(text);
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <motion.div
        role="status"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="rounded-2xl bg-field px-6 py-10 text-center"
      >
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ember text-white">
          <Check className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
        </span>

        <h3 className="mt-5 text-[1.125rem] font-extrabold tracking-[-0.02em] text-ink">
          Message received
        </h3>

        <p className="mx-auto mt-2 max-w-sm text-[0.8125rem] leading-[1.75] text-ink-muted">
          {success.message}
        </p>

        <CtaButton
          shape="pill"
          variant="dark"
          className="mt-6"
          onClick={() => setSuccess(null)}
        >
          Send another message
        </CtaButton>
      </motion.div>
    );
  }

  const manifest = (
    <>
      <div className="mb-3.5 flex items-baseline justify-between gap-2">
        <p className="text-[0.6rem] font-bold uppercase tracking-[0.15em] text-ink/55">
          Your inquiry
        </p>

        <button
          type="button"
          onClick={() => setManifestOpen((open) => !open)}
          className="text-[0.62rem] font-bold text-ink-soft lg:hidden"
        >
          {manifestOpen ? "Hide" : "Show"}
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        <AnimatePresence initial={false}>
          {selectedTour && (
            <ManifestRow
              key={`tour-${selectedTour.id}`}
              label="Package"
              value={selectedTour.name}
              origin={
                selectedTour.id === prefilledTour?.id
                  ? "From the tour you were viewing"
                  : undefined
              }
              onRemove={() => update("tour_id", null)}
            />
          )}

          {values.experience && (
            <ManifestRow
              key="experience"
              label="Experience"
              value={values.experience}
            />
          )}

          {values.preferred_date && (
            <ManifestRow
              key="date"
              label="Start date"
              value={formatDate(values.preferred_date)}
            />
          )}

          <ManifestRow
            key="pax"
            label="Travellers"
            value={`${values.travelers} ${
              values.travelers === 1 ? "adult" : "adults"
            }`}
          />

          {length && (
            <ManifestRow key="length" label="Length" value={length} />
          )}

          {values.name.trim() && (
            <ManifestRow key="contact" label="Contact" value={values.name}>
              <span className="mt-0.5 block truncate text-[0.7rem] font-medium text-ink-muted">
                {values.email}
              </span>
            </ManifestRow>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-auto pt-3.5 text-[0.65rem] leading-relaxed text-ink/50">
        Name, email and phone come next. Nothing is paid at this stage.
      </p>

      <button
        type="button"
        onClick={() => void handleSubmit()}
        disabled={submitting || !canSubmit()}
        className="mt-3 h-11 rounded-full bg-forest-900 text-[0.8rem] font-bold text-white transition-colors hover:bg-forest-800 disabled:cursor-default disabled:opacity-40"
      >
        {submitting ? "Sending…" : "Send inquiry"}
        <span className="mt-px block text-[0.6rem] font-semibold opacity-75">
          {canSubmit() ? "Goes to the Arusha team" : "Add your details first"}
        </span>
      </button>
    </>
  );

  return (
    <div ref={topRef} className="scroll-mt-[124px]">
      <Route step={step} furthest={furthest} onJump={goTo} />

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_218px]">
        <div className="flex min-h-[26rem] min-w-0 flex-col">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              initial={{ opacity: 0, x: direction * 22 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -22 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="flex flex-1 flex-col"
            >
              {serverError && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border-l-2 border-clay bg-clay/10 px-4 py-3 text-[0.8rem] leading-relaxed text-clay"
                >
                  {serverError}
                </div>
              )}

              {step === 0 && (
                <>
                  {selectedTour && (
                    <div className="mb-4 flex items-start gap-3 rounded-xl border border-ember/30 bg-sand-muted px-3 py-2.5">
                      <span className="mt-0.5 flex h-6.5 w-6.5 flex-none items-center justify-center rounded-full bg-ember text-white">
                        <MapPin className="h-3 w-3" strokeWidth={2.6} aria-hidden="true" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <b className="block text-[0.8rem] font-bold leading-tight">
                          {selectedTour.name}
                        </b>
                        <em className="mt-0.5 block text-[0.68rem] not-italic text-ink-muted">
                          From the safari you were viewing
                        </em>
                      </span>

                      <button
                        type="button"
                        onClick={() => update("tour_id", null)}
                        className="flex-none pt-px text-[0.6rem] font-bold uppercase tracking-[0.06em] text-clay"
                      >
                        Clear
                      </button>
                    </div>
                  )}

                  <h3 className="text-[1.35rem] font-extrabold leading-[1.18] tracking-[-0.022em] text-ink">
                    What are you planning?
                  </h3>

                  <p className="mt-2 max-w-[42ch] text-[0.78rem] leading-relaxed text-ink-muted">
                    Keep the package above, or start from the kind of trip you
                    have in mind. Nothing is booked at this stage.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {experienceOptions.map((experience) => (
                      <button
                        key={experience}
                        type="button"
                        onClick={() =>
                          update(
                            "experience",
                            values.experience === experience ? "" : experience
                          )
                        }
                        className={cn(
                          "h-9.5 rounded-full border px-4 text-[0.78rem] font-semibold transition-colors",
                          values.experience === experience
                            ? "border-forest-900 bg-forest-900 text-white"
                            : "border-ink/15 bg-white text-ink hover:border-ink-soft"
                        )}
                      >
                        {experience}
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 border-t border-ink/10 pt-4">
                    <div className="mb-2.5 flex items-baseline justify-between gap-3">
                      <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-ink-soft">
                        Safari packages
                      </p>

                      <span className="text-[0.66rem] font-semibold text-ink-soft">
                        {tours.length} options
                      </span>
                    </div>

                    <div
                      role="group"
                      aria-label="Safari packages"
                      className="grid max-h-[15.5rem] gap-2 overflow-y-auto overscroll-contain pr-1 [scrollbar-color:rgba(17,17,15,0.22)_transparent] [scrollbar-width:thin]"
                    >
                      {packageOptions.map((tour) => {
                        const active = tour.id === values.tour_id;

                        return (
                          <button
                            key={tour.id}
                            type="button"
                            onClick={() =>
                              update("tour_id", active ? null : tour.id)
                            }
                            className={cn(
                              "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                              active
                                ? "border-ember/55 bg-sand-muted"
                                : "border-ink/10 bg-white hover:bg-canvas"
                            )}
                          >
                            <span
                              className={cn(
                                "flex h-4 w-4 flex-none items-center justify-center rounded-full border",
                                active
                                  ? "border-ember bg-ember text-white"
                                  : "border-ink/25 text-transparent"
                              )}
                            >
                              <Check className="h-2 w-2" strokeWidth={3.4} aria-hidden="true" />
                            </span>

                            <span className="min-w-0">
                              <strong className="block text-[0.8rem] font-bold leading-tight">
                                {tour.name}
                              </strong>
                              <em className="mt-0.5 block text-[0.68rem] not-italic text-ink-muted">
                                {tourMeta(tour)}
                              </em>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <h3 className="text-[1.35rem] font-extrabold leading-[1.18] tracking-[-0.022em] text-ink">
                    When can you travel?
                  </h3>

                  <p className="mt-2 max-w-[42ch] text-[0.78rem] leading-relaxed text-ink-muted">
                    A rough month is enough. We work the parks and lodges around
                    it.
                  </p>

                  <div className="mt-5 flex flex-col gap-4">
                    <Field id="inquiry-date" label="Preferred start date">
                      <input
                        id="inquiry-date"
                        type="date"
                        value={values.preferred_date}
                        onChange={(event) =>
                          update("preferred_date", event.target.value)
                        }
                        className={cn(fieldClass, "cursor-pointer text-ink-muted")}
                      />
                    </Field>

                    <div>
                      <span className={labelClass}>Travellers</span>

                      <div className="flex h-11 w-[9.25rem] items-center rounded-[10px] bg-field">
                        <button
                          type="button"
                          aria-label="One fewer traveller"
                          onClick={() =>
                            update("travelers", Math.max(1, values.travelers - 1))
                          }
                          className="h-11 w-11 text-[1.05rem] leading-none text-ink"
                        >
                          −
                        </button>

                        <span className="flex-1 text-center font-tour text-[0.95rem] font-bold">
                          {values.travelers}
                        </span>

                        <button
                          type="button"
                          aria-label="One more traveller"
                          onClick={() =>
                            update("travelers", Math.min(20, values.travelers + 1))
                          }
                          className="h-11 w-11 text-[1.05rem] leading-none text-ink"
                        >
                          +
                        </button>
                      </div>

                      {errors.travelers && (
                        <p className="mt-1.5 text-[0.7rem] font-semibold text-clay">
                          {errors.travelers}
                        </p>
                      )}
                    </div>

                    <div>
                      <span className={labelClass}>Roughly how many days?</span>

                      <div className="flex flex-wrap gap-2">
                        {LENGTHS.map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() =>
                              setLength(length === option ? "" : option)
                            }
                            className={cn(
                              "h-9.5 rounded-[9px] border px-3.5 text-[0.78rem] font-semibold transition-colors",
                              length === option
                                ? "border-forest-900 bg-forest-900 text-white"
                                : "border-ink/10 bg-white text-ink hover:border-ink-soft"
                            )}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h3 className="text-[1.35rem] font-extrabold leading-[1.18] tracking-[-0.022em] text-ink">
                    Where do we send the programme?
                  </h3>

                  <p className="mt-2 max-w-[42ch] text-[0.78rem] leading-relaxed text-ink-muted">
                    One reply, written by the person who plans the route. No
                    mailing list.
                  </p>

                  <div className="mt-5 flex flex-col gap-4">
                    <Field id="inquiry-name" label="Full name" error={errors.name}>
                      <input
                        id="inquiry-name"
                        type="text"
                        autoComplete="name"
                        value={values.name}
                        onChange={(event) => update("name", event.target.value)}
                        placeholder="Your full name"
                        className={fieldClass}
                        aria-invalid={Boolean(errors.name)}
                      />
                    </Field>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field id="inquiry-email" label="Email" error={errors.email}>
                        <input
                          id="inquiry-email"
                          type="email"
                          autoComplete="email"
                          value={values.email}
                          onChange={(event) => update("email", event.target.value)}
                          placeholder="you@example.com"
                          className={fieldClass}
                          aria-invalid={Boolean(errors.email)}
                        />
                      </Field>

                      <Field id="inquiry-phone" label="Phone" error={errors.phone}>
                        <input
                          id="inquiry-phone"
                          type="tel"
                          autoComplete="tel"
                          value={values.phone}
                          onChange={(event) => update("phone", event.target.value)}
                          placeholder="+255 …"
                          className={fieldClass}
                          aria-invalid={Boolean(errors.phone)}
                        />
                      </Field>
                    </div>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <h3 className="text-[1.35rem] font-extrabold leading-[1.18] tracking-[-0.022em] text-ink">
                    Anything we should know?
                  </h3>

                  <p className="mt-2 max-w-[42ch] text-[0.78rem] leading-relaxed text-ink-muted">
                    Flight dates, lodges you like, a honeymoon, children&apos;s
                    ages — as much or as little as you like.
                  </p>

                  <div className="mt-5">
                    <Field
                      id="inquiry-message"
                      label="Message"
                      error={errors.message}
                    >
                      <textarea
                        id="inquiry-message"
                        rows={5}
                        maxLength={2000}
                        value={values.message}
                        onChange={(event) => update("message", event.target.value)}
                        placeholder="We land on 13 February and fly out on the 22nd. Two adults, one vegetarian. We would like the crater early in the morning."
                        className={cn(fieldClass, "resize-none")}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? "inquiry-message-error" : undefined}
                      />
                    </Field>
                  </div>

                  <dl className="mt-4 overflow-hidden rounded-xl border border-ink/10">
                    {[
                      selectedTour?.name ?? "No package chosen",
                      values.experience || "Any safari",
                      `${formatDate(values.preferred_date) || "No date yet"} · ${values.travelers} travellers`,
                    ].map((row, index) => (
                      <div
                        key={index}
                        className="flex items-start justify-between gap-4 border-ink/10 px-3 py-2.5 text-[0.75rem] [&:not(:first-child)]:border-t"
                      >
                        <dt className="text-ink-muted">
                          {["Package", "Experience", "Trip"][index]}
                        </dt>
                        <dd className="m-0 max-w-[60%] text-right font-bold">
                          {row}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-auto flex items-center gap-2.5 border-t border-ink/10 pt-5">
            <button
              type="button"
              onClick={() => goTo(Math.max(0, step - 1))}
              disabled={step === 0}
              className="h-11.5 rounded-full border border-ink/20 px-5 text-[0.8rem] font-bold text-ink transition-colors hover:bg-canvas disabled:opacity-40"
            >
              <span className="inline-flex items-center gap-1.5">
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                Back
              </span>
            </button>

            <button
              type="button"
              onClick={() => void advance()}
              disabled={submitting}
              className="ml-auto h-11.5 rounded-full bg-ember px-6 text-[0.8rem] font-bold text-white transition-colors hover:bg-clay disabled:opacity-60"
            >
              <span className="inline-flex items-center gap-1.5">
                {submitting
                  ? "Sending…"
                  : step === 3
                    ? "Send inquiry"
                    : "Continue"}
                {!submitting && (
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                )}
              </span>
            </button>
          </div>
        </div>

        <aside className="flex flex-col rounded-2xl bg-sand-muted p-4">
          <div className={cn(manifestOpen ? "flex flex-1 flex-col" : "hidden lg:flex lg:flex-1 lg:flex-col")}>
            {manifest}
          </div>

          {!manifestOpen && (
            <button
              type="button"
              onClick={() => setManifestOpen(true)}
              className="flex items-center justify-between gap-2 text-left lg:hidden"
            >
              <span className="text-[0.6rem] font-bold uppercase tracking-[0.15em] text-ink/55">
                Your inquiry
              </span>

              <span className="flex items-center gap-1.5 text-[0.65rem] font-bold text-ink">
                <Pencil className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                Show
              </span>
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
