/**
 * Backend HTTP routes (sitemap, robots.txt, etc.)
 *
 * Uses Express mounted on Meteor's WebApp for custom server routes.
 */

import express from "express";
import { buildSitemaps } from "express-sitemap-xml";
import { WebApp } from "meteor/webapp";
import { PromptsCollection } from "/imports/api/prompts";

const app = express();

// =============================================================================
// Configuration
// =============================================================================

/**
 * Get the base URL for the sitemap.
 * In production, this should be your actual domain.
 */
const getBaseUrl = (): string => {
  // Use ROOT_URL from Meteor settings, fallback to localhost
  return process.env.ROOT_URL || "http://localhost:3000";
};

// =============================================================================
// Sitemap
// =============================================================================

/**
 * Generate all URLs for the sitemap.
 * Includes static routes and dynamic prompt pages.
 */
const getSitemapUrls = async (): Promise<string[]> => {
  const urls: string[] = [];

  // Static pages
  urls.push("/");
  urls.push("/prompts");
  urls.push("/account");

  // Dynamic pages: published prompts
  const publishedPrompts = await PromptsCollection.find(
    { status: "published" },
    { fields: { _id: 1 } },
  ).fetchAsync();

  for (const prompt of publishedPrompts) {
    urls.push(`/prompts/${prompt._id}`);
  }

  return urls;
};

app.get("/sitemap.xml", async (_req, res) => {
  try {
    const urls = await getSitemapUrls();
    const baseUrl = getBaseUrl();
    const sitemaps = await buildSitemaps(urls, baseUrl);
    const sitemap = sitemaps["/sitemap.xml"];

    res.header("Content-Type", "application/xml");
    res.header("Cache-Control", "public, max-age=3600"); // Cache for 1 hour
    res.status(200).send(sitemap);
  } catch (error) {
    console.error("Sitemap generation error:", error);
    res.status(500).send("Error generating sitemap");
  }
});

// =============================================================================
// Robots.txt
// =============================================================================

app.get("/robots.txt", (_req, res) => {
  const baseUrl = getBaseUrl();

  const robotsTxt = `# Robots.txt for ${baseUrl}
User-agent: *
Allow: /

# Sitemaps
Sitemap: ${baseUrl}/sitemap.xml

# Disallow admin/dashboard areas from indexing
Disallow: /dashboard/
`;

  res.header("Content-Type", "text/plain");
  res.header("Cache-Control", "public, max-age=86400"); // Cache for 24 hours
  res.status(200).send(robotsTxt);
});

// =============================================================================
// Mount Express on Meteor
// =============================================================================

WebApp.connectHandlers.use(app);
