import { useEffect, useRef, useState } from "react";
import { trips } from "../data/trips.ts";
import {
  activeKeys,
  filterLabel,
  filtersToPath,
  filterTrips,
  moodOptions,
  mostLimiting,
  noFilters,
  parseFilters,
  selectFilters,
  type Filters,
} from "../domain/search.ts";
import { BottomBar } from "../components/BottomBar.tsx";
import { Button } from "../components/Button.tsx";
import { SelectField, TextField } from "../components/Form.tsx";
import { Icon } from "../components/Icon.tsx";
import { Footer, Shell } from "../components/Shell.tsx";
import { TripCard } from "../components/TripCard.tsx";
import { plural } from "../lib/format.ts";
import { Link, navigate, useLocation, usePage } from "../lib/router.tsx";
import { useIsWide } from "../lib/useMediaQuery.ts";
import { toggleItem, useStore } from "../state/store.tsx";
import styles from "./Discover.module.css";

const selects = selectFilters(trips);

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

  // Filters replace the current entry, so Back leaves the list instead of undoing each choice.
  const apply = (change: Partial<Filters>) =>
    navigate(filtersToPath({ ...filters, ...change }), { replace: true });
  const clear = () => apply(noFilters);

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

  const placeField = (
    <TextField
      type="search"
      label="Have a place in mind?"
      placeholder="Country or region"
      autoComplete="off"
      value={filters.place}
      onChange={(event) => apply({ place: event.target.value })}
    />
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
            {activeKeys(filters)
              .filter((key) => key !== "mood")
              .map((key) => {
                const label = filterLabel(trips, filters, key);
                return (
                  <button
                    key={key}
                    type="button"
                    className={`small strong ${styles.chip}`}
                    aria-label={`Remove filter: ${label}`}
                    onClick={() => apply({ [key]: "" })}
                  >
                    {label}
                    <Icon name="close" size={16} stroke={2.5} />
                  </button>
                );
              })}
          </div>

          {!found.length && (
            <div className={styles.none}>
              <p>
                {limiting
                  ? `Removing ${filterLabel(trips, filters, limiting.key)} would show ${plural(limiting.count, "trip")}.`
                  : "Try clearing your filters and starting with what you feel like doing."}
              </p>
              <div className={styles.actions}>
                {limiting && (
                  <Button onClick={() => apply({ [limiting.key]: "" })}>
                    Remove {filterLabel(trips, filters, limiting.key)}
                  </Button>
                )}
                <Button variant="secondary" onClick={clear}>
                  Clear everything
                </Button>
              </div>
            </div>
          )}

          <ul className={styles.trips}>
            {found.map((trip) => (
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
          <p className={`small muted ${styles.prices}`}>
            Prices are per person in euros. Flights not included.
          </p>
        </section>
      </div>
    </Shell>
  );
}
