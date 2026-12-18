import type { Metadata } from "next";
import { Caveat, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { BookingProvider } from "@/components/booking";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });

// Absolute base for share images. On Vercel the production URL is picked up automatically;
// set NEXT_PUBLIC_SITE_URL when hosting elsewhere.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

const description = "Search flights, hotels, rental cars and experiences, then book a trip and keep every boarding pass in one place with Okaeri.";
const title = "Okaeri | Find your next getaway";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: "Okaeri",
  // A portfolio piece, shared by link: keep it out of search results so nobody mistakes it for a real booking site.
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: "Okaeri",
    title,
    description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${jakarta.variable} ${outfit.variable} ${caveat.variable} h-full antialiased`}>
      <body className="min-h-full overflow-x-clip font-sans">
        <BookingProvider>{children}</BookingProvider>
      </body>
    </html>
  );
}
