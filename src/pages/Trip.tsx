import { useRef, useState, type CSSProperties } from "react";
import { trips } from "../data/trips.ts";
import type { BookableTrip } from "../data/types.ts";
import { placesText, priceText, startDraft } from "../domain/booking.ts";
import { departureDates } from "../domain/dates.ts";
import { parseFilters } from "../domain/search.ts";
import { EMAIL_ERROR, isEmail } from "../domain/traveller.ts";
import { BottomBar } from "../components/BottomBar.tsx";
import { Button, ButtonLink } from "../components/Button.tsx";
import { FeatureBand } from "../components/FeatureBand.tsx";
import { Choice, ChoiceGroup, TextField } from "../components/Form.tsx";
import { Hero } from "../components/Hero.tsx";
import { Icon, type IconName } from "../components/Icon.tsx";
import { Footer, Shell } from "../components/Shell.tsx";
import { Timeline } from "../components/Timeline.tsx";
import { formatEuro, numberWord } from "../lib/format.ts";
import { Link, navigate, useLocation, usePage } from "../lib/router.tsx";
import { useIsWide } from "../lib/useMediaQuery.ts";
import { toggleItem, useStore } from "../state/store.tsx";
import styles from "./Trip.module.css";

/** Choosing a date, or joining the waitlist for one that has sold out. */
function useDateChoice(trip: BookableTrip) {
  const { search } = useLocation();
  const { state, update } = useStore();
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const firstDate = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);

  // The date is in the address, so Back, refresh and shared links all keep it.
  const id = new URLSearchParams(search).get("date");
  const chosen = trip.details.departures.find((departure) => departure.id === id);
  const soldOut = chosen?.placesLeft === 0;
  const waitKey = `${trip.id}:${chosen?.id}`;
  const waitingAs = state.waitlist[waitKey];
  const focusDates = () => {
    firstDate.current?.focus({ preventScroll: true });
    firstDate.current?.closest("fieldset")?.scrollIntoView({ block: "start" });
  };

  return {
    chosen,
    soldOut,
    waitingAs,
    email,
    setEmail,
    firstDate,
    emailInput,
    focusDates,
    dateError: tried && !chosen ? "Choose a date to continue." : undefined,
    emailError: tried && soldOut && !waitingAs && !isEmail(email) ? EMAIL_ERROR : undefined,
    choose(departureId: string) {
      setTried(false);
      navigate(`/trips/${trip.slug}?date=${departureId}`, { replace: true });
    },
    submit() {
      if (!chosen) {
        setTried(true);
        focusDates();
      } else if (!soldOut) {
        const preferred = parseFilters(trips, state.browsePath.split("?")[1] ?? "").who || null;
        update({ draft: startDraft(trip, chosen.id, state.draft, preferred) });
        navigate("/book/room");
      } else if (waitingAs) {
        update(({ waitlist: { [waitKey]: _left, ...waitlist } }) => ({ waitlist }));
      } else if (isEmail(email)) {
        setTried(false);
        update(({ waitlist }) => ({ waitlist: { ...waitlist, [waitKey]: email.trim() } }));
      } else {
        setTried(true);
        emailInput.current?.focus();
      }
    },
    actionLabel: soldOut ? (waitingAs ? "Leave waitlist" : "Join waitlist") : "Continue",
  };
}

type DateChoice = ReturnType<typeof useDateChoice>;

function Dates({ trip, choice, wide }: { trip: BookableTrip; choice: DateChoice; wide: boolean }) {
  const { chosen, soldOut, waitingAs } = choice;
  const { departures, roomPrice, schedule } = trip.details;
  return (
    <div className={`stack ${styles.booking}`}>
      <ChoiceGroup
        legend="Choose a date"
        legendClass={wide ? "strong" : "h2"}
        note={!wide && <p className="muted">{schedule}</p>}
        error={choice.dateError}
      >
        {departures.map((departure, index) => (
          <Choice
            key={departure.id}
            ref={index === 0 ? choice.firstDate : undefined}
            type="radio"
            name="departure"
            checked={chosen?.id === departure.id}
            onChange={() => choice.choose(departure.id)}
            label={departureDates(trip, departure).label}
            tag={departure.placesLeft === 0 ? "Waitlist" : undefined}
            text={
              <span className="small">
                {waitingAs && chosen?.id === departure.id
                  ? "You’re on the waitlist"
                  : placesText(trip, departure)}
              </span>
            }
          />
        ))}
      </ChoiceGroup>
      {soldOut && (
        <div className={styles.waitlist}>
          {!waitingAs && (
            <TextField
              ref={choice.emailInput}
              type="email"
              autoComplete="email"
              label="Email for the waitlist"
              hint={`We’ll only use it if a place opens on ${departureDates(trip, chosen!).tripRange}.`}
              error={choice.emailError}
              value={choice.email}
              onChange={(event) => choice.setEmail(event.target.value)}
            />
          )}
          <p role="status">
            {waitingAs && `You’re on the waitlist. We’ll email ${waitingAs} if a place opens.`}
          </p>
        </div>
      )}
      <dl className={`stack numbers ${styles.rooms}`}>
        <div className="row">
          <dt>Shared twin room</dt>
          <dd className="strong">{formatEuro(roomPrice.shared)}</dd>
        </div>
        <div className="row">
          <dt>Private room</dt>
          <dd className="strong">{formatEuro(roomPrice.private)}</dd>
        </div>
      </dl>
    </div>
  );
}

function Itinerary({ trip }: { trip: BookableTrip }) {
  const { itinerary } = trip.details;
  const [index, setIndex] = useState(0);
  const day = itinerary[index]!;
  return (
    <section>
      <h2 className="h2">Day by day</h2>
      <p className="muted">Where the line bends, the day leaves the usual route.</p>
      <div
        role="group"
        aria-label="Choose a day"
        className={styles.days}
        style={{ "--count": itinerary.length } as CSSProperties}
      >
        {itinerary.map((item, position) => (
          <button
            key={item.title}
            type="button"
            className="small strong"
            aria-pressed={position === index}
            onClick={() => setIndex(position)}
          >
            Day {position + 1}
          </button>
        ))}
      </div>
      <div aria-live="polite" className={styles.day}>
        <h3 className="h3">{day.title}</h3>
        <Timeline items={day.moments} />
      </div>
    </section>
  );
}

function MarkedList({ icon, items }: { icon: "check" | "minus"; items: string[] }) {
  return (
    <ul className={`stack ${styles.list} ${icon === "check" ? styles.yes : styles.no}`}>
      {items.map((item) => (
        <li key={item}>
          <Icon name={icon} size={20} stroke={2} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

const PlainList = ({ items }: { items: string[] }) => (
  <ul className={`stack ${styles.plain}`}>
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

export function Trip({ trip }: { trip: BookableTrip }) {
  usePage(trip.title);
  const { state, update } = useStore();
  const isWide = useIsWide();
  const choice = useDateChoice(trip);
  const { details } = trip;
  const saved = state.savedTrips.includes(trip.id);
  const booked = state.booking !== null;
  // On small screens the dates are further down, so the bar takes people there first.
  const needsDate = !isWide && !choice.chosen;

  const facts: { icon: IconName; title: string; text: string }[] = [
    {
      icon: "pace",
      title: `${trip.pace[0]!.toUpperCase()}${trip.pace.slice(1)} pace`,
      text: details.facts.pace,
    },
    { icon: "group", title: trip.groupSize, text: details.facts.group },
    { icon: "person", title: "Good for solo travellers", text: details.facts.solo },
    { icon: "bed", title: "Shared or private room", text: details.facts.room },
  ];

  const action = booked ? (
    <ButtonLink to="/account" full={isWide}>
      Go to your trip
    </ButtonLink>
  ) : (
    <Button full={isWide} onClick={needsDate ? choice.focusDates : choice.submit}>
      {needsDate ? "Choose a date" : choice.actionLabel}
    </Button>
  );

  return (
    <Shell
      nav={
        <button
          type="button"
          aria-pressed={saved}
          onClick={() =>
            update(({ savedTrips }) => ({ savedTrips: toggleItem(savedTrips, trip.id) }))
          }
        >
          <Icon name="bookmark" filled={saved} />
          {saved ? "Saved" : "Save"}
        </button>
      }
      footer={
        <Footer note="Concept design. The trip, host, dates, prices and terms are sample content." />
      }
      after={
        !isWide && (
          <BottomBar
            label="Book this trip"
            summary={
              <div aria-live="polite">
                <p className="strong numbers">{priceText(details.roomPrice.shared)}</p>
                <p className="small muted">
                  {choice.chosen
                    ? departureDates(trip, choice.chosen).label
                    : "Flights not included"}
                </p>
              </div>
            }
            action={action}
          />
        )
      }
    >
      <Hero photo={trip.photo}>
        <Link to={state.browsePath} restoreScroll className={styles.crumb}>
          <Icon name="back" size={20} />
          All trips
        </Link>
        <p className={styles.place}>{trip.place}</p>
        <h1 className="h1">{trip.title}</h1>
        <p className="lead">{details.intro}</p>
      </Hero>

      <div className={`container ${styles.top}`}>
        <div className={`stack ${styles.story}`}>
          <section aria-label="Trip facts">
            <ul className={styles.facts}>
              {facts.map((fact) => (
                <li key={fact.icon}>
                  <Icon name={fact.icon} />
                  <div>
                    <p className="strong">{fact.title}</p>
                    <p className="muted">{fact.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className={`stack ${styles.prose}`}>
            <h2 className="h2">What it’s really like</h2>
            {details.story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
          <Itinerary trip={trip} />
        </div>

        {isWide && (
          <aside aria-label="Book this trip" className={`stack ${styles.panel}`}>
            <div>
              <p className="h3">{priceText(details.roomPrice.shared)}</p>
              <p className="muted">Per person. Flights not included.</p>
            </div>
            <Dates trip={trip} choice={choice} wide />
            {action}
            <p className="small muted">
              You’ll choose a room next. Charged in euros. Full refund up to 30 days before the
              trip.
            </p>
          </aside>
        )}
      </div>

      <FeatureBand photo={details.bandPhoto}>
        <h2 className="h2">Your host, {details.host.name}</h2>
        {details.host.bio.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </FeatureBand>

      <div className={`container stack ${styles.sections}`}>
        <section>
          <h2 className="h2">Is this your kind of trip?</h2>
          <div className={styles.columns}>
            <div>
              <h3 className="h3">You’ll like it if</h3>
              <MarkedList icon="check" items={details.suited} />
            </div>
            <div>
              <h3 className="h3">Choose another if</h3>
              <MarkedList icon="minus" items={details.unsuited} />
            </div>
          </div>
        </section>

        {!isWide && (
          <section aria-label="Dates and prices">
            <Dates trip={trip} choice={choice} wide={false} />
            <p className="small muted" style={{ marginTop: "0.75rem" }}>
              Per person, charged in euros. Flights not included. You’ll choose a room next.
            </p>
          </section>
        )}

        <section>
          <h2 className="h2">What the price covers</h2>
          <div className={styles.columns}>
            <div>
              <h3 className="h3">Included</h3>
              <PlainList items={details.included} />
            </div>
            <div>
              <h3 className="h3">Not included</h3>
              <PlainList items={details.excluded} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="h2">Before you book</h2>
          <div className={styles.columns}>
            <div>
              <h3 className="h3">If you cancel</h3>
              <p>
                Full refund up to 30 days before the trip, then half up to 14 days before. After
                that, we can’t refund you.
              </p>
            </div>
            <div>
              <h3 className="h3">If we cancel</h3>
              <p>
                We need {numberWord(details.minimumPeople)} people to run. If we don’t reach that 30
                days before, you get everything you paid us back. Wait until then to book flights.
              </p>
            </div>
            <div>
              <h3 className="h3">Getting there</h3>
              <p>{details.meeting.summary}</p>
            </div>
            <div>
              <h3 className="h3">Visas</h3>
              <p>
                Rules depend on your passport.{" "}
                <a href={details.visa.url} target="_blank" rel="noopener noreferrer">
                  Check {details.visa.label}
                </a>{" "}
                before you book.
              </p>
            </div>
          </div>
        </section>
      </div>
    </Shell>
  );
}
