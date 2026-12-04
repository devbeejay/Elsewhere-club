import type { Trip } from "../data/types.ts";
import { priceText } from "../domain/booking.ts";
import { monthName } from "../domain/dates.ts";
import { Link } from "../lib/router.tsx";
import { Icon } from "./Icon.tsx";
import styles from "./TripCard.module.css";

interface TripCardProps {
  trip: Trip;
  saved: boolean;
  onToggleSaved: () => void;
}

export function TripCard({ trip, saved, onToggleSaved }: TripCardProps) {
  return (
    <li className={styles.card}>
      <img
        className={styles.image}
        src={trip.image}
        alt={trip.imageAlt}
        width={800}
        height={600}
        loading="lazy"
      />
      <div className={styles.head}>
        <div>
          <h3 className={`h3 ${styles.title}`}>
            {trip.details ? (
              <Link to={`/trips/${trip.slug}`}>{trip.title}</Link>
            ) : (
              <span>{trip.title}</span>
            )}
          </h3>
          <p className="small muted">{trip.place}</p>
        </div>
        <button
          type="button"
          className={styles.save}
          aria-pressed={saved}
          aria-label={`Save ${trip.title}`}
          onClick={onToggleSaved}
        >
          <Icon name="bookmark" filled={saved} />
        </button>
      </div>
      <div className={`stack ${styles.body}`}>
        <p>{trip.summary}</p>
        <p className="small muted">
          {trip.days} days, {trip.pace} pace, {trip.groupSize}
          <br />
          {trip.months.map(monthName).join(" or ")} 2027
        </p>
        <p className="strong numbers">{priceText(trip.priceFrom)}</p>
        {!trip.details && <p className="small muted">Dates open soon. Save it to find it again.</p>}
      </div>
    </li>
  );
}
