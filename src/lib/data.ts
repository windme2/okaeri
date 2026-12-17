export const img = (id: string, w = 1200, q = 80) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;

export const IMAGES = {
  heroSky: "1436491865332-7a61a109cc05",
  roadTrip: "1469854523086-cc02fe5d8800",
  windowSunset: "1488085061387-422e29b40080",
};

export type Category = "Theme parks" | "City" | "Nature";

export type TravelPackage = {
  id: string;
  title: string;
  country: string;
  days: number;
  nights: number;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  category: Category;
  tag?: string;
  /** destination city in PLACES, used for the route on the boarding pass */
  placeId: string;
};

export const PACKAGES: TravelPackage[] = [
  { id: "tokyo", placeId: "tyo", title: "Tokyo Disney & Neon Nights", country: "Maihama & Shibuya, Japan", days: 6, nights: 5, price: 1490, rating: 4.9, reviews: 1532, image: "1542051841857-5f90071e7989", category: "Theme parks", tag: "Bestseller" },
  { id: "singapore", placeId: "sin", title: "Sentosa & Universal Days", country: "Sentosa, Singapore", days: 4, nights: 3, price: 689, rating: 4.8, reviews: 1204, image: "1525625293386-3f8f99389edd", category: "Theme parks", tag: "Family pick" },
  { id: "chongqing", placeId: "ckg", title: "Chongqing City Lights", country: "Chongqing, China", days: 5, nights: 4, price: 590, rating: 4.7, reviews: 842, image: "1783368935179-dbb0e2004ab8", category: "City", tag: "Trending" },
  { id: "osaka", placeId: "osa", title: "Osaka Universal & Old Kyoto", country: "Osaka & Kyoto, Japan", days: 6, nights: 5, price: 1290, rating: 4.8, reviews: 987, image: "1589452271712-64b8a66c7b71", category: "Theme parks" },
  { id: "fukuoka", placeId: "fuk", title: "Kyushu Onsen Trail", country: "Fukuoka & Beppu, Japan", days: 6, nights: 5, price: 1190, rating: 4.8, reviews: 463, image: "1698790473387-4e09197c7a38", category: "Nature" },
  { id: "seoul", placeId: "sel", title: "Seoul Palaces & Nami Island", country: "Seoul, South Korea", days: 5, nights: 4, price: 890, rating: 4.7, reviews: 1018, image: "1517154421773-0529f29ea451", category: "City" },
  { id: "australia", placeId: "syd", title: "Sydney & Great Ocean Road", country: "Sydney, Australia", days: 9, nights: 8, price: 2390, rating: 4.9, reviews: 376, image: "1506973035872-a4ec16b8e8d9", category: "Nature", tag: "Long trip" },
  { id: "swiss", placeId: "zrh", title: "Swiss Alps by Rail", country: "Interlaken, Switzerland", days: 8, nights: 7, price: 2890, rating: 4.9, reviews: 322, image: "1530122037265-a5f1f91d3b99", category: "Nature" },
];

export const DESTINATIONS = [
  { placeId: "tyo", name: "Tokyo & Fuji", country: "Japan", image: "1490806843957-31f4c9a91c65", trips: 236 },
  { placeId: "ckg", name: "Chongqing", country: "China", image: "1723242015581-54006fff9204", trips: 214 },
  { placeId: "sin", name: "Singapore", country: "Singapore", image: "1508964942454-1a56651d54ac", trips: 143 },
  { placeId: "fuk", name: "Fukuoka", country: "Japan", image: "1605088298038-2876387a80c1", trips: 97 },
  { placeId: "syd", name: "Sydney", country: "Australia", image: "1523482580672-f109ba8cb9be", trips: 68 },
  { placeId: "hkg", name: "Hong Kong", country: "China", image: "1536599018102-9f803c140fc1", trips: 121 },
];

export const PLANS = [
  {
    name: "Light",
    blurb: "A carry-on and a good bed",
    price: 290,
    features: ["Economy seat, 7kg carry-on", "3-star city hotel", "Airport rail pass", "10GB travel eSIM"],
  },
  {
    name: "Plus",
    blurb: "Room to stretch out",
    price: 690,
    featured: true,
    features: ["23kg checked bag", "4-star hotel with breakfast", "Private airport pickup", "Seat selection", "Travel insurance"],
  },
  {
    name: "Signature",
    blurb: "Upgraded at every step",
    price: 1390,
    features: ["Premium economy seat", "Two 23kg checked bags", "Boutique hotel", "Private transfers both ways", "One guided day tour", "Fast-track security"],
  },
  {
    name: "Private",
    blurb: "Everything arranged for you",
    price: 2790,
    features: ["Business class seat", "Suite at a 5-star hotel", "Private driver every day", "Personal trip planner", "Skip-the-line tickets", "Free date changes"],
  },
];

export const TESTIMONIALS = [
  {
    quote: "Two full days at Tokyo Disney and we never once queued for a taxi. The kids still talk about the DisneySea night show.",
    name: "Pimchanok S.",
    place: "Bangkok, Thailand",
    trip: "Tokyo Disney & Neon Nights",
    avatar: "1597349789235-c8e2c85880d1",
  },
  {
    quote: "My wife and I wanted a slow trip. Two nights of onsen in Yufuin, the hells of Beppu, and trains that were never a minute late.",
    name: "Thanawut P.",
    place: "Chiang Mai, Thailand",
    trip: "Kyushu Onsen Trail",
    avatar: "1525748822304-6807cb1348ab",
  },
  {
    quote: "Chongqing at night looks unreal. Our guide knew exactly where to stand for the Hongyadong lights, and the hotpot was the best meal of the trip.",
    name: "Chanida K.",
    place: "Phuket, Thailand",
    trip: "Chongqing City Lights",
    avatar: "1771757019737-4468ded75c97",
  },
];
