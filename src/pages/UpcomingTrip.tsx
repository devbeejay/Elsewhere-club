import { useState, type ReactNode } from "react";
import { SUPPORT_EMAIL } from "../data/contact.ts";
import { countdown, refundAmount } from "../domain/dates.ts";
import { callName, isInternationalPhone, PHONE_ERROR } from "../domain/traveller.ts";
import { Button } from "../components/Button.tsx";
import { Optional, Switch, TextField } from "../components/Form.tsx";
import { Hero } from "../components/Hero.tsx";
import { Icon } from "../components/Icon.tsx";
import { InviteFriends } from "../components/InviteFriends.tsx";
import { Notice } from "../components/Notice.tsx";
import { classes, formatEuro, numberWord } from "../lib/format.ts";
import { Link, usePage } from "../lib/router.tsx";
import type { describeBooking } from "../state/guards.tsx";
import { toggleItem, useStore, type Booking } from "../state/store.tsx";
import { AccountLayout } from "./Account.tsx";
import styles from "./Account.module.css";

const SupportLink = () => <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;

type Props = NonNullable<ReturnType<typeof describeBooking>>;

export function UpcomingTrip({ booking, trip, dates, quote }: Props) {
  usePage("Your trip");
  const { details } = trip;
  const host = details.host.name;

  return (
    <AccountLayout>
      <div className={styles.bleed}>
        <Hero contained photo={trip.photo}>
          <h1 className="h1">{countdown(details.countdownName, dates.arrivalDate, new Date())}</h1>
          <p className="lead">
            {dates.label}
            <br />
            {quote?.room.label}
          </p>
          <p className={`small ${styles.reference}`}>Booking {booking.reference}</p>
        </Hero>
      </div>

      <Notice tone="warning" title="Wait before you book flights">
        <p>
          We need {numberWord(details.minimumPeople)} people to run this trip. We’ll email you by{" "}
          {dates.fullRefundBy} to confirm it, or refund you in full.
        </p>
      </Notice>

      <InviteFriends booking={booking} />
      <GetReady booking={booking} visa={details.visa} deadline={dates.halfRefundBy} />

      <div className="two-up">
        <section>
          <h2 className="h3">Getting there</h2>
          <p>
            <strong>
              {dates.arrival}, by {details.meeting.by}.
            </strong>{" "}
            Meet {host} at {details.meeting.point}. {details.meeting.travel}
          </p>
          <p>
            <Link to={`/trips/${trip.slug}`} className="strong">
              See the day-by-day plan
            </Link>
          </p>
        </section>
        <section>
          <h2 className="h3">Your host, {host}</h2>
          <p>
            You’ll get a direct number for {host} by {dates.halfRefundBy}. Until then, the{" "}
            <span className="brand">Elsewhere Club</span> team can help at <SupportLink />.
          </p>
        </section>
      </div>

      <MeetYourGroup people={details.fellowTravellers} />
      <CancelTrip
        title={trip.title}
        booking={booking}
        refund={refundAmount(booking.total, dates, new Date())}
      />
    </AccountLayout>
  );
}

type TaskId = "visa" | "passport" | "emergency";

function GetReady({
  booking,
  visa,
  deadline,
}: {
  booking: Booking;
  visa: { label: string; url: string };
  deadline: string;
}) {
  const { update } = useStore();
  const { ready } = booking;
  const [open, setOpen] = useState<TaskId | null>(null);
  const [contact, setContact] = useState(ready.emergency ?? { name: "", phone: "" });
  const [tried, setTried] = useState(false);
  const nameError = tried && !contact.name.trim() ? "Enter their name" : undefined;
  const phoneError = tried && !isInternationalPhone(contact.phone) ? PHONE_ERROR : undefined;

  const complete = (change: Partial<Booking["ready"]>) => {
    update({ booking: { ...booking, ready: { ...ready, ...change } } });
    setOpen(null);
  };
  const done = [ready.visa, ready.passport, ready.emergency].filter(Boolean).length;

  const task = (id: TaskId, title: string, hint: string, isDone: boolean, body: ReactNode) => (
    <li className={styles.task}>
      {/* Only the title is the heading. The hint and status describe the button, and the whole row opens it. */}
      <div className={styles.taskRow}>
        <span aria-hidden="true" className={classes(styles.mark, isDone && styles.done)}>
          {isDone && <Icon name="check" size={14} stroke={3.5} />}
        </span>
        <h3 className={styles.taskTitle}>
          <button
            type="button"
            aria-expanded={open === id}
            aria-describedby={`${id}-hint ${id}-status`}
            onClick={() => setOpen(open === id ? null : id)}
          >
            {title}
          </button>
        </h3>
        <span id={`${id}-hint`} className={`small muted ${styles.taskHint}`}>
          {hint}
        </span>
        <span id={`${id}-status`} className={`small muted ${styles.taskStatus}`}>
          {isDone ? "Done" : "To do"}
        </span>
      </div>
      {open === id && <div className={`stack ${styles.taskBody}`}>{body}</div>}
    </li>
  );

  return (
    <section>
      <div className={styles.head}>
        <h2 className="h3">Get ready</h2>
        <p role="status" className="small muted">
          {done === 3 ? "All done" : `${done} of 3 done`}
        </p>
      </div>
      <ul className={`stack ${styles.tasks}`}>
        {task(
          "visa",
          "Check whether you need a visa",
          "Do this first, as it can take weeks",
          ready.visa,
          <>
            <p>
              Rules depend on your passport, so we can’t check for you.{" "}
              <a href={visa.url} target="_blank" rel="noopener noreferrer">
                See {visa.label}
              </a>
              .
            </p>
            <Button onClick={() => complete({ visa: true })}>I’ve checked</Button>
          </>,
        )}
        {task(
          "passport",
          "Add your passport",
          `By ${deadline}`,
          ready.passport,
          <>
            <p className="muted">
              This is a demo. Sample details are filled in, so you don’t need your passport.
            </p>
            <div className="two-up">
              <TextField label="Passport number" readOnly value="X0000000" />
              <TextField label="Expiry date" readOnly value="1 June 2031" />
            </div>
            <Button onClick={() => complete({ passport: true })}>Save passport</Button>
          </>,
        )}
        {task(
          "emergency",
          "Add an emergency contact",
          `By ${deadline}`,
          ready.emergency !== null,
          <>
            <p className="muted">
              Someone who isn’t on the trip. We’d only call them in an emergency.
            </p>
            <div className="two-up">
              <TextField
                label="Their name"
                autoComplete="off"
                error={nameError}
                value={contact.name}
                onChange={(event) => setContact({ ...contact, name: event.target.value })}
              />
              <TextField
                label="Their phone number"
                type="tel"
                autoComplete="off"
                error={phoneError}
                value={contact.phone}
                onChange={(event) => setContact({ ...contact, phone: event.target.value })}
              />
            </div>
            <Button
              onClick={() => {
                if (contact.name.trim() && isInternationalPhone(contact.phone))
                  complete({ emergency: contact });
                else setTried(true);
              }}
            >
              Save contact
            </Button>
          </>,
        )}
      </ul>
    </section>
  );
}

function MeetYourGroup({ people }: { people: { id: string; name: string; text: string }[] }) {
  const { state, update } = useStore();
  const { account } = state;
  const setAccount = (change: Partial<typeof account>) =>
    update({ account: { ...account, ...change } });
  return (
    <section>
      <h2 className="h3">Meet your group</h2>
      <div className={styles.card}>
        <Switch
          label="Show me to the group"
          text="You’ll only see people who’ve chosen to be seen too."
          checked={account.visibleToGroup}
          onChange={(visibleToGroup) => setAccount({ visibleToGroup })}
        />
        {account.visibleToGroup && (
          <div className={`stack ${styles.group}`}>
            <p>
              The group sees you as <strong>{callName(state.contact)}</strong>, with whatever you
              write here. Nothing else.
            </p>
            <TextField
              label={
                <>
                  A line about you <Optional />
                </>
              }
              maxLength={100}
              autoComplete="off"
              value={account.bio}
              onChange={(event) => setAccount({ bio: event.target.value })}
            />
            <h3>Two people have said hello</h3>
            <ul className="stack">
              {people.map((person) => {
                const blocked = account.blocked.includes(person.id);
                return (
                  <li key={person.id}>
                    <p>
                      <strong>{person.name}</strong>
                      <br />
                      {blocked ? "Blocked. You can’t see each other’s profiles." : person.text}
                    </p>
                    <div className={styles.inline}>
                      <Button
                        variant="link"
                        className="small"
                        aria-label={`${blocked ? "Unblock" : "Block"} ${person.name}`}
                        onClick={() =>
                          setAccount({ blocked: toggleItem(account.blocked, person.id) })
                        }
                      >
                        {blocked ? "Unblock" : "Block"}
                      </Button>
                      {!account.reported.includes(person.id) && (
                        <Button
                          variant="link"
                          className="small"
                          aria-label={`Report ${person.name}`}
                          onClick={() => setAccount({ reported: [...account.reported, person.id] })}
                        >
                          Report
                        </Button>
                      )}
                    </div>
                    <p role="status" className="small muted">
                      {account.reported.includes(person.id) && (
                        <>
                          Reported to the <span className="brand">Elsewhere Club</span> team.{" "}
                          {person.name} won’t be told.
                        </>
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function CancelTrip({
  title,
  booking,
  refund,
}: {
  title: string;
  booking: Booking;
  refund: number;
}) {
  const { update } = useStore();
  const [confirming, setConfirming] = useState(false);
  const refundText =
    refund === booking.total
      ? `Cancel today and you’ll get all ${formatEuro(refund)} back.`
      : refund
        ? `Cancel today and you’ll get ${formatEuro(refund)} back, half of what you paid.`
        : "It’s too late for a refund. If you cancel today, you won’t get any money back.";
  return (
    <section>
      <h2 className="h3">Change or cancel</h2>
      <p>
        To change your date or room, email <SupportLink />.
      </p>
      {confirming ? (
        <div style={{ marginTop: "var(--space-4)" }}>
          <Notice tone="error" title={`Cancel ${title}?`} role="group" focusKey="confirm">
            <p>{refundText} Your place will go to someone else.</p>
            <div className={styles.confirm}>
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Keep my trip
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  update({ booking: null, cancelled: { title, refund } });
                  window.scrollTo(0, 0);
                }}
              >
                Cancel my trip
              </Button>
            </div>
          </Notice>
        </div>
      ) : (
        <Button variant="link" onClick={() => setConfirming(true)}>
          Cancel this trip
        </Button>
      )}
    </section>
  );
}
