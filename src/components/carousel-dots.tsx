"use client";

import { useEffect, useState, type RefObject } from "react";

/** Index of the card nearest the start of a horizontal scroll-snap track. The last card can
 *  never reach the start, so the end of the track counts as the last card. */
export function useCarouselIndex(track: RefObject<HTMLElement | null>) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const cards = el.children;
      if (!cards.length) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) return setIndex(cards.length - 1);
      const step = (cards[1] as HTMLElement | undefined)?.offsetLeft ?? 0;
      const first = (cards[0] as HTMLElement).offsetLeft;
      setIndex(step > first ? Math.round(el.scrollLeft / (step - first)) : 0);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, [track]);
  return index;
}

export function scrollToCard(track: HTMLElement | null, i: number) {
  const card = track?.children[i] as HTMLElement | undefined;
  const first = track?.children[0] as HTMLElement | undefined;
  if (track && card && first) track.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior: "smooth" });
}

/** Position dots under a swipeable row. Tapping a dot scrolls to that card. */
export function CarouselDots({
  count,
  active,
  onSelect,
  label,
  light = false,
  className = "",
}: {
  count: number;
  active: number;
  onSelect: (i: number) => void;
  label: string;
  light?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex justify-center gap-1.5 ${className}`} role="group" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          onClick={() => onSelect(i)}
          aria-label={`Show ${i + 1} of ${count}`}
          aria-current={i === active}
          className="grid h-6 place-items-center"
        >
          <span
            className={`block h-1.5 rounded-full transition-all duration-300 ${
              i === active ? (light ? "w-5 bg-white" : "w-5 bg-brand-600") : light ? "w-1.5 bg-white/40" : "w-1.5 bg-brand-200"
            }`}
          />
        </button>
      ))}
    </div>
  );
}
