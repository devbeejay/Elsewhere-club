import { useState, type ReactNode } from "react";
import { trips } from "../data/trips.ts";
import { priceText } from "../domain/booking.ts";
import { Button, ButtonLink } from "../components/Button.tsx";
import { Optional, Switch, TextField } from "../components/Form.tsx";
import { Icon, type IconName } from "../components/Icon.tsx";
import { ErrorSummary, Notice } from "../components/Notice.tsx";
import { Photo } from "../components/Photo.tsx";
import { Shell, SiteNav } from "../components/Shell.tsx";
import { classes, formatEuro } from "../lib/format.ts";
import { Link, navigate, useLocation, usePage } from "../lib/router.tsx";
import { useIsWide } from "../lib/useMediaQuery.ts";
import { hasErrors, validateContact, type Contact } from "../domain/traveller.ts";
import { describeBooking } from "../state/guards.tsx";
import { toggleItem, useStore, type Account as AccountState } from "../state/store.tsx";
import styles from "./Account.module.css";
import { UpcomingTrip } from "./UpcomingTrip.tsx";

const tabs: { to: string; label: string; icon: IconName }[] = [
  { to: "/account", label: "Your trip", icon: "pace" },
  { to: "/account/saved", label: "Saved", icon: "bookmark" },
  { to: "/account/profile", label: "Profile", icon: "person" },
];

export function AccountLayout({ children }: { children: ReactNode }) {
  const { path } = useLocation();
  const isWide = useIsWide();
  const nav = (
    <nav aria-label="Account" className={styles.nav}>
      {tabs.map((tab) => (
        <Link key={tab.to} to={tab.to} aria-current={path === tab.to ? "page" : undefined}>
          <Icon name={tab.icon} />
          {tab.label}
        </Link>
      ))}
    </nav>
  );
  return (
    <Shell nav={<SiteNav account={false} />} after={!isWide && nav}>
      <div className={`container ${styles.layout}`}>
        {isWide && nav}
        <div className={`stack ${styles.content}`}>{children}</div>
      </div>
    </Shell>
  );
}

export function YourTrip() {
  const { state } = useStore();
  const data = describeBooking(state.booking);
  if (!data) return <NoTrip />;
  return Date.now() > data.dates.endDate.getTime() + 86_400_000 ? (
    <AfterTrip title={data.trip.title} subtitle={`${data.trip.place}, ${data.dates.label}`} />
  ) : (
    <UpcomingTrip {...data} />
  );
}

function NoTrip() {
  usePage("Your account");
  const { cancelled } = useStore().state;
  return (
    <AccountLayout>
      {cancelled && (
        <Notice tone="success" role="status" title={`${cancelled.title} is cancelled`}>
          <p>
            {cancelled.refund
              ? `We’ll return ${formatEuro(cancelled.refund)} to your card.`
              : "This booking was past its refund dates."}
          </p>
        </Notice>
      )}
      <section className={styles.start}>
        <h1 className="h1">Where to next?</h1>
        <p className="lead">You don’t have a trip booked. Start with what you feel like doing.</p>
        <ButtonLink to="/trips">Discover trips</ButtonLink>
      </section>
      <Photo id="boats" className={styles.wideImage} sizes="(min-width: 64rem) 53rem, 100vw" />
    </AccountLayout>
  );
}

function AfterTrip({ title, subtitle }: { title: string; subtitle: string }) {
  usePage("Your account");
  return (
    <AccountLayout>
      <section className={styles.start}>
        <h1 className="h1">Welcome back</h1>
        <p className="lead">
          {title}, {subtitle}
        </p>
        <ButtonLink to="/trips">Discover trips</ButtonLink>
      </section>
    </AccountLayout>
  );
}

export function SavedTrips() {
  usePage("Saved trips");
  const { state, update } = useStore();
  const saved = trips.filter((trip) => state.savedTrips.includes(trip.id));
  return (
    <AccountLayout>
      <section>
        <h1 className="h1">Saved trips</h1>
        {!saved.length && <p>Nothing saved yet. Use the bookmark on any trip to keep it here.</p>}
        <ul className={styles.saved}>
          {saved.map((trip) => (
            <li key={trip.id}>
              <Photo id={trip.photo} decorative sizes="(min-width: 48rem) 20rem, 7.5rem" />
              <div>
                <h2 className="h3">
                  {trip.details ? <Link to={`/trips/${trip.slug}`}>{trip.title}</Link> : trip.title}
                </h2>
                <p className="small muted">{trip.place}</p>
                <p className="strong">{priceText(trip.priceFrom)}</p>
                <Button
                  variant="link"
                  aria-label={`Remove ${trip.title} from saved trips`}
                  onClick={() => update({ savedTrips: toggleItem(state.savedTrips, trip.id) })}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <ButtonLink to="/trips">Discover trips</ButtonLink>
      </section>
    </AccountLayout>
  );
}

export function Profile() {
  usePage("Profile and privacy");
  const { state, update, reset } = useStore();
  const { account } = state;
  // Edits stay here until they're saved, so a half-typed email never reaches a booking.
  const [draft, setDraft] = useState(state.contact);
  const [attempts, setAttempts] = useState(0);
  const [saved, setSaved] = useState(false);
  const errors = attempts ? validateContact(draft) : {};

  const field = (key: keyof Contact & ("name" | "nickname" | "email" | "phone")) => ({
    id: key,
    value: draft[key],
    error: errors[key],
    onChange: (event: { target: { value: string } }) => {
      setSaved(false);
      setDraft({ ...draft, [key]: event.target.value });
    },
  });
  const setAccount = (change: Partial<AccountState>) =>
    update({ account: { ...account, ...change } });

  return (
    <AccountLayout>
      <h1 className="h1">Profile and privacy</h1>
      <form
        noValidate
        className={`stack ${styles.settings}`}
        onSubmit={(event) => {
          event.preventDefault();
          const invalid = hasErrors(validateContact(draft));
          setAttempts(invalid ? attempts + 1 : 0);
          setSaved(!invalid);
          if (!invalid) update({ contact: draft });
        }}
      >
        <h2 className="title">Your details</h2>
        <ErrorSummary
          attempt={attempts}
          errors={(["name", "email", "phone"] as const).flatMap((id) =>
            errors[id] ? [{ id, message: errors[id] }] : [],
          )}
        />
        <div className="two-up">
          <TextField label="Full name" autoComplete="name" aria-required {...field("name")} />
          <TextField
            label={
              <>
                What should we call you? <Optional />
              </>
            }
            autoComplete="nickname"
            {...field("nickname")}
          />
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            aria-required
            {...field("email")}
          />
          <TextField
            label="Mobile number"
            type="tel"
            autoComplete="tel"
            aria-required
            {...field("phone")}
          />
        </div>
        <Button type="submit">Save changes</Button>
        <p role="status" className={classes("small", styles.success)}>
          {saved && "Changes saved."}
        </p>
      </form>

      <section className={`stack ${styles.settings}`}>
        <h2 className="title">Who sees what</h2>
        <Switch
          label="Show me to my group"
          text="Your name and the line you wrote. Nothing else."
          checked={account.visibleToGroup}
          onChange={(visibleToGroup) => setAccount({ visibleToGroup })}
        />
        <div>
          <p className="strong">Room-sharing answers and health needs</p>
          <p className="muted">Only used to plan your trip. Other travellers never see them.</p>
        </div>
        <div>
          <p className="strong">Card details</p>
          <p className="muted">We don’t keep them. You’ll enter a card each time you book.</p>
        </div>
      </section>

      <section className={`stack ${styles.settings}`}>
        <h2 className="title">Emails</h2>
        <Switch
          label="Trip reminders"
          text="Deadlines and things to prepare."
          checked={account.reminders}
          onChange={(reminders) => setAccount({ reminders })}
        />
        <Switch
          label="New trips"
          text="About once a month."
          checked={account.news}
          onChange={(news) => setAccount({ news })}
        />
        <Button
          variant="link"
          onClick={() => {
            reset();
            navigate("/");
          }}
        >
          Sign out
        </Button>
      </section>
    </AccountLayout>
  );
}
