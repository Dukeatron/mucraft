import type { MetadataRoute } from "next";
import { siteConfig } from "@/site.config";

/** Index the landing page only (SPEC §14 phase 9). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/$", "/terms"], disallow: ["/ticket/", "/v/", "/admin", "/find", "/join", "/api/", "/dev/"] },
    host: siteConfig.siteUrl,
  };
}
