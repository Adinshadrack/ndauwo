import type { FAQ } from "@/types/api";
import type { Tour } from "@/types/tour";

/** Six is the point where a Q&A section stops answering and starts padding. */
const MAX_QUESTIONS = 6;

function clean(items: string[] | undefined): string[] {
  return (items ?? []).map((item) => item.trim()).filter(Boolean);
}

/** "a, b and c" — an Oxford comma reads like a list, not a saleroom tagline. */
function sentenceList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;

  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function groupSizeAnswer(tour: Tour): string | null {
  const min = tour.min_group_size ?? null;
  const max = tour.max_group_size ?? null;

  if (min && max) return `Groups run from ${min} to ${max} travellers.`;
  if (min) return `Groups start at ${min} travellers.`;
  if (max) return `Groups take up to ${max} travellers.`;

  return null;
}

/**
 * Questions this programme can answer from its own record.
 *
 * The API has no per-tour FAQ field, and inventing copy for the gaps would put
 * words in the operator's mouth — so every answer below restates a field the
 * CMS already stores: inclusions, exclusions, difficulty, group size,
 * accommodation, seasonal adjustment, price validity and child pricing. A
 * question whose field is empty is simply not emitted.
 */
export function tourFaqs(tour: Tour): FAQ[] {
  const entries: Array<{ question: string; answer: string }> = [];

  const included = clean(tour.included);
  const excluded = clean(tour.excluded);
  const accommodation = clean(tour.accommodation_options);

  if (included.length > 0) {
    entries.push({
      question: "What does the price include?",
      answer: `The programme covers ${sentenceList(included)}.`,
    });
  }

  if (excluded.length > 0) {
    entries.push({
      question: "What is not included?",
      answer: `Not included: ${sentenceList(excluded)}. Anything outside these two lists is quoted separately before you confirm.`,
    });
  }

  if (tour.price_validity?.trim()) {
    entries.push({
      question: "How long is this price valid?",
      answer: `The price above is quoted for ${tour.price_validity.trim()}.`,
    });
  }

  if (tour.seasonal_adjustment?.trim()) {
    entries.push({
      question: "Does the price change through the year?",
      answer: tour.seasonal_adjustment.trim(),
    });
  }

  if (tour.difficulty?.trim()) {
    entries.push({
      question: "How demanding is this route?",
      answer: `This programme is rated ${tour.difficulty.trim().toLowerCase()}.`,
    });
  }

  const groupSize = groupSizeAnswer(tour);

  if (groupSize) {
    entries.push({ question: "How large is the group?", answer: groupSize });
  }

  if (accommodation.length > 0) {
    entries.push({
      question: "What accommodation can I choose?",
      answer: `Accommodation is arranged as ${sentenceList(accommodation)}.`,
    });
  }

  if (tour.child_pricing_rules?.trim()) {
    entries.push({
      question: "Can children join this trip?",
      answer: tour.child_pricing_rules.trim(),
    });
  }

  return entries.slice(0, MAX_QUESTIONS).map((entry, index) => ({
    // Stable, deterministic ids so the accordion and the JSON-LD agree.
    id: index + 1,
    order: index + 1,
    is_published: true,
    ...entry,
  }));
}
