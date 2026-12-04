"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { BedDouble, Car, ChevronDown, Luggage, Package, Plane, Ticket } from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
import { IMAGES, img } from "@/lib/data";
import { BoardingPass, DownloadButton, useDownloadImage } from "./boarding-pass";
import { bookingTotals, passTravelers, type BookingItem } from "./booking";
import { fromISO, toISO } from "./date-picker";
import { Money, useCurrency, useTrips, type Trip } from "./prefs";

const ease = [0.16, 1, 0.3, 1] as const;
const DATE_FMT = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", calendar: "gregory" });

const KIND: Record<NonNullable<BookingItem["kind"]>, { label: string; icon: typeof Plane }> = {
  flight: { label: "Flight", icon: Plane },
  package: { label: "Package", icon: Package },
  stay: { label: "Stay", icon: BedDouble },
  car: { label: "Car rental", icon: Car },
  experience: { label: "Experience", icon: Ticket },
  plan: { label: "Travel plan", icon: Luggage },
};

/** false on the server and during hydration, so saved trips don't flash an empty state first. */
const useHydrated = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

export function MyTrips() {
  const hydrated = useHydrated();
  const { trips, cancel } = useTrips();

  return (
    <main className="min-h-dvh pb-24">
      <section className="relative overflow-hidden px-6 pb-24 pt-36 text-white">
        <Image src={img(IMAGES.windowSunset, 2000)} alt="" fill preload sizes="100vw" className="object-cover" />
        {/* brand-tinted so the white nav and title stay readable on any part of the photo */}
        <div className="absolute inset-0 bg-linear-to-br from-brand-900/90 via-brand-900/65 to-brand-950/40" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-mist to-transparent" />
        <div className="relative mx-auto max-w-4xl">
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">My trips</h1>
          <p className="mt-2 text-white/70">
            {hydrated && trips.length > 0
              ? `${trips.length} booking${trips.length > 1 ? "s" : ""} saved on this device.`
              : "Everything you book shows up here, with its pass ready to download."}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-6">
        {!hydrated ? null : trips.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-brand-200 bg-white px-6 py-14 text-center">
            <Luggage className="mx-auto size-10 text-brand-300" />
            <p className="mt-4 font-display text-xl font-semibold text-ink">No trips yet</p>
            <p className="mt-1 text-sm text-slate-500">Search flights, stays, cars or experiences and book one to see it here.</p>
            <Link href="/#top" className="mt-6 inline-flex h-11 items-center rounded-full bg-brand-600 px-6 text-sm font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-700">
              Find a trip
            </Link>
          </div>
        ) : (
          <TripList trips={trips} onCancel={cancel} />
        )}
      </div>
    </main>
  );
}

/** Client-only (rendered after hydration), so reading today's date never runs during prerender. */
function TripList({ trips, onCancel }: { trips: Trip[]; onCancel: (ref: string) => void }) {
  // upcoming first (soonest at the top, undated last), then past trips (most recent first)
  const today = toISO(new Date());
  const upcoming = trips.filter((t) => !t.date || t.date >= today).sort((a, b) => (a.date || "9").localeCompare(b.date || "9"));
  const past = trips.filter((t) => t.date && t.date < today).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <TripGroup title="Upcoming" trips={upcoming} onCancel={onCancel} />
      <TripGroup title="Past" trips={past} onCancel={onCancel} />
    </>
  );
}

function TripGroup({ title, trips, onCancel }: { title: string; trips: Trip[]; onCancel: (ref: string) => void }) {
  if (!trips.length) return null;
  return (
    <section className="mt-10">
      <h2 className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">{title}</h2>
      <motion.ul layout className="mt-4 space-y-4">
        <AnimatePresence initial={false}>
          {trips.map((t) => (
            <motion.li
              key={t.reference}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -30, transition: { duration: 0.25 } }}
              transition={{ duration: 0.45, ease }}
            >
              <TripCard trip={t} onCancel={() => onCancel(t.reference)} past={title === "Past"} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </section>
  );
}

function TripCard({ trip, onCancel, past }: { trip: Trip; onCancel: () => void; past: boolean }) {
  const { item, reference, travelers, date } = trip;
  const kind = KIND[item.kind ?? "package"];
  const [currency] = useCurrency();
  const { total } = bookingTotals(item, travelers, currency);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const passRef = useRef<HTMLDivElement>(null);
  const { busy, download } = useDownloadImage();

  return (
    <div className={`overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-brand-100 ${past ? "opacity-75" : ""}`}>
      <div className="flex gap-4 p-4 sm:p-5">
        <span className="relative hidden size-24 shrink-0 overflow-hidden rounded-2xl sm:block">
          <Image src={img(item.image, 300)} alt="" fill sizes="96px" className="object-cover" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-600">
            <kind.icon className="size-3.5" />
            {kind.label}
            <span className="font-mono font-medium tracking-wider text-slate-400">· {reference}</span>
          </p>
          <p className="mt-1 truncate font-display text-lg font-semibold text-ink">{item.title}</p>
          <p className="truncate text-sm text-slate-500">{item.subtitle}</p>
          <p className="mt-2 text-sm text-slate-600">
            {date ? DATE_FMT.format(fromISO(date)) : "Flexible date"} · {passTravelers(item, travelers)} traveler{passTravelers(item, travelers) > 1 && "s"}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <Money local={total} className="block font-display text-lg font-bold text-brand-700" />
          <span className="text-[11px] text-slate-400">total paid</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex items-center gap-1.5 rounded-full bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
        >
          {open ? "Hide pass" : "View pass"}
          <ChevronDown className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <div className="ml-auto flex items-center gap-2">
          {confirming ? (
            <>
              <span className="text-xs text-slate-500">Cancel this booking?</span>
              <button type="button" onClick={onCancel} className="rounded-full bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-700">
                Yes, cancel
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="rounded-full px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100">
                Keep it
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className="rounded-full px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600">
              {past ? "Remove" : "Cancel booking"}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease }}
            className="overflow-hidden"
          >
            <div className="mx-auto max-w-lg px-4 pb-5 sm:px-5">
              <div ref={passRef} className="bg-white p-1">
                <BoardingPass item={item} travelers={passTravelers(item, travelers)} date={date} reference={reference} total={total} />
              </div>
              <div className="mt-4 flex">
                <DownloadButton busy={busy} onClick={() => download(passRef.current, `okaeri-pass-${reference}.png`)} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
