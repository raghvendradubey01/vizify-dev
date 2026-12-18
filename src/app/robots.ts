import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/auth/", "/dashboard", "/sign-in"],
    },
    sitemap: "https://www.vizify.dev/sitemap.xml",
  };
}
