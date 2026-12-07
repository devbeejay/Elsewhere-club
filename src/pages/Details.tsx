import { useState } from "react";
import { needsRoommate } from "../domain/booking.ts";
import {
  genderOptions,
  hasErrors,
  shareWithOptions,
  validateDetails,
  type Contact,
  type DetailsErrors,
} from "../domain/traveller.ts";
import { Checkout } from "../components/Checkout.tsx";
import { Choice, ChoiceGroup, Optional, TextArea, TextField } from "../components/Form.tsx";
import { ErrorSummary } from "../components/Notice.tsx";
import { navigate, Redirect, usePage } from "../lib/router.tsx";
import { useCheckoutStep, type CheckoutData } from "../state/guards.tsx";
import { toggleItem, useStore } from "../state/store.tsx";
import styles from "./forms.module.css";

/** Page order, so the summary lists problems in the order people meet them. */
const fieldOrder: (keyof DetailsErrors)[] = [
  "name",
  "nickname",
  "email",
  "phone",
  "guestName",
  "guestEmail",
  "gender",
  "shareWith",
];

export function Details() {
  const { redirect, checkout } = useCheckoutStep("details");
  return redirect ? <Redirect to={redirect} /> : <DetailsForm {...checkout!} />;
}

function DetailsForm({ trip, draft, dates, quote }: CheckoutData) {
  usePage("Your details, step 2 of 3");
  const { state, update, answers, setAnswers } = useStore();
  const { contact } = state;
  // Nothing is marked wrong until the first try. After that, messages clear as people type.
  const [attempts, setAttempts] = useState(0);
  const errors = attempts ? validateDetails(draft, contact, answers) : {};

  const field = (key: keyof Contact) => ({
    id: key,
    value: contact[key],
    error: errors[key],
    onChange: (event: { target: { value: string } }) =>
      update({ contact: { ...contact, [key]: event.target.value } }),
  });

  return (
    <Checkout
      step={2}
      title="Your details"
      intro="We only ask for what we need to book your place. Passport and emergency contact can wait until after."
      back={{ to: "/book/room", label: "Back to room" }}
      trip={trip}
      subtitle={dates.label}
      quote={quote}
      note={`You won’t pay yet. Charged in euros. Flights not included. Full refund if you cancel by ${dates.fullRefundBy} ${dates.fullRefundDate.getUTCFullYear()}.`}
      action={{ label: "Continue" }}
      onSubmit={() => {
        if (hasErrors(validateDetails(draft, contact, answers))) setAttempts(attempts + 1);
        else navigate("/book/pay");
      }}
    >
      <ErrorSummary
        attempt={attempts}
        errors={fieldOrder.flatMap((id) => (errors[id] ? [{ id, message: errors[id] }] : []))}
      />

      <section className="stack">
        <h2 className="title">About you</h2>
        <div className="two-up">
          <TextField
            label="Full name"
            hint="As it appears on your passport"
            autoComplete="name"
            aria-required
            {...field("name")}
          />
          <TextField
            label={
              <>
                What should we call you? <Optional />
              </>
            }
            hint="The name your group will see"
            autoComplete="nickname"
            {...field("nickname")}
          />
          <TextField
            label="Email"
            type="email"
            hint="We’ll send your booking and a sign-in link here"
            autoComplete="email"
            aria-required
            {...field("email")}
          />
          <TextField
            label="Mobile number"
            type="tel"
            hint="Start with + and your country code"
            autoComplete="tel"
            aria-required
            {...field("phone")}
          />
        </div>
      </section>

      {draft.party === "two" && (
        <section className="stack">
          <h2 className="title">Who’s coming with you</h2>
          <div className="two-up">
            <TextField
              label="Their full name"
              hint="As it appears on their passport"
              autoComplete="off"
              aria-required
              {...field("guestName")}
            />
            <TextField
              label="Their email"
              type="email"
              hint="So they get the trip details too"
              autoComplete="off"
              aria-required
              {...field("guestEmail")}
            />
          </div>
        </section>
      )}

      {needsRoommate(draft) && (
        <section className={`stack ${styles.group}`}>
          <div>
            <h2 className="title">Sharing a room</h2>
            <p>
              We only match people who are comfortable with each other. If nobody matches, the room
              is yours at no extra cost.
            </p>
            <p className="muted">
              We use these answers to match rooms. They never appear on your profile.
            </p>
          </div>
          <ChoiceGroup
            legend="How do you describe yourself?"
            columnWidth="16.25rem"
            error={errors.gender}
          >
            {genderOptions.map((option, index) => (
              <Choice
                key={option.id}
                id={index === 0 ? "gender" : undefined}
                compact
                type="radio"
                name="gender"
                label={option.label}
                checked={answers.gender === option.id}
                onChange={() => setAnswers({ ...answers, gender: option.id })}
              />
            ))}
          </ChoiceGroup>
          <ChoiceGroup
            legend="Who are you comfortable sharing with?"
            note={<p className="small muted">Choose all that apply.</p>}
            columnWidth="11.875rem"
            error={errors.shareWith}
          >
            {shareWithOptions.map((option, index) => (
              <Choice
                key={option.id}
                id={index === 0 ? "shareWith" : undefined}
                compact
                type="checkbox"
                label={option.label}
                checked={answers.shareWith.includes(option.id)}
                onChange={() =>
                  setAnswers({
                    ...answers,
                    shareWith: toggleItem(answers.shareWith, option.id) as typeof answers.shareWith,
                  })
                }
              />
            ))}
          </ChoiceGroup>
        </section>
      )}

      <TextArea
        label={
          <span className="title">
            Food, allergies or access needs <Optional />
          </span>
        }
        hint={`${draft.party === "two" ? "This covers both of you. " : ""}${trip.details.needsHint} Only ${trip.details.host.name} and the trip team will see this.`}
        value={answers.needs}
        onChange={(event) => setAnswers({ ...answers, needs: event.target.value })}
      />
    </Checkout>
  );
}
