import type { MetadataRoute } from "next";
import {
  getPublishedCaseStudies,
  getPublishedLabProjects,
  getPublishedPortfolioItems,
} from "@/lib/content/public";

export const dynamic = "force-dynamic";

const routes = [
  "", "/about", "/divisions", "/services", "/solutions", "/projects", "/case-studies",
  "/labs", "/research", "/careers", "/assessment", "/contact", "/privacy", "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const [portfolio, caseStudies, labProjects] = await Promise.all([
    getPublishedPortfolioItems(),
    getPublishedCaseStudies(),
    getPublishedLabProjects(),
  ]);
  return [
    ...routes.map((route) => ({
      url: `${base}${route}`,
      changeFrequency: route === "" ? "weekly" as const : "monthly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...portfolio.map((item) => ({ url: `${base}/projects/${item.slug}`, lastModified: item.published_at ?? undefined, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...caseStudies.map((study) => ({ url: `${base}/case-studies/${study.slug}`, lastModified: study.published_at ?? undefined, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...labProjects.map((project) => ({ url: `${base}/labs/${project.slug}`, lastModified: project.published_at ?? undefined, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
