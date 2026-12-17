import type { TravelPackage } from "./data";

export type Day = { title: string; text: string };

/** Day-by-day plan for each package (one entry per day). */
export const ITINERARIES: Record<string, Day[]> = {
  tokyo: [
    { title: "Arrive in Tokyo", text: "Airport pickup, then an evening in Shinjuku's lantern-lit Omoide Yokocho." },
    { title: "Tokyo Disneyland", text: "A full day in the park with priority entry. Stay on for the evening parade and fireworks." },
    { title: "Tokyo DisneySea", text: "The harbour park and its rides, then the night show over the water." },
    { title: "Old and new Tokyo", text: "Senso-ji in Asakusa, the Shibuya Crossing, and sunset from the Shibuya Sky deck." },
    { title: "Mount Fuji day trip", text: "The Chureito Pagoda viewpoint and a lakeside lunch at Kawaguchiko." },
    { title: "Departure", text: "A last morning for shopping in Ginza, then your transfer to Haneda." },
  ],
  singapore: [
    { title: "Arrive in Singapore", text: "Transfer to Marina Bay. Evening light show under the Supertrees at Gardens by the Bay." },
    { title: "Universal Studios Singapore", text: "A full day on Sentosa with an Express Pass for the busiest rides." },
    { title: "Sentosa island", text: "S.E.A. Aquarium in the morning, the cable car across the harbour, and sunset at Siloso Beach." },
    { title: "Departure", text: "The Rain Vortex at Jewel Changi before your flight home." },
  ],
  chongqing: [
    { title: "Arrive in Chongqing", text: "Check in near Jiefangbei. After dark, the eleven lit-up storeys of Hongyadong." },
    { title: "The mountain city", text: "The monorail that runs through a building at Liziba, the Yangtze River cableway and Ciqikou old town." },
    { title: "Wulong Karst", text: "A day among the Three Natural Bridges and the caves of the Wulong gorge." },
    { title: "Hotpot and the rivers", text: "A free afternoon, a Chongqing hotpot dinner, then a night cruise where two rivers meet." },
    { title: "Departure", text: "Breakfast noodles, then your transfer to Jiangbei Airport." },
  ],
  osaka: [
    { title: "Arrive in Osaka", text: "Transfer from Kansai Airport. Street food under the neon signs of Dotonbori." },
    { title: "Universal Studios Japan", text: "A full day in the park with an Express Pass, so you ride more and queue less." },
    { title: "Osaka Castle and Shinsekai", text: "The castle park in the morning, then kushikatsu below Tsutenkaku tower." },
    { title: "Kyoto", text: "Fushimi Inari's red gates, Kiyomizu-dera and an evening walk in Gion." },
    { title: "Nara day trip", text: "The great Buddha of Todai-ji and the deer of Nara Park." },
    { title: "Departure", text: "A morning in Shinsaibashi, then the train to Kansai Airport." },
  ],
  fukuoka: [
    { title: "Arrive in Fukuoka", text: "Check in at Hakata. Ramen at the riverside yatai stalls in Nakasu." },
    { title: "Dazaifu and Ohori Park", text: "Dazaifu Tenmangu shrine and its plum trees, then a slow loop of Ohori Park." },
    { title: "Yufuin", text: "The scenic train into the hills, Lake Kinrin's morning mist and a night at a ryokan with onsen." },
    { title: "The hells of Beppu", text: "Steaming hot-spring pools in every colour, and a lunch cooked in volcanic steam." },
    { title: "Back to the city", text: "Canal City, Fukuoka Tower and sunset over Momochi Beach." },
    { title: "Departure", text: "The subway is two stops from Hakata to the airport." },
  ],
  seoul: [
    { title: "Arrive in Seoul", text: "Transfer to Myeongdong and an evening of street food." },
    { title: "Palaces in hanbok", text: "Gyeongbokgung in a rented hanbok, then the alleys of Bukchon Hanok Village and Insadong." },
    { title: "Nami Island", text: "Tree-lined paths on Nami Island and a rail bike along the Gangchon line." },
    { title: "Lotte World", text: "The indoor theme park by day, then the view from the Seoul Sky deck at night." },
    { title: "Departure", text: "A last coffee in Seongsu, then the airport rail link to Incheon." },
  ],
  australia: [
    { title: "Arrive in Sydney", text: "Transfer to Circular Quay and an evening walk around the harbour." },
    { title: "Sydney Harbour", text: "A tour inside the Opera House, the Harbour Bridge on foot and the ferry to Manly." },
    { title: "Blue Mountains", text: "The Three Sisters lookout and the Scenic World railway into the rainforest." },
    { title: "Bondi to Coogee", text: "The clifftop coastal walk, with swims along the way." },
    { title: "Fly to Melbourne", text: "Short flight south, then laneway coffee and Queen Victoria Market." },
    { title: "Great Ocean Road", text: "A full day on the coast road to the Twelve Apostles." },
    { title: "Phillip Island", text: "Koalas in the afternoon and the little penguins coming ashore at dusk." },
    { title: "Dandenong Ranges", text: "The Puffing Billy steam train through the forest and a Yarra Valley winery lunch." },
    { title: "Departure", text: "Transfer to Melbourne Airport for your flight home." },
  ],
  swiss: [
    { title: "Arrive in Zurich", text: "Train to Lucerne and an evening on the Chapel Bridge." },
    { title: "Mount Titlis", text: "The rotating cable car up to the glacier and the cliff walk at the top." },
    { title: "Golden Pass to Interlaken", text: "A panorama train over the Brünig Pass, past three lakes." },
    { title: "Valley of waterfalls", text: "Staubbach and Trümmelbach falls in Lauterbrunnen, lunch in Wengen." },
    { title: "Jungfraujoch", text: "The cogwheel railway to the Top of Europe and its ice palace." },
    { title: "Grindelwald First", text: "The Cliff Walk, Bachalpsee lake and the mountain cart ride down." },
    { title: "Mürren and Schilthorn", text: "A car-free village walk, then the revolving summit restaurant." },
    { title: "Departure", text: "Train back to Zurich for your flight." },
  ],
};

/** What's in the price, from the package's length plus a few signature extras. */
export function inclusions(p: TravelPackage) {
  const extras: Record<string, string[]> = {
    tokyo: ["1-day Tokyo Disneyland ticket", "1-day Tokyo DisneySea ticket"],
    singapore: ["Universal Studios Singapore ticket with Express Pass", "Sentosa cable car"],
    chongqing: ["Wulong Karst entry and transfer", "Night river cruise"],
    osaka: ["Universal Studios Japan ticket with Express Pass", "Kansai area rail pass"],
    fukuoka: ["Northern Kyushu rail pass", "One night in a ryokan"],
    seoul: ["Hanbok rental", "Lotte World and Seoul Sky tickets"],
    australia: ["Sydney to Melbourne flight", "Great Ocean Road day tour"],
    swiss: ["Swiss Travel Pass", "Jungfraujoch ticket"],
  };
  return [
    "Return flights from Bangkok",
    `${p.nights} nights' accommodation`,
    "Daily breakfast",
    "Airport transfers",
    ...(extras[p.id] ?? []),
    "24/7 trip support",
  ];
}

export const NOT_INCLUDED = ["Travel insurance", "Visa fees", "Lunches and dinners unless stated"];
