import { useEffect, useRef, useState } from "react";
import { roomNote } from "../domain/booking.ts";
import { Button, ButtonLink } from "../components/Button.tsx";
import { Checkout } from "../components/Checkout.tsx";
import { Choice, TextField } from "../components/Form.tsx";
import { Notice } from "../components/Notice.tsx";
import { formatEuro, numberWord } from "../lib/format.ts";
import { Link, Redirect, useNavigationLock, usePage } from "../lib/router.tsx";
import { takePayment } from "../services/payments.ts";
import { useCheckoutStep, type CheckoutData } from "../state/guards.tsx";
import { useStore } from "../state/store.tsx";
import styles from "./forms.module.css";

const HOLD_MS = 48 * 60 * 60 * 1000;
const reference = () => `EC-${Math.floor(1000 + Math.random() * 9000)}`;

export function Pay() {
  const { redirect, checkout } = useCheckoutStep("pay");
  return redirect ? <Redirect to={redirect} /> : <PayForm {...checkout!} />;
}

function PayForm({ trip, draft, dates, quote }: CheckoutData) {
  usePage("Review and pay, step 3 of 3");
  const { state, update } = useStore();
  const { contact, pendingPayment } = state;
  const total = quote!.total;
  const busy = pendingPayment !== null;
  const agreeInput = useRef<HTMLInputElement>(null);
  const [agreed, setAgreed] = useState(busy);
  const [tried, setTried] = useState(false);
  const [problem, setProblem] = useState<{ kind: "declined" | "sold-out"; attempt: number } | null>(
    null,
  );
  const agreeError = tried && !agreed;

  useNavigationLock(busy);

  // Driven by the stored key, so a refresh during payment picks up the same request.
  useEffect(() => {
    if (!pendingPayment) return;
    let ignore = false;
    takePayment({ key: pendingPayment, amount: total }).then((result) => {
      if (ignore) return;
      if (result === "paid") {
        update({
          pendingPayment: null,
          draft: null,
          cancelled: null,
          booking: {
            reference: reference(),
            draft,
            total,
            holdUntil: Date.now() + HOLD_MS,
            ready: { visa: false, passport: false, emergency: null },
          },
        });
      } else {
        update({ pendingPayment: null });
        setProblem((previous) => ({ kind: result, attempt: (previous?.attempt ?? 0) + 1 }));
      }
    });
    return () => {
      ignore = true;
    };
  }, [pendingPayment, total, draft, update]);

  const soldOut = problem?.kind === "sold-out";
  const waitKey = `${trip.id}:${draft.departureId}`;
  const waiting = Boolean(state.waitlist[waitKey]);

  const change = (to: string, what: string) => (
    <dd className={styles.change}>
      {!busy && (
        <Link to={to} aria-label={`Change ${what}`}>
          Change
        </Link>
      )}
    </dd>
  );

  return (
    <Checkout
      step={3}
      title="Review and pay"
      back={busy ? null : { to: "/book/details", label: "Back to your details" }}
      trip={trip}
      subtitle={dates.label}
      quote={quote}
      note={
        busy
          ? "Please keep this page open while we take your payment."
          : "Charged in euros. Your bank may add a fee if your card uses another currency. Flights not included."
      }
      action={
        soldOut
          ? undefined
          : {
              busy,
              label: busy
                ? "Processing payment…"
                : problem
                  ? "Try again"
                  : `Pay ${formatEuro(total)}`,
            }
      }
      onSubmit={() => {
        if (!agreed) {
          setTried(true);
          agreeInput.current?.focus();
          return;
        }
        update({ pendingPayment: crypto.randomUUID() });
      }}
    >
      {problem?.kind === "declined" && !busy && (
        <Notice
          tone="error"
          title="Your bank declined the payment"
          role="group"
          focusKey={problem.attempt}
        >
          <p>
            You haven’t been charged, and your details are saved. Try again or use another card.
          </p>
        </Notice>
      )}

      {soldOut ? (
        <Notice
          tone="warning"
          title="The last place has just been booked"
          role="group"
          focusKey={problem.attempt}
        >
          <p>
            You haven’t been charged. You can choose another date, or join the waitlist and we’ll
            email you if a place opens on {dates.tripRange}.
          </p>
          <div className={styles.actions}>
            <ButtonLink to="/book/room">Choose another date</ButtonLink>
            <Button
              variant="secondary"
              onClick={() =>
                update(({ waitlist: { [waitKey]: email, ...rest } }) => ({
                  waitlist: email ? rest : { ...rest, [waitKey]: contact.email },
                }))
              }
            >
              {waiting ? "Leave the waitlist" : "Join the waitlist"}
            </Button>
          </div>
          <p role="status" className="small">
            {waiting && `You’re on the waitlist. We’ll email ${contact.email}.`}
          </p>
        </Notice>
      ) : (
        <>
          <section>
            <h2 className="title">Check your booking</h2>
            <dl className={styles.review}>
              <div>
                <dt>Trip</dt>
                {change("/book/room", "trip date")}
                <dd className={styles.answer}>
                  <strong>{trip.title}</strong>
                  <br />
                  {dates.label}
                </dd>
              </div>
              <div>
                <dt>Room</dt>
                {change("/book/room", "room")}
                <dd className={styles.answer}>
                  <strong>{quote!.room.label}</strong>
                  <br />
                  {roomNote(draft)}
                </dd>
              </div>
              <div>
                <dt>Traveller</dt>
                {change("/book/details", "traveller details")}
                <dd className={styles.answer}>
                  <strong>
                    {contact.name}
                    {draft.party === "two" && ` and ${contact.guestName}`}
                  </strong>
                  <br />
                  {contact.email}
                </dd>
              </div>
            </dl>
          </section>

          <Notice tone="info" title="If plans change">
            <dl className={styles.refunds}>
              <div>
                <dt>Cancel by {dates.fullRefundBy}</dt>
                <dd>Full refund</dd>
              </div>
              <div>
                <dt>Cancel by {dates.halfRefundBy}</dt>
                <dd>Half refund</dd>
              </div>
              <div>
                <dt>After {dates.halfRefundBy}</dt>
                <dd>No refund</dd>
              </div>
            </dl>
            <p>
              If fewer than {numberWord(trip.details.minimumPeople)} people book by{" "}
              {dates.fullRefundBy}, we’ll cancel the trip and refund you in full. Wait until then to
              book flights.
            </p>
          </Notice>

          <section>
            <h2 className="title">Pay by card</h2>
            <p className="muted">
              This is a demo. The test card is filled in, and no money is taken.
            </p>
            <div className={styles.card}>
              <TextField
                label="Card number"
                readOnly
                value="4242 4242 4242 4242"
                autoComplete="off"
              />
              <TextField label="Name on card" readOnly value={contact.name} autoComplete="off" />
              <TextField label="Expiry date" readOnly value="12 / 30" autoComplete="off" />
              <TextField label="Security code" readOnly value="123" autoComplete="off" />
            </div>
            <Choice
              ref={agreeInput}
              compact
              type="checkbox"
              label="I understand when I can get a refund"
              checked={agreed}
              disabled={busy}
              aria-invalid={agreeError || undefined}
              aria-describedby={agreeError ? "agree-error" : undefined}
              onChange={(event) => setAgreed(event.target.checked)}
            />
            {agreeError && (
              <p id="agree-error" role="alert" className={`small ${styles.error}`}>
                Tick the box to confirm you understand the refund dates.
              </p>
            )}
          </section>
        </>
      )}
    </Checkout>
  );
}
