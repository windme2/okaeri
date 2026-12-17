"use client";

import { motion } from "motion/react";
import { CheckCircle, MapPin, PackageOpen, Ticket } from "lucide-react";
import { SectionHeading } from "./reveal";

const STEPS = [
  { icon: MapPin, title: "Search a destination", text: "Choose where to go and add dates if you have them." },
  { icon: PackageOpen, title: "Compare options", text: "Filter search results or open a package to see its itinerary." },
  { icon: CheckCircle, title: "Confirm your booking", text: "Review the details and estimated total. No payment is taken." },
  { icon: Ticket, title: "Download your pass", text: "Save a PNG now or find it later in My trips." },
];

export function HowToBook() {
  return (
    <section id="how" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-28 sm:px-6">
      <SectionHeading title="How it works" className="text-center" />

      {/* One row at every size so the connectors always show the flow. --icon / --gap / --pad
          drive both the layout and the connector maths below. */}
      <div className="relative mt-12 grid grid-cols-4 gap-x-(--gap) [--gap:0.5rem] [--icon:3.25rem] [--pad:6px] sm:mt-16 sm:[--gap:1rem] sm:[--icon:4.5rem] sm:[--pad:12px] lg:[--gap:1.5rem] lg:[--icon:5rem] lg:[--pad:16px]">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px 0px" }}
            transition={{ duration: 0.8, delay: 0.2 + i * 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            {/* connector to the next step: from this icon's edge to the next icon's edge, with --pad of breathing room each side */}
            {i < STEPS.length - 1 && (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute top-[calc(var(--icon)/2)] h-0.5 origin-left rounded-full bg-brand-200"
                style={{
                  left: "calc(50% + var(--icon) / 2 + var(--pad))",
                  width: "calc(100% + var(--gap) - var(--icon) - 2 * var(--pad))",
                }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-100px 0px" }}
                transition={{ duration: 0.6, delay: 0.5 + i * 0.25, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
            <motion.div
              whileHover={{ y: -6, rotate: i % 2 ? 6 : -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 14 }}
              className="relative grid size-(--icon) place-items-center rounded-2xl bg-linear-to-br sm:rounded-[22px] lg:rounded-[26px] from-white to-brand-50 text-brand-600 shadow-soft ring-1 ring-brand-100"
            >
              <Icon className="size-6 sm:size-7 lg:size-8" strokeWidth={1.6} />
              <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-brand-600 font-display text-[10px] font-bold text-white ring-2 ring-mist sm:-right-2 sm:-top-2 sm:size-7 sm:text-xs sm:ring-4">
                {i + 1}
              </span>
            </motion.div>
            <h3 className="mt-3 font-display text-[13px] font-semibold leading-tight sm:mt-5 sm:text-base lg:mt-6 lg:text-lg">{title}</h3>
            <p className="mt-1.5 max-w-[220px] text-[11px] leading-snug text-slate-500 sm:mt-2 sm:text-sm sm:leading-relaxed">{text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
