import { useState, type ReactNode } from "react";
import type { BookableTrip } from "../data/types.ts";
import type { Quote } from "../domain/booking.ts";
import { classes, formatEuro } from "../lib/format.ts";
import { Link } from "../lib/router.tsx";
import { useIsWide } from "../lib/useMediaQuery.ts";
import { BottomBar } from "./BottomBar.tsx";
import { Button } from "./Button.tsx";
import { Icon } from "./Icon.tsx";
import { Photo } from "./Photo.tsx";
import { Shell } from "./Shell.tsx";
import styles from "./Checkout.module.css";

const steps = ["Room", "Your details", "Review and pay"];

interface CheckoutProps {
  step: 1 | 2 | 3;
  title: string;
  intro?: string;
  back: { to: string; label: string } | null;
  trip: BookableTrip;
  subtitle: string;
  quote: Quote | null;
  /** The date control sits in the panel on wide screens, and above the form on small ones. */
  controls?: ReactNode;
  /** Shown under the price. */
  note: string;
  /** Leave out when there is nothing left to do on this step. */
  action?: { label: string; busy?: boolean };
  onSubmit: () => void;
  children: ReactNode;
}

function Lines({ quote }: { quote: Quote }) {
  return quote.lines.map((line) => (
    <div key={line.label} className="row">
      <dt>{line.label}</dt>
      <dd className="strong">{formatEuro(line.amount)}</dd>
    </div>
  ));
}

export function TripSummary({ trip, subtitle }: { trip: BookableTrip; subtitle: string }) {
  return (
    <div className={styles.trip}>
      <Photo id={trip.photo} decorative sizes="6rem" />
      <div>
        <h2 className="h3">{trip.title}</h2>
        <p className="small muted">{subtitle}</p>
      </div>
    </div>
  );
}

/** The frame for all three booking steps: progress, form, price and one main action. */
export function Checkout({
  step,
  title,
  intro,
  back,
  trip,
  subtitle,
  quote,
  controls,
  note,
  action,
  onSubmit,
  children,
}: CheckoutProps) {
  const isWide = useIsWide();
  const [open, setOpen] = useState(false);
  const total = quote ? formatEuro(quote.total) : "Choose a room";

  const submit = action && (
    <Button type="submit" full={isWide} busy={action.busy}>
      <span aria-live="polite">{action.label}</span>
    </Button>
  );

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!action?.busy) onSubmit();
      }}
    >
      <Shell
        after={
          !isWide &&
          submit && (
            <BottomBar
              label="Price"
              details={
                open &&
                !action.busy && (
                  <div className={`stack ${styles.barDetails}`}>
                    {quote && (
                      <dl className="stack numbers">
                        <Lines quote={quote} />
                      </dl>
                    )}
                    <p className="small muted">{note}</p>
                  </div>
                )
              }
              summary={
                <>
                  <p className="strong numbers" aria-live="polite">
                    {quote?.totalLabel} {total}
                  </p>
                  {action.busy ? (
                    <p className="small muted">{note}</p>
                  ) : (
                    <Button
                      variant="link"
                      className="small"
                      aria-expanded={open}
                      onClick={() => setOpen(!open)}
                    >
                      {open ? "Hide details" : "Show details"}
                    </Button>
                  )}
                </>
              }
              action={submit}
            />
          )
        }
      >
        <div className={`container ${styles.page}`}>
          {back && (
            <Link to={back.to} className={styles.back}>
              <Icon name="back" size={20} />
              {back.label}
            </Link>
          )}
          <div className={styles.columns}>
            <div className={`stack ${styles.main}`}>
              <div>
                <ol aria-label="Booking steps" className={`small ${styles.steps}`}>
                  {steps.map((label, index) => (
                    <li
                      key={label}
                      aria-current={index + 1 === step ? "step" : undefined}
                      className={classes(styles.step, index < step && styles.reached)}
                    >
                      {label}
                      {/* The filled dot shows it; the words are for screen readers. */}
                      {index + 1 < step && <span className="visually-hidden">, done</span>}
                    </li>
                  ))}
                </ol>
                <h1 className="h1">{title}</h1>
                {intro && <p className={`muted ${styles.intro}`}>{intro}</p>}
              </div>
              {!isWide && controls && (
                <div className="stack">
                  <TripSummary trip={trip} subtitle={subtitle} />
                  {controls}
                </div>
              )}
              {children}
            </div>
            {isWide && (
              <aside aria-label="Your trip and price" className={styles.panel}>
                <TripSummary trip={trip} subtitle={subtitle} />
                {controls && <div className={styles.lines}>{controls}</div>}
                <dl className={`numbers ${styles.lines} stack`}>
                  {quote && <Lines quote={quote} />}
                </dl>
                <p aria-live="polite" className={`row title numbers ${styles.total}`}>
                  <span>{quote?.totalLabel ?? "Total"}</span> <span>{total}</span>
                </p>
                {submit}
                <p className={`small muted ${styles.note}`}>{note}</p>
              </aside>
            )}
          </div>
        </div>
      </Shell>
    </form>
  );
}
