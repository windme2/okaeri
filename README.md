# Okaeri

### A travel booking site you can click through from search to boarding pass.

Okaeri (おかえり) is what you hear when you come home in Japan: "welcome back". This demo is built around that idea. You can search flights, hotels, cars and experiences, read a package day by day, save the trips you like and book one to get a boarding pass. Nothing is charged and no data leaves the browser. Every price is generated in the browser, so the site runs with no backend.

![Hero](docs/hero.jpg)

| Search results                            | Package details                               | Boarding pass                                          |
| ----------------------------------------- | --------------------------------------------- | ------------------------------------------------------ |
| ![Flight search results](docs/search.jpg) | ![Package day-by-day panel](docs/package.jpg) | ![Boarding pass after booking](docs/boarding-pass.jpg) |

## Features

**Search and booking**

- Four search tabs: Flights, Hotels, Cars and Experiences. Cities autocomplete as you type. Sights and package names find their airport too: "Disneyland" gives Tokyo and Hong Kong, and "Hongyadong" gives Chongqing.
- Dates are picked as a range in one calendar, and the travelers list opens below its field.
- Results appear under the search and sort by best, cheapest or fastest (top rated for stays). You can filter them by price, flight stops or free cancellation, and book any result straight away.
- Recent searches can be run again with their original fields and party size.
- Every booking ends with a boarding pass showing the route, seat, gate, a barcode and the booking reference. The pass downloads as a PNG.
- My trips lists the bookings saved on this device. You can view, download or remove each one.

**Packages and destinations**

- Eight packages to places Thai travelers book most: Tokyo Disney, Sentosa and Universal Studios, Chongqing, Osaka and Kyoto, Kyushu onsen towns, Seoul, Sydney with the Great Ocean Road, and the Swiss Alps.
- Packages filter by Theme parks, City and Nature. Opening one shows a side panel with the day-by-day plan and what's included.
- A trending destinations grid. Each card runs a flight search from Bangkok to that city.
- Pricing plans for four travel styles, with a couple-pricing toggle.
- A four-step "How it works" row, joined by connector lines at every screen size.

**Details**

- A paper plane, drawn from the same shape as the logo, flies in along a dashed trail and drifts as you scroll.
- A wishlist with a counter in the navbar. A USD / THB switch counts every price up to the new amount. Both are remembered between visits.
- On phones, packages, destinations and pricing become rows you swipe sideways. Position dots under each row show which card you're on.
- A favicon and a share image for LINE, Facebook and X, both generated in code.

![Trending destinations](docs/destinations.jpg)

## Tech stack

| Area      | Choice                                                         |
| --------- | -------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, Turbopack, Cache Components), React 19 |
| Language  | TypeScript                                                     |
| Styling   | Tailwind CSS v4                                                |
| Animation | Motion                                                         |
| Icons     | Lucide                                                         |

## Getting started

This project requires Node.js 22 or later and pnpm. To install the pinned pnpm version, run `npm install --global pnpm@10.28.0`.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

| Command      | What it does                       |
| ------------ | ---------------------------------- |
| `pnpm dev`   | Start the development server       |
| `pnpm build` | Build for production               |
| `pnpm start` | Serve the production build         |
| `pnpm lint`  | Lint with ESLint                   |

### Configuration

Nothing needs configuring for local use. There is one optional variable:

| Variable               | What it's for                                                                                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | The absolute URL used in share images. On Vercel the production URL is picked up automatically. Everywhere else it falls back to `http://localhost:3000`. |

## Project structure

```
src/
├── app/                 home page, trips/ (My trips), layout, icon, apple icon, share image
├── components/          one file per section, plus the pieces they share
└── lib/
    ├── data.ts          packages, destinations, pricing plans, traveler stories
    ├── places.ts        searchable cities with airport codes, coordinates and sights
    ├── itineraries.ts   day-by-day plans and inclusions for each package
    ├── deals.ts         the search result generator
    └── search-bus.ts    lets other sections run a search
public/images/           local images (the My trips header)
docs/                    screenshots for this README
```

The section components are `navbar`, `hero`, `search-panel`, `features`, `packages`, `destinations`, `pricing`, `how-to-book`, `stories` and `cta-footer`, plus `my-trips` for the `/trips` page. These files are shared between sections:

| File             | What it holds                                                 |
| ---------------- | ------------------------------------------------------------- |
| `booking`        | The booking modal                                             |
| `boarding-pass`  | The pass shown and downloaded after a booking                 |
| `package-drawer` | The day-by-day side panel                                     |
| `date-picker`    | The range calendar                                            |
| `fields`         | City autocomplete and dropdown fields                         |
| `popover`        | Floating panels for the search fields                         |
| `prefs`          | Currency, wishlist and saved trips                            |
| `nav-extras`     | The currency switch, wishlist and My trips buttons            |
| `carousel-dots`  | Position dots for the swipeable rows on phones                |
| `reveal`         | Scroll-in animation and section headings                      |
| `paper-plane`    | The plane and the logo                                        |

### Adding content

Content changes don't need any component code.

- **Package:** add an entry to `PACKAGES` in `src/lib/data.ts`, with a `placeId` from `src/lib/places.ts`. Then add its days to `ITINERARIES` in `src/lib/itineraries.ts`.
- **Searchable city:** add it to `PLACES`. Put the sights people might type in `areas`, so a search for one of them finds the city.

## How it works

**Search results.** The results are made up, but not random. `src/lib/deals.ts` seeds its generator with the search itself, so the same search always shows the same deals. Flight prices and times come from the great-circle distance between the two cities. Hotel and car prices come from the number of nights and how expensive the city is. Airline, hotel and rental company names are fictional, and the results say so.

**Saved preferences.** The currency, wishlist and trips live in `localStorage` behind `useSyncExternalStore`. The server always renders the defaults (USD, empty wishlist), and the browser switches to the saved values right after hydration, so the two never mismatch. Prices are stored in USD and converted only for display. Baht prices are rounded the way Thai travel sites show them (฿72,567 becomes ฿72,500). The booking breakdown uses those rounded prices, so its lines always add up to the total.

**Cross-section search.** Sections reach the hero search through a small event bus (`src/lib/search-bus.ts`). A destination card or a footer link sends a request. The search panel then fills in the form, runs the search and scrolls into view.

**Dates.** The date picker is custom. It only reads "today" when the calendar opens, because with Cache Components Next.js 16 flags `new Date()` during prerendering. Popovers catch Escape on `window` first, so closing a calendar inside the booking modal leaves the modal open.

**Overlays.** All overlays share one counted scroll lock. Going from the package panel straight into the booking modal keeps the page locked while one closes and the other opens.

**Images.** Remote photos go through `next/image`. The hero photo is requested at 3840px and quality 90, so it stays sharp on retina screens. That quality has to be listed in `images.qualities` in `next.config.ts`, which Next.js 16 requires.

## License

© 2026 Okaeri by windyoncloud. All rights reserved.
