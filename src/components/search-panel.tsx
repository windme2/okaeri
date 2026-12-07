"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftRight, BedDouble, CalendarRange, Calendar, Car, History, Plane, Search, SlidersHorizontal, Sparkles, Star, Ticket, Users, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { findDeals, sortDeals, type Deal, type SearchQuery, type SearchResult, type SearchTab, type SortKey } from "@/lib/deals";
import { placeImage } from "@/lib/places";
import { onSearchRequest } from "@/lib/search-bus";
import { useBooking } from "./booking";
import { DatePicker, DateRangePicker, fromISO } from "./date-picker";
import { PlaceInput, Select } from "./fields";
import { Money, useRecentSearches, type RecentSearch } from "./prefs";

const TABS: { id: SearchTab; icon: typeof Plane }[] = [
  { id: "Flights", icon: Plane },
  { id: "Hotels", icon: BedDouble },
  { id: "Cars", icon: Car },
  { id: "Experiences", icon: Ticket },
];

type Field =
  | { kind: "place"; key: string; label: string; placeholder: string }
  | { kind: "range"; start: string; end: string; label: string; startLabel: string; endLabel: string }
  | { kind: "date"; key: string; label: string }
  | { kind: "select"; key: string; label: string; options: string[]; icon: typeof Users };

/*
 * Each tab starts on its own destination so the form doesn't look the same everywhere,
 * but the trip dates ("start"/"end") are shared, and once the visitor picks a destination
 * in any tab, every tab follows it (see DEST_KEYS).
 */
const FIELDS: Record<SearchTab, Field[]> = {
  Flights: [
    { kind: "place", key: "from", label: "From", placeholder: "City or airport" },
    { kind: "place", key: "to", label: "To", placeholder: "Where to?" },
    { kind: "range", start: "start", end: "end", label: "Travel dates", startLabel: "Depart", endLabel: "Return" },
    { kind: "select", key: "travelers", label: "Travelers", options: ["1 Adult", "2 Adults", "2 Adults, 1 Child", "Family (4)"], icon: Users },
  ],
  Hotels: [
    { kind: "place", key: "city", label: "Destination", placeholder: "City or area" },
    { kind: "range", start: "start", end: "end", label: "Stay dates", startLabel: "Check-in", endLabel: "Check-out" },
    { kind: "select", key: "guests", label: "Guests", options: ["1 Guest · 1 Room", "2 Guests · 1 Room", "4 Guests · 2 Rooms"], icon: Users },
  ],
  Cars: [
    { kind: "place", key: "pickup", label: "Pick-up", placeholder: "City or airport" },
    { kind: "place", key: "dropoff", label: "Drop-off", placeholder: "Same as pick-up" },
    { kind: "range", start: "start", end: "end", label: "Rental dates", startLabel: "Pick-up", endLabel: "Drop-off" },
    { kind: "select", key: "car", label: "Car type", options: ["Any", "Compact", "SUV", "Convertible", "Electric"], icon: Car },
  ],
  Experiences: [
    { kind: "place", key: "where", label: "Destination", placeholder: "Where are you going?" },
    { kind: "date", key: "start", label: "Date" },
    { kind: "select", key: "type", label: "Type", options: ["All experiences", "Food & drink", "Outdoor", "Culture & history", "Wellness"], icon: Sparkles },
  ],
};

/** Destination field of each tab: Flights' "To", Hotels' city, Cars' pick-up, Experiences' destination. */
const DEST_KEYS = ["to", "city", "pickup", "where"];

/** Copy a chosen destination to every tab's destination field. */
function followDestination(v: Record<string, string>, key: string) {
  const id = v[key];
  return id && DEST_KEYS.includes(key) ? { ...v, ...Object.fromEntries(DEST_KEYS.map((k) => [k, id])) } : v;
}

// all picked from the cities the destination dropdown suggests first
const DEFAULTS: Record<string, string> = {
  from: "bkk",
  to: "tyo",
  city: "kyo",
  pickup: "cnx",
  where: "hkt",
  travelers: "2 Adults",
  guests: "2 Guests · 1 Room",
  car: "Any",
  type: "All experiences",
};

/** The value keys a tab's form uses, so a recent search stores only what it needs. */
const keysOf = (tab: SearchTab) =>
  FIELDS[tab].flatMap((f) => (f.kind === "range" ? [f.start, f.end] : [f.key]));

const SORTS: Record<SearchTab, { key: SortKey; label: string }[]> = {
  Flights: [
    { key: "best", label: "Best" },
    { key: "price", label: "Cheapest" },
    { key: "fast", label: "Fastest" },
  ],
  Hotels: [
    { key: "best", label: "Best" },
    { key: "price", label: "Cheapest" },
    { key: "rating", label: "Top rated" },
  ],
  Cars: [
    { key: "best", label: "Best" },
    { key: "price", label: "Cheapest" },
    { key: "rating", label: "Top rated" },
  ],
  Experiences: [
    { key: "best", label: "Best" },
    { key: "price", label: "Cheapest" },
    { key: "rating", label: "Top rated" },
  ],
};

function buildQuery(tab: SearchTab, v: Record<string, string>): SearchQuery {
  const start = v.start || undefined;
  const end = v.end || undefined;
  switch (tab) {
    case "Flights":
      return { tab, from: v.from, to: v.to, start, end, option: v.travelers };
    case "Hotels":
      return { tab, place: v.city, start, end, option: v.guests };
    case "Cars":
      return { tab, place: v.pickup, dropoff: v.dropoff || undefined, start, end, option: v.car };
    case "Experiences":
      return { tab, place: v.where, start, option: v.type };
  }
}

/** "2 Adults, 1 Child" → 3, "Family (4)" → 4 */
const partySize = (s = "") => (s.match(/\d+/g) ?? ["1"]).map(Number).reduce((a, b) => a + b, 0) || 1;

const ease = [0.16, 1, 0.3, 1] as const;

type SearchSuccess = { query: SearchQuery; result: SearchResult; travelers: number };
type Outcome = SearchSuccess | { error: string };

export function SearchPanel() {
  const [tab, setTab] = useState<SearchTab>("Flights");
  const [values, setValues] = useState<Record<string, string>>(DEFAULTS);
  const [swapTurns, setSwapTurns] = useState(0);
  const [searching, setSearching] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [sort, setSort] = useState<SortKey>("best");

  const recent = useRecentSearches();
  const pendingSearch = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(pendingSearch.current), []);

  const set = (k: string, v: string) =>
    setValues((p) => {
      const next = followDestination({ ...p, [k]: v }, k);
      // Experiences moves only the start date; drop a return date that now comes before it
      if (k === "start" && next.end && v && next.end <= v) next.end = "";
      return next;
    });

  const swap = () => {
    setSwapTurns((t) => t + 1);
    setValues((p) => ({ ...p, from: p.to, to: p.from }));
  };

  const rootRef = useRef<HTMLDivElement>(null);

  const runSearch = (t: SearchTab, v: Record<string, string>, savedTravelers?: number) => {
    clearTimeout(pendingSearch.current);
    const query = buildQuery(t, v);
    const result = findDeals(query);
    // The hotel option lists guests first and rooms second.
    const travelers = t === "Hotels" ? Number.parseInt(v.guests, 10) || 1 : savedTravelers ?? partySize(v.travelers);
    setOutcome(null);
    setSearching(true);
    pendingSearch.current = setTimeout(() => {
      setSearching(false);
      setSort("best");
      setOutcome(typeof result === "string" ? { error: result } : { query, result, travelers });
      if (typeof result !== "string") {
        const saved = Object.fromEntries(keysOf(t).flatMap((k) => (v[k] ? [[k, v[k]]] : [])));
        recent.add({ tab: t, values: saved, label: result.summary, travelers });
      }
    }, 700);
  };

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(tab, values);
  };

  /** Fill in the form and search: used by recent searches and by other sections (the destinations map). */
  const fillAndSearch = (t: SearchTab, v: Record<string, string>, travelers?: number) => {
    const key = DEST_KEYS.find((k) => v[k]);
    const next = key ? followDestination({ ...values, ...v }, key) : { ...values, ...v };
    setValues(next);
    setTab(t);
    runSearch(t, next, travelers);
    setSwapTurns((n) => n + 2); // remount place inputs so their text matches; even count keeps the swap icon still
  };

  const replaySearch = (entry: RecentSearch) => {
    const restored = Object.fromEntries(keysOf(entry.tab).map((key) => [key, entry.values[key] ?? ""]));
    // Experiences stores one date. Keep a shared end date only if it still follows it.
    if (entry.tab === "Experiences" && (!restored.start || values.end <= restored.start)) restored.end = "";
    fillAndSearch(entry.tab, restored, entry.travelers);
  };

  const latest = useRef(fillAndSearch);
  useEffect(() => {
    latest.current = fillAndSearch;
  });
  useEffect(
    () =>
      onSearchRequest(({ tab: t, values: v }) => {
        latest.current(t, v);
        rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }),
    [],
  );

  const fields = FIELDS[tab];
  const rangeWidth = tab === "Flights" ? "lg:flex-[1.1]" : "lg:flex-[1.3]";

  return (
    <motion.div
      ref={rootRef}
      className="scroll-mt-28"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 1.1, ease }}
    >
      <div className="w-full sm:w-fit">
        <div className="grid grid-cols-4 gap-0.5 rounded-t-3xl bg-white/80 px-1 pt-2 backdrop-blur-xl min-[360px]:gap-1 min-[360px]:px-2 sm:flex">
          {TABS.map(({ id, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id === tab) return;
                clearTimeout(pendingSearch.current);
                setSearching(false);
                setTab(id);
                setOutcome(null);
              }}
              aria-pressed={tab === id}
              className={`relative flex flex-col items-center gap-1 rounded-t-2xl py-2.5 text-[11px] font-semibold transition-colors min-[360px]:px-1 sm:flex-row sm:gap-2 sm:px-6 sm:py-3 sm:text-sm ${
                tab === id ? "text-brand-700" : "text-slate-500 hover:text-ink"
              }`}
            >
              {tab === id && (
                <motion.span
                  layoutId="search-tab"
                  className="absolute inset-0 rounded-t-2xl bg-white"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                />
              )}
              <Icon aria-hidden className="relative size-4" />
              <span className="relative">{id}</span>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={search} className="relative rounded-3xl rounded-t-none bg-white p-4 shadow-lift sm:rounded-tr-3xl ring-1 ring-brand-100/60 sm:p-5">
        {/* only the fields change with the tab; the Search button stays put */}
        <div className="relative z-20 flex flex-col gap-3 lg:flex-row lg:items-stretch">
          <div className="relative min-w-0 lg:flex-1">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease }}
                className="grid gap-3 md:grid-cols-2 lg:flex lg:items-stretch"
              >
                {fields.map((f, i) => (
                  <div key={f.kind === "range" ? f.start : f.key} className={`relative min-w-0 ${f.kind === "range" ? rangeWidth : "lg:flex-1"}`}>
                    <FieldBox field={f} values={values} set={set} swapTurns={swapTurns} />
                    {tab === "Flights" && i === 0 && (
                      <motion.button
                        type="button"
                        onClick={swap}
                        animate={{ rotate: swapTurns * 180 }}
                        transition={{ type: "spring", stiffness: 260, damping: 18 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="absolute -bottom-5 left-1/2 z-10 grid size-9 -translate-x-1/2 place-items-center rounded-full bg-white text-brand-600 shadow-md ring-1 ring-brand-100 md:bottom-auto md:left-full md:top-1/2 md:ml-1.5 md:-translate-y-1/2"
                        aria-label="Swap origin and destination"
                      >
                        <ArrowLeftRight className="size-4" />
                      </motion.button>
                    )}
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            disabled={searching}
            className="flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-8 font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-700 disabled:cursor-wait lg:h-auto"
          >
            <span className="grid size-5 place-items-center">
              {searching ? (
                <motion.span
                  className="size-5 rounded-full border-2 border-white/40 border-t-white"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                />
              ) : (
                <Search className="size-4" />
              )}
            </span>
            {/* both labels share one grid cell, so the button keeps the longer one's width and the fields don't shift */}
            <span className="grid text-left">
              <span className={`col-start-1 row-start-1 ${searching ? "invisible" : ""}`}>Search</span>
              <span className={`col-start-1 row-start-1 ${searching ? "" : "invisible"}`}>Searching…</span>
            </span>
          </motion.button>
        </div>

        <AnimatePresence initial={false}>
          {!outcome && !searching && recent.list.length > 0 && (
            <motion.div
              key="recent"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease }}
              className="overflow-hidden"
            >
              <RecentSearches list={recent.list} onPick={replaySearch} onRemove={recent.remove} onClear={recent.clear} />
            </motion.div>
          )}
          {outcome && (
            <motion.div
              key={"error" in outcome ? "error" : JSON.stringify(outcome.query)}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.45, ease }}
              className="overflow-hidden"
            >
              {"error" in outcome ? (
                <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{outcome.error}</p>
              ) : (
                <Results outcome={outcome} sort={sort} setSort={setSort} onClose={() => setOutcome(null)} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </motion.div>
  );
}

function FieldBox({
  field,
  values,
  set,
  swapTurns,
}: {
  field: Field;
  values: Record<string, string>;
  set: (k: string, v: string) => void;
  swapTurns: number;
}) {
  const box =
    "group flex h-full flex-col justify-center rounded-2xl border border-slate-200/80 bg-mist/60 px-4 py-3 transition hover:border-brand-200 focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-100";
  const label = <span className="text-xs font-medium text-slate-500">{field.label}</span>;
  const text = "text-sm font-semibold text-ink";
  const origin = field.kind === "place" && field.key === "from";
  const destination = field.kind === "place" && field.key === "to";

  return (
    <div className={`${box} ${origin ? "md:pr-6" : ""} ${destination ? "md:pl-6" : ""}`}>
      {label}
      <div className="mt-1 flex items-center gap-2">
        {field.kind === "place" && (
          // remount on swap so the typed text follows the new value
          <PlaceInput key={`${field.key}-${swapTurns}`} value={values[field.key] ?? ""} onChange={(v) => set(field.key, v)} placeholder={field.placeholder} />
        )}
        {field.kind === "range" && (
          <>
            <CalendarRange className="size-4 shrink-0 text-brand-500" />
            <DateRangePicker
              value={{ start: values[field.start] ?? "", end: values[field.end] ?? "" }}
              onChange={(r) => {
                set(field.start, r.start);
                set(field.end, r.end);
              }}
              startLabel={field.startLabel}
              endLabel={field.endLabel}
              className={text}
            />
          </>
        )}
        {field.kind === "date" && (
          <>
            <Calendar className="size-4 shrink-0 text-brand-500" />
            <DatePicker value={values[field.key] ?? ""} onChange={(v) => set(field.key, v)} className={text} />
          </>
        )}
        {field.kind === "select" && (
          <Select value={values[field.key] || field.options[0]} options={field.options} onChange={(v) => set(field.key, v)} icon={field.icon} />
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const SHORT_DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", calendar: "gregory" });
const TAB_ICON = Object.fromEntries(TABS.map((t) => [t.id, t.icon])) as Record<SearchTab, typeof Plane>;

function datesOf(v: Record<string, string>) {
  if (!v.start) return "";
  const a = SHORT_DATE.format(fromISO(v.start));
  return v.end ? `${a} – ${SHORT_DATE.format(fromISO(v.end))}` : a;
}

function RecentSearches({
  list,
  onPick,
  onRemove,
  onClear,
}: {
  list: RecentSearch[];
  onPick: (r: RecentSearch) => void;
  onRemove: (r: RecentSearch) => void;
  onClear: () => void;
}) {
  return (
    <div className="mt-4 flex items-center gap-2">
      <History className="size-4 shrink-0 text-slate-400" aria-hidden />
      <span className="sr-only">Recent searches</span>
      {/* one scrolling row so it never pushes the hero taller on phones */}
      <ul className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 pr-6 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] [scrollbar-width:none]">
        {list.map((r) => {
          const Icon = TAB_ICON[r.tab];
          const dates = datesOf(r.values);
          return (
            <li key={r.tab + JSON.stringify(r.values)} className="flex shrink-0 items-center rounded-full bg-mist ring-1 ring-slate-200/70 transition hover:ring-brand-200">
              <button
                type="button"
                onClick={() => onPick(r)}
                className="flex items-center gap-1.5 py-1.5 pl-3 pr-1 text-xs font-medium text-ink"
                aria-label={`Search again: ${r.tab}, ${r.label}${dates ? `, ${dates}` : ""}`}
              >
                <Icon className="size-3.5 text-brand-500" />
                {r.label}
                {dates && <span className="text-slate-400">· {dates}</span>}
              </button>
              <button
                type="button"
                onClick={() => onRemove(r)}
                aria-label={`Remove ${r.label} from recent searches`}
                className="mr-1 grid size-6 place-items-center rounded-full text-slate-400 transition hover:bg-white hover:text-ink"
              >
                <X className="size-3" />
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={onClear} aria-label="Clear recent searches" className="shrink-0 text-xs font-semibold text-slate-500 transition hover:text-brand-700">
        Clear
      </button>
    </div>
  );
}

const PAGE = 6;
type StopsFilter = "any" | "direct" | "one";
const STOPS: { key: StopsFilter; label: string }[] = [
  { key: "any", label: "Any stops" },
  { key: "direct", label: "Direct" },
  { key: "one", label: "1 stop max" },
];

function Results({
  outcome,
  sort,
  setSort,
  onClose,
}: {
  outcome: SearchSuccess;
  sort: SortKey;
  setSort: (s: SortKey) => void;
  onClose: () => void;
}) {
  const { query, result, travelers } = outcome;
  const { tab } = query;
  const noun = { Flights: "flights", Hotels: "stays", Cars: "cars", Experiences: "experiences" }[tab];

  // filters reset with every new search: the parent remounts this per query
  const prices = result.deals.map((d) => d.price);
  const [lo, hi] = [Math.min(...prices), Math.max(...prices)];
  const [maxPrice, setMaxPrice] = useState(hi);
  const [stops, setStops] = useState<StopsFilter>("any");
  const [freeCancel, setFreeCancel] = useState(false);
  const [shown, setShown] = useState(PAGE);

  const filtering = maxPrice < hi || stops !== "any" || freeCancel;
  const reset = () => {
    setMaxPrice(hi);
    setStops("any");
    setFreeCancel(false);
  };

  const filtered = result.deals.filter(
    (d) =>
      d.price <= maxPrice &&
      (stops === "any" || (d.stops ?? 0) <= (stops === "direct" ? 0 : 1)) &&
      (!freeCancel || d.freeCancel),
  );
  const sorted = sortDeals(filtered, sort);
  // first page: top results for the sort, but never hide the deals labelled Cheapest / Fastest / Top rated
  const labelled = shown === PAGE ? sorted.slice(PAGE).filter((d) => d.badge) : [];
  const deals = [...sorted.slice(0, shown - labelled.length), ...labelled];
  const more = sorted.length - deals.length;

  const chip = (on: boolean) =>
    `rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ${
      on ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-slate-600 ring-slate-200 hover:text-ink hover:ring-brand-200"
    }`;

  return (
    <div className="mt-5 border-t border-slate-100 pt-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <p className="font-display text-lg font-semibold text-ink">{result.summary}</p>
          <p className="text-xs text-slate-500" aria-live="polite">
            {filtering ? `${filtered.length} of ${result.deals.length}` : result.deals.length} {noun} · showing {deals.length}
          </p>
        </div>
        <div className="flex gap-1 rounded-full bg-mist p-1">
          {SORTS[tab].map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSort(s.key)}
              className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                sort === s.key ? "text-white" : "text-slate-600 hover:text-ink"
              }`}
            >
              {sort === s.key && (
                <motion.span layoutId="deal-sort" className="absolute inset-0 rounded-full bg-brand-600" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
              )}
              <span className="relative">{s.label}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={onClose} aria-label="Close results" className="grid size-8 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-ink">
          <X className="size-4" />
        </button>
      </div>

      {/* filters */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-mist/70 px-4 py-3">
        <SlidersHorizontal className="size-4 shrink-0 text-slate-400" aria-hidden />
        <label className="flex min-w-52 flex-1 items-center gap-3 text-xs text-slate-600 sm:max-w-xs">
          <span className="shrink-0">
            Up to <Money usd={maxPrice} className="font-semibold text-ink" />
          </span>
          <input
            type="range"
            min={lo}
            max={hi}
            step={1}
            value={maxPrice}
            disabled={lo === hi}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Maximum price"
            className="h-1.5 w-full cursor-pointer accent-brand-600"
          />
        </label>
        {tab === "Flights" && (
          <div role="radiogroup" aria-label="Stops" className="flex flex-wrap gap-1.5">
            {STOPS.map((o) => (
              <button key={o.key} type="button" role="radio" aria-checked={stops === o.key} onClick={() => setStops(o.key)} className={chip(stops === o.key)}>
                {o.label}
              </button>
            ))}
          </div>
        )}
        {tab === "Hotels" && (
          <button type="button" aria-pressed={freeCancel} onClick={() => setFreeCancel((f) => !f)} className={chip(freeCancel)}>
            Free cancellation
          </button>
        )}
        {filtering && (
          <button type="button" onClick={reset} className="ml-auto text-xs font-semibold text-brand-700 hover:underline">
            Reset filters
          </button>
        )}
      </div>

      {deals.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center">
          <p className="text-sm font-semibold text-ink">No {noun} match these filters</p>
          <button type="button" onClick={reset} className="mt-2 text-xs font-semibold text-brand-700 hover:underline">
            Reset filters
          </button>
        </div>
      ) : (
        <motion.ul layout className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {deals.map((d, i) => (
              <motion.li
                key={d.id}
                layout
                className="min-w-0"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.4, delay: (i % PAGE) * 0.03, ease }}
              >
                <DealRow deal={d} tab={tab} result={result} travelers={travelers} date={outcome.query.start} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      {more > 0 && (
        <button
          type="button"
          onClick={() => setShown((n) => n + PAGE)}
          className="mx-auto mt-4 flex h-10 items-center rounded-full px-5 text-sm font-semibold text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-50"
        >
          Show {Math.min(more, PAGE)} more
        </button>
      )}
      <p className="mt-3 text-[11px] text-slate-400">Demo results based on distance, dates and destination. Prices are not live.</p>
    </div>
  );
}

const KIND = { Flights: "flight", Hotels: "stay", Cars: "car", Experiences: "experience" } as const;

function DealRow({
  deal,
  tab,
  result,
  travelers,
  date,
}: {
  deal: Deal;
  tab: SearchTab;
  result: SearchResult;
  travelers: number;
  date?: string;
}) {
  const { open } = useBooking();
  const t = deal.timeline;

  return (
    <div className="flex h-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 transition sm:gap-4 sm:p-4 hover:border-brand-200 hover:shadow-soft">
      <span
        className="grid size-11 shrink-0 place-items-center rounded-xl text-sm font-bold text-white"
        style={{ background: `linear-gradient(135deg, hsl(${deal.hue} 70% 55%), hsl(${deal.hue + 25} 70% 42%))` }}
        aria-hidden
      >
        {deal.initials}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="min-w-0 max-w-full truncate text-sm font-semibold text-ink">{deal.title}</p>
          {deal.badge && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">{deal.badge}</span>}
        </div>
        {t ? (
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-slate-600">
            <span className="font-semibold tabular-nums text-ink">
              {t.depart} → {t.arrive}
              {t.plusDays > 0 && <sup className="ml-0.5 text-[10px] text-rose-500">+{t.plusDays}</sup>}
            </span>
            <span className="text-xs text-slate-500">
              {t.duration} · {t.stops}
            </span>
          </p>
        ) : null}
        <p className="mt-1 truncate text-xs text-slate-500">
          {deal.rating && (
            <span className="mr-2 inline-flex items-center gap-0.5 font-semibold text-ink">
              <Star className="size-3 fill-amber-400 text-amber-400" />
              {deal.rating}
            </span>
          )}
          {deal.details.join(" · ")}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <Money usd={deal.price} className="block font-display text-lg font-bold text-brand-700" />
        <span className="block text-[11px] text-slate-400">{deal.priceNote}</span>
        <button
          type="button"
          onClick={() =>
            open({
              title: tab === "Flights" && t ? `${deal.title} · ${t.route}` : deal.title,
              subtitle: tab === "Flights" && t ? `${t.depart} → ${t.arrive} · ${t.stops}` : `${result.summary} · ${deal.priceNote}`,
              price: deal.price,
              image: placeImage(result.destination),
              perPerson: deal.perPerson,
              travelers,
              kind: KIND[tab],
              from: result.origin?.id,
              to: result.destination?.id,
              date,
              time: t?.depart,
              carrier: deal.title,
            })
          }
          className="mt-2 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
        >
          Book
        </button>
      </div>
    </div>
  );
}
