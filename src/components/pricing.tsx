"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { PLANS } from "@/lib/data";
import { useBooking } from "./booking";
import { CarouselDots, scrollToCard, useCarouselIndex } from "./carousel-dots";
import { Money } from "./prefs";
import { SectionHeading } from "./reveal";

const PLAN_IMAGE = "1436491865332-7a61a109cc05";

export function Pricing() {
  const [couple, setCouple] = useState(false);
  const { open } = useBooking();
  const track = useRef<HTMLDivElement>(null);
  const active = useCarouselIndex(track);
  // Below xl the plans sit in a swipeable row; the arrows move it one card at a time.
  const slide = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: "smooth" });
  };

  return (
    <section id="pricing" className="scroll-mt-24 px-4 pt-28 sm:px-6">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[40px] bg-linear-to-br from-brand-600 via-brand-700 to-brand-900 px-6 py-12 sm:px-10 sm:py-16 lg:py-20">
        {/* decorative */}
        <div className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-brand-400/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 size-[28rem] rounded-full bg-sky-300/20 blur-3xl" />

        <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <div className="[&_h2]:text-white [&_p]:text-brand-100 [&_p_span]:bg-brand-200">
            <SectionHeading eyebrow="Pricing" title="Compare travel styles" />
            <p className="mt-4 max-w-md text-sm leading-relaxed">
              Preview travel add-ons and compare sample prices for one or two travelers.
            </p>
          </div>
          <button
            onClick={() => setCouple((c) => !c)}
            className="flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full bg-white/10 p-1 pr-4 text-sm font-medium text-white ring-1 ring-white/20 backdrop-blur"
            role="switch"
            aria-checked={couple}
          >
            <span className="relative flex h-8 w-14 items-center rounded-full bg-white/20 p-1">
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className={`size-6 rounded-full bg-white shadow ${couple ? "ml-auto" : ""}`}
              />
            </span>
            Couple pricing <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-xs text-emerald-200">save 10%</span>
          </button>
        </div>

        <div className="relative mt-8 hidden justify-end gap-2 sm:flex xl:hidden">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              onClick={() => slide(d)}
              aria-label={d < 0 ? "Previous plans" : "Next plans"}
              className="grid size-10 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20"
            >
              {d < 0 ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
            </button>
          ))}
        </div>

        {/* The row reveals as one, so cards waiting off-screen never sit lower than the rest
            (that offset made the swipeable row scroll up and down on mobile). */}
        <motion.div
          ref={track}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, margin: "-60px 0px" }}
          transition={{ staggerChildren: 0.1 }}
          className="relative -mx-6 mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-hidden scroll-px-6 px-6 pb-4 pt-4 [scrollbar-width:none] sm:pb-8 sm:-mx-10 sm:mt-2 sm:scroll-px-10 sm:px-10 xl:mx-0 xl:mt-12 xl:grid xl:grid-cols-4 xl:overflow-visible xl:px-0 xl:pb-0 xl:pt-0 xl:[mask-image:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-3.5rem),transparent)] sm:[mask-image:linear-gradient(to_right,transparent,black_2.5rem,black_calc(100%-4rem),transparent)]"
        >
          {PLANS.map((plan) => {
            const price = couple ? Math.round(plan.price * 2 * 0.9) : plan.price;
            return (
              <motion.div
                key={plan.name}
                variants={{ hidden: { opacity: 0, y: 50 }, shown: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className={`group relative flex w-[80%] shrink-0 snap-start flex-col rounded-3xl p-4 transition-shadow duration-500 sm:w-[320px] sm:p-6 xl:w-auto ${
                  plan.featured
                    ? "bg-white/95 shadow-xl shadow-brand-950/20 hover:shadow-2xl xl:-translate-y-4 lg:bg-white lg:shadow-2xl lg:shadow-brand-950/40 lg:ring-2 lg:ring-white"
                    : "bg-white/95 shadow-xl shadow-brand-950/20 hover:shadow-2xl"
                }`}
              >
                {plan.featured && (
                  <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-linear-to-r from-amber-400 to-orange-400 px-3 py-1 text-xs font-bold text-white shadow-lg">
                    <Sparkles className="size-3" /> Most popular
                  </span>
                )}
                <h3 className="text-center font-display text-lg font-semibold text-ink sm:text-xl">{plan.name}</h3>
                <p className="mt-1 text-center text-xs text-slate-500">{plan.blurb}</p>
                <div className="mt-3 flex h-10 items-center justify-center overflow-hidden sm:mt-5 sm:h-12">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.p
                      key={price}
                      initial={{ y: 30, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -30, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className="font-display text-3xl font-bold text-brand-700 sm:text-4xl"
                    >
                      <Money usd={price} />
                    </motion.p>
                  </AnimatePresence>
                </div>
                <p className="text-center text-xs text-slate-400">{couple ? "add-on per trip, for two" : "add-on per trip"}</p>
                <ul className="mt-4 space-y-1.5 text-[13px] text-slate-600 sm:mt-6 sm:space-y-2.5 sm:text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() =>
                    open({
                      title: `${plan.name} plan`,
                      subtitle: couple ? `${plan.blurb} · for two` : plan.blurb,
                      price,
                      perPerson: false,
                      travelers: couple ? 2 : 1,
                      image: PLAN_IMAGE,
                      kind: "plan",
                      cabin: plan.name,
                    })
                  }
                  className={`mt-5 w-full rounded-xl py-2.5 text-sm font-semibold transition sm:mt-8 sm:py-3 ${
                    plan.featured
                      ? "text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50 lg:bg-brand-600 lg:text-white lg:shadow-lg lg:shadow-brand-600/30 lg:ring-0 lg:hover:bg-brand-700"
                      : "text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50"
                  }`}
                >
                  Select plan
                </button>
              </motion.div>
            );
          })}
        </motion.div>
        <CarouselDots
          count={PLANS.length}
          active={active}
          onSelect={(i) => scrollToCard(track.current, i)}
          label="Plans"
          light
          className="sm:hidden"
        />
      </div>
    </section>
  );
}
