import { useEffect, useRef, useState } from "react";
import { trips } from "../data/trips.ts";
import {
  chipKeys,
  choosePlace,
  countryGroups,
  countryName,
  deepestPlace,
  filterLabel,
  filtersToPath,
  filterTrips,
  moodOptions,
  mostLimiting,
  noFilters,
  noTripsInPlace,
  PAGE_SIZE,
  parseFilters,
  selectFilters,
  withoutFilter,
  type FilterKey,
  type Filters,
  type PlaceKey,
} from "../domain/search.ts";
import { BottomBar } from "../components/BottomBar.tsx";
import { Button } from "../components/Button.tsx";
import { SelectField } from "../components/Form.tsx";
import { Icon } from "../components/Icon.tsx";
import { Footer, Shell } from "../components/Shell.tsx";
import { TripCard } from "../components/TripCard.tsx";
import { listNames, plural } from "../lib/format.ts";
import { Link, navigate, useLocation, usePage } from "../lib/router.tsx";
import { useRegions } from "../lib/places.ts";
import { useIsWide } from "../lib/useMediaQuery.ts";
import { toggleItem, useStore } from "../state/store.tsx";
import styles from "./Discover.module.css";

const selects = selectFilters(trips);
const { withTrips, others } = countryGroups(trips);

export function Discover() {
  usePage("Discover trips");
  const { search } = useLocation();
  const { state, update } = useStore();
  const isWide = useIsWide();
  const [panelOpen, setPanelOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const panelTitle = useRef<HTMLHeadingElement>(null);

  const filters = parseFilters(trips, search);
  const found = filterTrips(trips, filters);
  const limiting = found.length ? null : mostLimiting(trips, filters);
  const path = filtersToPath(filters);

  useEffect(() => update({ browsePath: path }), [path, update]);

  // New filters start again from the first batch.
  const [batch, setBatch] = useState({ path, count: PAGE_SIZE });
  const shownCount = batch.path === path ? batch.count : PAGE_SIZE;
  const shown = found.slice(0, shownCount);
  const list = useRef<HTMLUListElement>(null);
  const seeMore = () => {
    setBatch({ path, count: shownCount + PAGE_SIZE });
    // Focus moves to the first new card, so keyboard and screen reader users carry on from there.
    requestAnimationFrame(() => {
      const title = list.current?.children[shownCount]?.querySelector("h3");
      if (!title) return;
      title.tabIndex = -1;
      title.focus();
    });
  };

  // Filters replace the current entry, so Back leaves the list instead of undoing each choice.
  const go = (next: Filters) => navigate(filtersToPath(next), { replace: true });
  const apply = (change: Partial<Filters>) => go({ ...filters, ...change });
  const remove = (key: FilterKey) => go(withoutFilter(filters, key));
  const pick = (key: PlaceKey, value: string) => go(choosePlace(filters, key, value));
  const clear = () => apply(noFilters);

  const regionList = useRegions(filters.country);
  const regions = regionList.status === "ready" ? regionList.regions : [];
  const region = regions.find((item) => item.name === filters.region);
  const cities = region?.cities ?? [];

  // Once a country's list arrives, drop a region or city from the address that isn't in it.
  const unknownRegion = regionList.status === "ready" && filters.region !== "" && !region;
  const unknownCity = region !== undefined && filters.city !== "" && !cities.includes(filters.city);
  useEffect(() => {
    if (unknownRegion) go(withoutFilter(filters, "region"));
    else if (unknownCity) go(withoutFilter(filters, "city"));
  });

  const closePanel = () => {
    setPanelOpen(false);
    requestAnimationFrame(() => opener.current?.focus());
  };

  const nav = state.booking && <Link to="/account">Your trip</Link>;
  const result = found.length ? plural(found.length, "trip") : "No trips match";

  const selectFields = selects.map((filter) => (
    <SelectField
      key={filter.key}
      label={filter.label}
      value={filters[filter.key]}
      onChange={(event) => apply({ [filter.key]: event.target.value })}
    >
      <option value="">{filter.any}</option>
      {filter.options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </SelectField>
  ));

  if (panelOpen && !isWide) {
    return (
      <Shell
        nav={nav}
        after={
          <BottomBar
            label="Results"
            summary={
              <p className="strong" aria-live="polite">
                {result}
              </p>
            }
            action={<Button onClick={closePanel}>{found.length ? "Show trips" : "Go back"}</Button>}
          />
        }
      >
        <div className={`container stack ${styles.panel}`}>
          <div className={styles.panelHead}>
            <h1 ref={panelTitle} tabIndex={-1} className="h1">
              Filters
            </h1>
            <Button variant="link" onClick={clear}>
              Clear
            </Button>
          </div>
          {selectFields}
        </div>
      </Shell>
    );
  }

  const place = deepestPlace(filters);
  const placeName = place ? filterLabel(trips, filters, place) : "";
  const nowhere = noTripsInPlace(trips, filters);
  const placeField = (
    <fieldset className={styles.place}>
      <legend className="strong">Have a place in mind?</legend>
      <SelectField
        label={<span className="small">Country</span>}
        value={filters.country}
        onChange={(event) => pick("country", event.target.value)}
      >
        <option value="">Anywhere</option>
        <optgroup label="Where we have trips">
          {withTrips.map((country) => (
            <option key={country.code} value={country.code}>
              {country.name}
            </option>
          ))}
        </optgroup>
        <optgroup label="Everywhere else">
          {others.map((country) => (
            <option key={country.code} value={country.code}>
              {country.name}
            </option>
          ))}
        </optgroup>
      </SelectField>

      {regionList.status === "loading" && (
        <p className="small muted" role="status">
          Finding places in {countryName(filters.country)}…
        </p>
      )}
      {regionList.status === "failed" && (
        <p className="small" role="status">
          We couldn’t load places in {countryName(filters.country)}.{" "}
          <Button variant="link" onClick={regionList.retry}>
            Try again
          </Button>
        </p>
      )}
      {regions.length > 0 && (
        <SelectField
          label={<span className="small">State or region</span>}
          value={region ? filters.region : ""}
          onChange={(event) => pick("region", event.target.value)}
        >
          <option value="">Anywhere in {countryName(filters.country)}</option>
          {regions.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </SelectField>
      )}
      {cities.length > 0 && (
        <SelectField
          label={<span className="small">City or area</span>}
          value={cities.includes(filters.city) ? filters.city : ""}
          onChange={(event) => pick("city", event.target.value)}
        >
          <option value="">Anywhere in {filters.region}</option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </SelectField>
      )}
    </fieldset>
  );
  const selectCount = selects.filter((filter) => filters[filter.key]).length;

  return (
    <Shell
      nav={nav}
      footer={<Footer note="Concept design. All trips, dates and prices are sample content." />}
    >
      <section className={`${styles.hero} on-dark`}>
        <div className="container">
          <h1 className="h1">What do you feel like doing?</h1>
          <p className="lead">Start with the kind of days you want. The place can come second.</p>
          <div role="group" aria-label="Kind of trip" className={styles.moods}>
            {[{ id: "" as const, label: "Anything" }, ...moodOptions].map((mood) => (
              <button
                key={mood.id}
                type="button"
                aria-pressed={filters.mood === mood.id}
                onClick={() => apply({ mood: mood.id })}
              >
                {mood.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className={`container ${styles.layout}`}>
        {isWide ? (
          <section aria-label="Filters" className={`stack ${styles.filters}`}>
            {placeField}
            {selectFields}
            <Button variant="link" onClick={clear}>
              Clear everything
            </Button>
          </section>
        ) : (
          <div>
            {placeField}
            <Button
              ref={opener}
              variant="secondary"
              full
              className={styles.open}
              onClick={() => {
                setPanelOpen(true);
                requestAnimationFrame(() => {
                  window.scrollTo(0, 0);
                  panelTitle.current?.focus();
                });
              }}
            >
              <Icon name="filters" size={20} />
              {selectCount ? `Filters (${selectCount})` : "Filters"}
            </Button>
          </div>
        )}

        <section aria-label="Trips">
          <div className={styles.status}>
            <div role="status">
              <h2 className="title">{result}</h2>
            </div>
            {chipKeys(filters).map((key) => {
              const label = filterLabel(trips, filters, key);
              return (
                <button
                  key={key}
                  type="button"
                  className={`small strong ${styles.chip}`}
                  aria-label={`Remove filter: ${label}`}
                  onClick={() => remove(key)}
                >
                  {label}
                  <Icon name="close" size={16} stroke={2.5} />
                </button>
              );
            })}
          </div>

          {!found.length && (
            <div className={styles.none}>
              {nowhere ? (
                <>
                  <p className="strong">We don’t have trips in {placeName} yet.</p>
                  <p>
                    {withTrips.length <= 8
                      ? `Right now you’ll find us in ${listNames(withTrips.map((c) => c.name))}.`
                      : `Right now you’ll find us in ${withTrips.length} countries, and more are on the way.`}
                  </p>
                </>
              ) : (
                <p>
                  {limiting
                    ? `Removing ${filterLabel(trips, filters, limiting.key)} would show ${plural(limiting.count, "trip")}.`
                    : "Try clearing your filters and starting with what you feel like doing."}
                </p>
              )}
              <div className={styles.actions}>
                {nowhere ? (
                  <Button onClick={() => remove("country")}>Show trips anywhere</Button>
                ) : (
                  limiting && (
                    <Button onClick={() => remove(limiting.key)}>
                      Remove {filterLabel(trips, filters, limiting.key)}
                    </Button>
                  )
                )}
                <Button variant="secondary" onClick={clear}>
                  Clear everything
                </Button>
              </div>
            </div>
          )}

          <ul ref={list} className={styles.trips}>
            {shown.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                saved={state.savedTrips.includes(trip.id)}
                onToggleSaved={() =>
                  update(({ savedTrips }) => ({ savedTrips: toggleItem(savedTrips, trip.id) }))
                }
              />
            ))}
          </ul>
          {found.length > PAGE_SIZE && (
            <div className={styles.more}>
              <p className="small muted">
                Showing {shown.length} of {found.length}
              </p>
              {shown.length < found.length && (
                <Button variant="secondary" onClick={seeMore}>
                  See more
                </Button>
              )}
            </div>
          )}
          <p className={`small muted ${styles.prices}`}>
            Prices are per person in euros. Flights not included.
          </p>
        </section>
      </div>
    </Shell>
  );
}
