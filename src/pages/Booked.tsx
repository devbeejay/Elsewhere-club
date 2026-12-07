import { needsRoommate } from "../domain/booking.ts";
import { callName } from "../domain/traveller.ts";
import { ButtonLink } from "../components/Button.tsx";
import { Hero } from "../components/Hero.tsx";
import { InviteFriends } from "../components/InviteFriends.tsx";
import { Footer, Shell, SiteNav } from "../components/Shell.tsx";
import { Timeline } from "../components/Timeline.tsx";
import { formatEuro, numberWord } from "../lib/format.ts";
import { Redirect, usePage } from "../lib/router.tsx";
import { describeBooking } from "../state/guards.tsx";
import { useStore } from "../state/store.tsx";
import styles from "./Booked.module.css";

export function Booked() {
  const { state } = useStore();
  const data = describeBooking(state.booking);
  return data ? <Confirmation data={data} /> : <Redirect to="/" />;
}

function Confirmation({ data }: { data: NonNullable<ReturnType<typeof describeBooking>> }) {
  usePage("Booking confirmed");
  const { state } = useStore();
  const { booking, trip, draft, dates, quote } = data;
  const { details } = trip;
  const host = details.host.name;
  const matching = needsRoommate(draft);

  return (
    <Shell
      nav={<SiteNav />}
      footer={<Footer note="Concept design. This booking is a sample, and no payment was taken." />}
    >
      <Hero photo={trip.photo}>
        <h1 className="h1">{details.confirmationTitle}</h1>
        <p className="lead">
          You’re booked for {dates.label}, {callName(state.contact)}. We’ve emailed the details to{" "}
          {state.contact.email}.
        </p>
      </Hero>
      <div className={`container ${styles.layout}`}>
        <div className={`stack ${styles.main}`}>
          <InviteFriends booking={booking} />
          <section>
            <h2 className="h2">What happens next</h2>
            <Timeline
              items={[
                {
                  title: `By ${dates.fullRefundBy}: we confirm the trip`,
                  text: `We need ${numberWord(details.minimumPeople)} people to run. Wait for our email before you book flights.`,
                },
                {
                  title: `By ${dates.halfRefundBy}: meet ${host}${matching ? " and your roommate" : ""}`,
                  text: `You’ll get a direct number for ${host}${
                    matching
                      ? ". If nobody matches your room preferences, you’ll have it to yourself."
                      : " and everything you need for the journey."
                  }`,
                },
                {
                  title: `${dates.arrival}: ${details.arrivalNote}`,
                  text: `Meet at ${details.meeting.point} by ${details.meeting.by}.`,
                  detour: true,
                },
              ]}
            />
          </section>
          <section>
            <h2 className="h2">Before you travel</h2>
            <ul className="stack">
              <li>
                <strong>Check your visa.</strong> Rules depend on your passport.{" "}
                <a href={details.visa.url} target="_blank" rel="noopener noreferrer">
                  See {details.visa.label}
                </a>
                .
              </li>
              <li>
                <strong>Add your passport and emergency contact.</strong> We need both by{" "}
                {dates.halfRefundBy}.
              </li>
              <li>
                <strong>Say hello, if you’d like to.</strong> Your profile stays hidden from the
                group until you turn it on.
              </li>
            </ul>
          </section>
        </div>
        <aside aria-labelledby="receipt" className={styles.receipt}>
          <h2 id="receipt" className="h3">
            Your booking
          </h2>
          <dl className="stack numbers">
            {[
              ["Reference", booking.reference],
              ["Room", quote?.room.label],
              ["Paid", formatEuro(booking.total)],
              ["Card ending", "4242"],
            ].map(([term, value]) => (
              <div key={term} className="row">
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink to="/account" full>
            Go to your trip
          </ButtonLink>
          <p className="small muted">
            Full refund if you cancel by {dates.fullRefundBy}{" "}
            {dates.fullRefundDate.getUTCFullYear()}.
          </p>
        </aside>
      </div>
    </Shell>
  );
}
