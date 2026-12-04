import { useRef, useState } from "react";
import {
  extraNightPrice,
  findDeparture,
  getQuote,
  MIN_GROUP,
  partyOptions,
  placesText,
  roomIntro,
  roomOptions,
  withDeparture,
  withParty,
  type Draft,
} from "../domain/booking.ts";
import { departureDates } from "../domain/dates.ts";
import { Checkout } from "../components/Checkout.tsx";
import { Choice, ChoiceGroup, SelectField, Stepper } from "../components/Form.tsx";
import { Notice } from "../components/Notice.tsx";
import { formatEuro, plural } from "../lib/format.ts";
import { navigate, Redirect, usePage } from "../lib/router.tsx";
import { useCheckoutStep, type CheckoutData } from "../state/guards.tsx";
import { useStore } from "../state/store.tsx";
import styles from "./forms.module.css";

export function Room() {
  const { redirect, checkout } = useCheckoutStep("room");
  return redirect ? <Redirect to={redirect} /> : <RoomForm {...checkout!} />;
}

function RoomForm({ trip, draft, departure, dates, quote }: CheckoutData) {
  usePage("Room, step 1 of 3");
  const { update } = useStore();
  const { details } = trip;
  const firstRoom = useRef<HTMLInputElement>(null);
  const [tried, setTried] = useState(false);
  const [notice, setNotice] = useState<"room-cleared" | "group-reduced" | null>(null);
  const change = (next: Draft) => update({ draft: next });

  const isGroup = draft.party === "group";
  const places = plural(departure.placesLeft, "place");

  const dateField = (
    <div>
      <SelectField
        label="Date"
        value={departure.id}
        onChange={(event) => {
          const next = withDeparture(trip, draft, event.target.value);
          setNotice(isGroup && next.groupCount < draft.groupCount ? "group-reduced" : null);
          change(next);
        }}
      >
        {details.departures.map((option) => (
          <option key={option.id} value={option.id} disabled={option.placesLeft === 0}>
            {departureDates(trip, option).label}
            {option.placesLeft === 0 && " (sold out)"}
          </option>
        ))}
      </SelectField>
      <p className={`small muted ${styles.after}`}>{placesText(trip, departure)}</p>
      <p role="status" className="small">
        {draft.arriveEarly && `With your early night, your dates are ${dates.label}.`}
      </p>
    </div>
  );

  return (
    <Checkout
      step={1}
      title="Who’s coming, and which room?"
      back={{ to: `/trips/${trip.slug}?date=${departure.id}`, label: "Back to the trip" }}
      trip={trip}
      subtitle={`${trip.place}. ${details.length}`}
      quote={quote}
      controls={dateField}
      note={`You won’t pay yet. Charged in euros. Flights not included. Full refund if you cancel by ${dates.fullRefundBy} ${dates.fullRefundDate.getUTCFullYear()}.`}
      action={{ label: "Continue" }}
      onSubmit={() => {
        if (getQuote(trip, draft)) navigate("/book/details");
        else {
          setTried(true);
          firstRoom.current?.focus();
        }
      }}
    >
      <div className="stack" style={{ gap: "var(--space-6)" }}>
        <ChoiceGroup legend="Who’s coming?" legendClass="title" columnWidth="11.25rem">
          {partyOptions
            .filter((option) => trip.suits.includes(option.id))
            .map((option) => (
              <Choice
                key={option.id}
                type="radio"
                name="party"
                label={option.label}
                text={option.text}
                checked={draft.party === option.id}
                onChange={() => {
                  const next = withParty(draft, option.id);
                  setTried(false);
                  setNotice(draft.room && !next.room ? "room-cleared" : null);
                  change(next);
                }}
              />
            ))}
        </ChoiceGroup>
        {isGroup && (
          <>
            <Stepper
              label="How many, including you?"
              note={
                notice === "group-reduced"
                  ? `This date has ${places} left, so we’ve changed your group to ${draft.groupCount}.`
                  : `Groups start at ${MIN_GROUP}. This date has ${places} left.`
              }
              value={draft.groupCount}
              min={MIN_GROUP}
              max={findDeparture(trip, draft.departureId).placesLeft}
              onChange={(groupCount) => {
                setNotice(null);
                change({ ...draft, groupCount });
              }}
            />
            <Notice tone="info" title="How booking together works">
              <ol className={styles.numbered}>
                <li>You pay your own share.</li>
                <li>We hold your friends’ places for 48 hours and give you a link to send them.</li>
                <li>They each choose a room and pay.</li>
              </ol>
              <p>
                If someone doesn’t pay in time, we release their place.{" "}
                <strong>Your own booking still stands.</strong>
              </p>
            </Notice>
          </>
        )}
      </div>

      <ChoiceGroup
        legend={
          isGroup
            ? "Choose your own room"
            : draft.party === "two"
              ? "Choose your room"
              : "Choose a room"
        }
        legendClass="title"
        note={
          <>
            <p className="muted">{roomIntro(trip, draft.party)}</p>
            <p role="status" className={`small ${styles.warning}`}>
              {notice === "room-cleared" &&
                !draft.room &&
                "The rooms are different now, so we’ve cleared your choice. Please choose again."}
            </p>
          </>
        }
        error={tried && !draft.room ? "Choose a room to continue." : undefined}
      >
        {roomOptions(trip, draft.party).map((option, index) => (
          <Choice
            key={option.id}
            ref={index === 0 ? firstRoom : undefined}
            type="radio"
            name="room"
            label={option.label}
            text={option.text}
            price={formatEuro(option.price)}
            checked={draft.room === option.id}
            onChange={() => change({ ...draft, room: option.id })}
          />
        ))}
      </ChoiceGroup>

      <ChoiceGroup
        legend={
          <>
            Arrive early? <span className={styles.optional}>(optional)</span>
          </>
        }
        legendClass="title"
      >
        <Choice
          type="checkbox"
          label={details.extraNight.label}
          text={details.extraNight.text}
          price={`+${formatEuro(extraNightPrice(trip, draft.party))}`}
          checked={draft.arriveEarly}
          onChange={(event) => change({ ...draft, arriveEarly: event.target.checked })}
        />
      </ChoiceGroup>
    </Checkout>
  );
}
