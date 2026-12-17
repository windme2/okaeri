import { DESTINATIONS, IMAGES, PACKAGES } from "./data";

export type Place = {
  id: string;
  city: string;
  country: string;
  code: string;
  lat: number;
  lng: number;
  /** 1 = budget … 3 = expensive; scales hotel, car and activity prices. */
  tier: 1 | 2 | 3;
  image?: string;
  /** Towns and sights reached through this airport, so searching "Disneyland" finds Tokyo and Hong Kong. */
  areas?: string[];
};

export const PLACES: Place[] = [
  { id: "bkk", city: "Bangkok", country: "Thailand", code: "BKK", lat: 13.69, lng: 100.75, tier: 1 },
  { id: "cnx", city: "Chiang Mai", country: "Thailand", code: "CNX", lat: 18.77, lng: 98.96, tier: 1 },
  { id: "hkt", city: "Phuket", country: "Thailand", code: "HKT", lat: 8.11, lng: 98.31, tier: 1 },
  { id: "tyo", city: "Tokyo", country: "Japan", code: "HND", lat: 35.68, lng: 139.69, tier: 3, image: "1513407030348-c983a97b98d8", areas: ["Tokyo Disneyland", "Tokyo DisneySea", "Disneyland", "Shinjuku", "Asakusa", "Mount Fuji", "Kawaguchiko"] },
  { id: "osa", city: "Osaka", country: "Japan", code: "KIX", lat: 34.69, lng: 135.5, tier: 2, image: "1589452271712-64b8a66c7b71", areas: ["Universal Studios Japan", "Universal Studios", "Dotonbori", "Namba", "Nara"] },
  { id: "kyo", city: "Kyoto", country: "Japan", code: "UKY", lat: 35.01, lng: 135.77, tier: 2, image: "1493976040374-85c8e12f0c0e", areas: ["Nara", "Arashiyama"] },
  { id: "sel", city: "Seoul", country: "South Korea", code: "ICN", lat: 37.57, lng: 126.98, tier: 2, image: "1517154421773-0529f29ea451", areas: ["Myeongdong", "Gyeongbokgung", "Lotte World", "Everland", "Nami Island"] },
  { id: "fuk", city: "Fukuoka", country: "Japan", code: "FUK", lat: 33.59, lng: 130.4, tier: 2, image: "1605088298038-2876387a80c1", areas: ["Hakata", "Dazaifu", "Yufuin", "Beppu", "Kyushu"] },
  { id: "ckg", city: "Chongqing", country: "China", code: "CKG", lat: 29.56, lng: 106.55, tier: 1, image: "1676107982973-3096e93341b7", areas: ["Hongyadong", "Liziba", "Wulong", "Jiefangbei"] },
  { id: "tpe", city: "Taipei", country: "Taiwan", code: "TPE", lat: 25.03, lng: 121.56, tier: 2 },
  { id: "hkg", city: "Hong Kong", country: "China", code: "HKG", lat: 22.32, lng: 114.17, tier: 3, image: "1536599018102-9f803c140fc1", areas: ["Hong Kong Disneyland", "Disneyland", "Victoria Peak", "Ocean Park", "Macau"] },
  { id: "sin", city: "Singapore", country: "Singapore", code: "SIN", lat: 1.35, lng: 103.82, tier: 3, image: "1525625293386-3f8f99389edd", areas: ["Universal Studios Singapore", "Universal Studios", "Sentosa", "Gardens by the Bay", "Marina Bay", "Jewel Changi"] },
  { id: "dps", city: "Bali", country: "Indonesia", code: "DPS", lat: -8.65, lng: 115.22, tier: 1, image: "1537996194471-e657df975ab4", areas: ["Uluwatu", "Lake Bratan"] },
  { id: "syd", city: "Sydney", country: "Australia", code: "SYD", lat: -33.87, lng: 151.21, tier: 3, image: "1523482580672-f109ba8cb9be", areas: ["Blue Mountains", "Bondi", "Manly"] },
  { id: "mel", city: "Melbourne", country: "Australia", code: "MEL", lat: -37.81, lng: 144.96, tier: 3, image: "1514395462725-fb4566210144", areas: ["Great Ocean Road", "Twelve Apostles", "Phillip Island"] },
  { id: "mle", city: "Malé", country: "Maldives", code: "MLE", lat: 4.18, lng: 73.51, tier: 3, image: "1514282401047-d79a71a590e8" },
  { id: "dxb", city: "Dubai", country: "UAE", code: "DXB", lat: 25.2, lng: 55.27, tier: 3, image: "1512453979798-5ea266f8880c" },
  { id: "par", city: "Paris", country: "France", code: "CDG", lat: 48.86, lng: 2.35, tier: 3, image: "1502602898657-3e91760cbb34" },
  { id: "lon", city: "London", country: "United Kingdom", code: "LHR", lat: 51.51, lng: -0.13, tier: 3 },
  { id: "rom", city: "Rome", country: "Italy", code: "FCO", lat: 41.9, lng: 12.5, tier: 2 },
  { id: "jtr", city: "Santorini", country: "Greece", code: "JTR", lat: 36.39, lng: 25.46, tier: 2, image: "1570077188670-e3a8d69ac5ff", areas: ["Oia", "Fira", "Imerovigli"] },
  { id: "zrh", city: "Zurich", country: "Switzerland", code: "ZRH", lat: 47.37, lng: 8.54, tier: 3, image: "1530122037265-a5f1f91d3b99", areas: ["Lucerne", "Interlaken", "Lauterbrunnen", "Grindelwald", "Jungfraujoch"] },
  { id: "cha", city: "Chamonix", country: "France", code: "GVA", lat: 45.92, lng: 6.87, tier: 3, image: "1506905925346-21bda4d32df4", areas: ["Geneva"] },
  { id: "vce", city: "Dolomites", country: "Italy", code: "VCE", lat: 46.69, lng: 12.08, tier: 2, image: "1476514525535-07fb3b4ae5f1", areas: ["Venice", "Tre Cime", "Cortina d'Ampezzo"] },
  { id: "rek", city: "Reykjavík", country: "Iceland", code: "KEF", lat: 64.15, lng: -21.94, tier: 3, image: "1504893524553-b855bce32c67", areas: ["Keflavík", "Golden Circle", "Jökulsárlón"] },
  { id: "nyc", city: "New York", country: "United States", code: "JFK", lat: 40.71, lng: -74.01, tier: 3 },
  { id: "lax", city: "Los Angeles", country: "United States", code: "LAX", lat: 34.05, lng: -118.24, tier: 3 },
  { id: "slc", city: "Moab, Utah", country: "United States", code: "SLC", lat: 38.57, lng: -109.55, tier: 2, image: "1500530855697-b586d89ba3ee", areas: ["Arches", "Salt Lake City"] },
  { id: "yyc", city: "Banff", country: "Canada", code: "YYC", lat: 51.18, lng: -115.57, tier: 2, image: "1503614472-8c93d56e92ce", areas: ["Calgary", "Lake Louise", "Moraine Lake", "Jasper"] },
  { id: "cun", city: "Tulum", country: "Mexico", code: "CUN", lat: 20.21, lng: -87.47, tier: 2, image: "1507525428034-b723cf961d3e" },
];

const BY_ID = new Map(PLACES.map((p) => [p.id, p]));
export const getPlace = (id: string | undefined) => (id ? BY_ID.get(id) : undefined);
export const placeImage = (p: Place | undefined) => p?.image ?? IMAGES.windowSunset;

export type PlaceOption = { place: Place; hint: string };

/** Lowercase and drop accents, so "male" finds "Malé" and "reykjavik" finds "Reykjavík". */
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

type Alias = { name: string; hint: (p: Place) => string };

/** Every other name a place answers to: its areas, the towns and titles of packages that fly
 *  there, and destination cards. Built from the data so new packages are searchable at once. */
const ALIASES = new Map<string, Alias[]>(PLACES.map((p) => [p.id, []]));
const addAlias = (id: string, name: string, hint: Alias["hint"]) => {
  const list = ALIASES.get(id);
  if (!list || list.some((a) => fold(a.name) === fold(name))) return;
  list.push({ name, hint });
};
for (const p of PLACES) for (const a of p.areas ?? []) addAlias(p.id, a, (pl) => `${a} · ${pl.city}`);
for (const pkg of PACKAGES) {
  addAlias(pkg.placeId, pkg.title, () => `Package · ${pkg.title}`);
  // "Fukuoka & Beppu, Japan" and "Osaka & Kyoto, Japan" → Fukuoka, Beppu, Osaka, Kyoto
  for (const part of pkg.country.split(",").slice(0, -1).flatMap((s) => s.split("&"))) {
    const name = part.trim();
    if (name) addAlias(pkg.placeId, name, () => `${name} · ${pkg.title}`);
  }
}
for (const d of DESTINATIONS) addAlias(d.placeId, d.name, (pl) => `${d.name} · ${pl.city}, ${pl.country}`);

/** Places for the city field. An empty query lists every place; typing matches the city,
 *  country, airport code or any alias, and the hint says which alias matched. */
export function searchPlaces(query: string, limit = 8): PlaceOption[] {
  const q = fold(query.trim());
  if (!q) return PLACES.map((place) => ({ place, hint: place.country }));
  const scored: { place: Place; hint: string; rank: number }[] = [];
  for (const place of PLACES) {
    const city = fold(place.city);
    if (city.startsWith(q)) scored.push({ place, hint: place.country, rank: 0 });
    else if (fold(place.code) === q) scored.push({ place, hint: place.country, rank: 0 });
    else if (city.includes(q) || fold(place.country).includes(q)) scored.push({ place, hint: place.country, rank: 2 });
    else {
      const names = ALIASES.get(place.id) ?? [];
      const hit = names.find((a) => fold(a.name).startsWith(q)) ?? names.find((a) => fold(a.name).includes(q));
      if (hit) scored.push({ place, hint: hit.hint(place), rank: fold(hit.name).startsWith(q) ? 1 : 3 });
    }
  }
  return scored
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map(({ place, hint }) => ({ place, hint }));
}

/** Great-circle distance in km. */
export function distanceKm(a: Place, b: Place) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
