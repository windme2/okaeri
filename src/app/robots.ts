import type { MetadataRoute } from "next";

// Crawlers stay allowed so they can read the noindex tag set in the root layout.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
  };
}
