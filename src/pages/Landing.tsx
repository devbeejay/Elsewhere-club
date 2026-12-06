import { SUPPORT_EMAIL } from "../data/contact.ts";
import type { PhotoId } from "../data/photos.ts";
import { findTrip, trips } from "../data/trips.ts";
import type { Mood } from "../data/types.ts";
import { priceText } from "../domain/booking.ts";
import { departureDates } from "../domain/dates.ts";
import { filterTrips, filtersToPath, moodOptions, noFilters } from "../domain/search.ts";
import { ButtonLink } from "../components/Button.tsx";
import { FeatureBand } from "../components/FeatureBand.tsx";
import { Icon } from "../components/Icon.tsx";
import { Photo } from "../components/Photo.tsx";
import { Footer, Shell } from "../components/Shell.tsx";
import { Timeline } from "../components/Timeline.tsx";
import { Link, usePage } from "../lib/router.tsx";
import { useIsWide } from "../lib/useMediaQuery.ts";
import { useStore } from "../state/store.tsx";
import styles from "./Landing.module.css";

/** The ordinary row. The route line passes under these, then leaves for the big picture. */
const row = [
  { id: "sauna", verb: "Sweat" },
  { id: "drums", verb: "Drum" },
  { id: "boats", verb: "Drift" },
  { id: "naples", verb: "Eat" },
].flatMap(({ id, verb }) => {
  const trip = findTrip(id);
  return trip ? [{ trip, verb }] : [];
});

/** A picture of each mood's example trip, and how many trips the link leads to. */
const moodPhoto: Record<Mood, PhotoId> = {
  eat: "bread",
  make: "clay",
  outside: "huts",
  slow: "sauna",
  night: "drums",
};

const moods = moodOptions.map((mood) => {
  const count = filterTrips(trips, { ...noFilters, mood: mood.id }).length;
  return { ...mood, photo: moodPhoto[mood.id], count };
});

const steps = [
  {
    time: "Step 1",
    title: "Start with a feeling",
    text: "Choose the kind of days you want. Every trip tells you what it’s really like, and who it won’t suit.",
  },
  {
    time: "Step 2",
    title: "Book your seat",
    text: "Come alone, as a pair or with friends. Everyone can pay their own share.",
  },
  {
    time: "Step 3",
    title: "Go somewhere else",
    text: "Meet your host, find your group and leave the usual route.",
    detour: true,
  },
];

const questions = [
  {
    question: "Can I come on my own?",
    answer:
      "Yes. Most of our trips welcome solo travellers, and each trip page tells you if it suits you. You can share a room with someone you’re comfortable with, or pay for your own.",
  },
  {
    question: "Who else will be there?",
    answer:
      "A small group, never more than ten, and a host who stays with you throughout. You can say hello before you go, but only if you choose to.",
  },
  {
    question: "What if my plans change?",
    answer:
      "You’ll get a full refund up to 30 days before the trip, and half back up to 14 days before. After that, we can’t refund you.",
  },
  {
    question: "What if the trip doesn’t run?",
    answer:
      "Every trip needs a minimum number of people. If we don’t reach it 30 days before, we’ll refund you in full. Wait for our confirmation before you book flights.",
  },
];

export function Landing() {
  usePage("Elsewhere Club");
  const { state } = useStore();
  const isWide = useIsWide();
  const highlight = findTrip("clay");
  const featured = findTrip("table");
  const nextDeparture = featured?.details?.departures.find((departure) => departure.placesLeft > 0);
  const nextDates =
    featured?.details && nextDeparture
      ? departureDates({ ...featured, details: featured.details }, nextDeparture).label
      : null;

  return (
    <Shell
      nav={
        <>
          <Link to="/trips">All trips</Link>
          {state.booking && <Link to="/account">Your trip</Link>}
        </>
      }
      footer={
        <Footer note="Concept design. All trips, dates, prices and terms are sample content.">
          <Link to="/trips">Find your elsewhere</Link>
        </Footer>
      }
    >
      <section className={styles.hero}>
        <div className={`${styles.pitch} on-dark`}>
          <h1 className="display">There’s more beyond the ordinary.</h1>
          <p className="lead">
            Bake bread in Portugal, throw a pot in Greece or swim in a Finnish lake, with a small
            group and a host who knows the place.
          </p>
          <ButtonLink to="/trips">Discover trips</ButtonLink>
        </div>

        <div className={`${styles.row} on-dark`}>
          <ul aria-label="More trips">
            {row.map(({ trip, verb }) => {
              const place = trip.place.split(",")[0] ?? trip.place;
              // Trips without a page yet open the list at that trip, where it says when dates open.
              const to = trip.details
                ? `/trips/${trip.slug}`
                : filtersToPath({
                    ...noFilters,
                    country: trip.location.country,
                    region: trip.location.regions[0] ?? "",
                    city: trip.location.cities[0] ?? "",
                  });
              return (
                <li key={trip.id}>
                  <Link to={to}>
                    <Photo
                      id={trip.photo}
                      decorative
                      priority
                      sizes="(min-width: 64rem) 9rem, 25vw"
                    />
                    <span className={styles.tag}>
                      <span className={styles.verb}>{verb}</span>{" "}
                      <span className={styles.where}>in {place}</span>
                      <span className="visually-hidden">: {trip.title}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <svg
            aria-hidden="true"
            className={styles.leave}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path
              pathLength={1}
              d={isWide ? "M0 0C75 0 25 100 100 100" : "M0 0C60 0 100 40 100 100"}
            />
          </svg>
        </div>

        {highlight && (
          <figure className={styles.elsewhere}>
            <Photo id={highlight.photo} priority sizes="(min-width: 64rem) 45vw, 100vw" />
            <figcaption>
              <Link to={`/trips/${highlight.slug}`}>{highlight.title}</Link>
              <span className="small muted">
                {highlight.place}. {priceText(highlight.priceFrom)}
              </span>
            </figcaption>
          </figure>
        )}
      </section>

      <section className={`container ${styles.section}`} aria-labelledby="moods-title">
        <h2 className="h2" id="moods-title">
          What do you feel like doing?
        </h2>
        <ul className={styles.moods}>
          {moods.map((mood) => (
            <li key={mood.id}>
              <Link to={filtersToPath({ ...noFilters, mood: mood.id })}>
                <Photo
                  id={mood.photo}
                  decorative
                  sizes="(min-width: 48rem) 6rem, 4.5rem"
                  className={styles.moodPhoto}
                />
                <span className={`h2 ${styles.mood}`}>{mood.label}</span>
                <span className={styles.leader} aria-hidden="true" />
                <span className={styles.example}>
                  <span>{mood.example}</span>
                  <span className={styles.count}>
                    {mood.count === 1 ? "1 trip" : `${mood.count} trips`}
                  </span>
                </span>
                <span className={styles.go} aria-hidden="true">
                  <Icon name="arrow" size={20} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {featured && (
        <div className={styles.section}>
          <FeatureBand photo="bread">
            <div className={`stack ${styles.feature}`}>
              <p className={styles.place}>{featured.place}</p>
              <h2 className="h2">{featured.title}</h2>
              <p>
                Five days in a farmhouse kitchen. You bake with the village baker, eat with the
                neighbours, and on the last night your group cooks for them.
              </p>
              <dl className={styles.facts}>
                <div>
                  <dt>Length</dt>
                  <dd>{featured.days} days</dd>
                </div>
                <div>
                  <dt>Group</dt>
                  <dd>{featured.groupSize}</dd>
                </div>
                {nextDates && (
                  <div>
                    <dt>Next trip</dt>
                    <dd>{nextDates}</dd>
                  </div>
                )}
              </dl>
              <div className={styles.buy}>
                <p>
                  <span className={`numbers ${styles.price}`}>{priceText(featured.priceFrom)}</span>
                  <span className="small muted">Per person. Flights not included.</span>
                </p>
                <ButtonLink to={`/trips/${featured.slug}`}>See the trip</ButtonLink>
              </div>
            </div>
          </FeatureBand>
        </div>
      )}

      <section className={`container ${styles.section}`}>
        <h2 className="h2">How it works</h2>
        {isWide ? (
          <ol className={styles.route}>
            {steps.map((step, index) => (
              <li key={step.title}>
                {index < 2 && (
                  <svg aria-hidden="true" viewBox="0 0 100 80" preserveAspectRatio="none">
                    <path d={index === 0 ? "M0 8H100" : "M0 8H50C78 8 72 72 100 72"} />
                  </svg>
                )}
                <span aria-hidden="true" className={styles.stop} />
                <p className={`small muted ${styles.step}`}>{step.time}</p>
                <h3 className="h3">{step.title}</h3>
                <p>{step.text}</p>
                {step.detour && (
                  <ButtonLink to="/trips" variant="secondary" className={styles.next}>
                    Find your elsewhere
                  </ButtonLink>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <div className={styles.how}>
            <Timeline items={steps} titleClass="title" />
            <ButtonLink to="/trips" variant="secondary" className={styles.next}>
              Find your elsewhere
            </ButtonLink>
          </div>
        )}
      </section>

      <section className={`container ${styles.section} ${styles.last} ${styles.faq}`}>
        <div className={styles.faqIntro}>
          <h2 className="h2">Before you ask</h2>
          <p className="muted">The short answers. Each trip page has the details for that trip.</p>
          <p>
            Still wondering? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </p>
        </div>
        <div className={styles.questions}>
          {questions.map((item, index) => (
            // The first starts open, so it's clear there are real answers inside.
            <details key={item.question} open={index === 0}>
              <summary>
                <span>{item.question}</span>
                <span aria-hidden="true" className={styles.toggle}>
                  <Icon name="plus" size={20} stroke={2} className={styles.whenClosed} />
                  <Icon name="minus" size={20} stroke={2} className={styles.whenOpen} />
                </span>
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </Shell>
  );
}
