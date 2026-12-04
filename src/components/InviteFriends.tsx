import { formatDeadline } from "../domain/dates.ts";
import type { Booking } from "../state/store.tsx";
import styles from "./InviteFriends.module.css";
import { Notice } from "./Notice.tsx";

export function InviteFriends({ booking }: { booking: Booking }) {
  if (booking.draft.party !== "group") return null;
  const expired = Date.now() > booking.holdUntil;
  return (
    <Notice tone="info" title="Invite your friends">
      {expired ? (
        <p>The 48-hour hold has ended. Your friends can still book if places are left.</p>
      ) : (
        <p>
          We’re holding {booking.draft.groupCount - 1} places until{" "}
          <strong>{formatDeadline(booking.holdUntil)}</strong>. Send your friends this link so they
          can choose a room and pay.
        </p>
      )}
      <p className={styles.invite}>elsewhere.example/join/{booking.reference}</p>
      <p>Any places they don’t book by then are released. Yours is safe.</p>
    </Notice>
  );
}
