import { getTours } from "@/lib/api/tours";
import { getCategories } from "@/lib/api/categories";
import { getDestinations } from "@/lib/api/destinations";
import { getTestimonials } from "@/lib/api/testimonials";
import { getSiteSettings } from "@/lib/api/settings";
import { getFAQs } from "@/lib/api/faqs";

import { Hero } from "@/components/home/hero";
import { MeetTheTeam } from "@/components/home/meet-the-team";
import { FeaturedTours } from "@/components/home/featured-tours";
import { Destinations } from "@/components/home/destinations";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { Testimonials } from "@/components/home/testimonials";
import { HomeCTA } from "@/components/home/home-cta";
import { FAQs } from "@/components/home/faqs";
import { reviewSummary } from "@/lib/reviews";

export default async function HomePage() {
  const [tours, categories, destinations, testimonials, settings, faqs] =
    await Promise.all([
      getTours(),
      getCategories(),
      getDestinations(),
      getTestimonials(),
      getSiteSettings(),
      getFAQs(),
    ]);

  const review = reviewSummary(testimonials);

  return (
    <main>
      {/*
        Order follows the visitor's decisions: what this is (hero), what it costs
        (programmes), where it goes (destinations), why trust it (why us,
        reviews), who runs it (team), then the enquiry. The company story used to
        sit directly under the hero, before any programme was reachable.
      */}
      <Hero settings={settings} tours={tours} review={review} />
      <FeaturedTours categories={categories} tours={tours} />
      <Destinations destinations={destinations} tours={tours} />
      <WhyChooseUs />
      <Testimonials testimonials={testimonials} />
      <MeetTheTeam />
      <HomeCTA settings={settings} />
      <FAQs faqs={faqs} />
    </main>
  );
}
