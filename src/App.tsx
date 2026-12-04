import { findTripBySlug } from "./data/trips.ts";
import { useLocation } from "./lib/router.tsx";
import { Profile, SavedTrips, YourTrip } from "./pages/Account.tsx";
import { Booked } from "./pages/Booked.tsx";
import { Details } from "./pages/Details.tsx";
import { Discover } from "./pages/Discover.tsx";
import { Landing } from "./pages/Landing.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { Pay } from "./pages/Pay.tsx";
import { PhotoCredits } from "./pages/PhotoCredits.tsx";
import { Room } from "./pages/Room.tsx";
import { Trip } from "./pages/Trip.tsx";
import { asBookable } from "./state/guards.tsx";

export function App() {
  const { path } = useLocation();
  switch (path) {
    case "/":
      return <Landing />;
    case "/trips":
      return <Discover />;
    case "/book/room":
      return <Room />;
    case "/book/details":
      return <Details />;
    case "/book/pay":
      return <Pay />;
    case "/booked":
      return <Booked />;
    case "/account":
      return <YourTrip />;
    case "/account/saved":
      return <SavedTrips />;
    case "/account/profile":
      return <Profile />;
    case "/photo-credits":
      return <PhotoCredits />;
  }
  const slug = /^\/trips\/([\w-]+)$/.exec(path)?.[1];
  const trip = slug ? asBookable(findTripBySlug(slug)?.id) : null;
  // The key resets the chosen day and form when one trip page leads to another.
  return trip ? <Trip key={trip.id} trip={trip} /> : <NotFound />;
}
