// app/listing/[id]/page.js
//
// BUG FIX: [SEO] Add dynamic Open Graph meta tags for Product (Listing) pages
// ─────────────────────────────────────────────────────────────────────────────
// Root cause:
//   The root app/layout.js only exports a *static* `metadata` object that
//   applies site-wide defaults.  Individual listing pages never exported their
//   own metadata, so every listing URL shared on WhatsApp, LinkedIn or Twitter
//   showed only the generic site title — no product image, no price, nothing.
//
// Fix:
//   Export `generateMetadata` from the listing page.  Next.js 15 calls this
//   function at request time, passes the dynamic `params`, and merges the
//   returned object on top of the root layout defaults.  Social crawlers then
//   read the resulting <head> and render a rich preview card.
//
// References:
//   https://nextjs.org/docs/app/api-reference/functions/generate-metadata
// ─────────────────────────────────────────────────────────────────────────────

import { notFound } from "next/navigation";

/* ── Constants ──────────────────────────────────────────────────────────────── */

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ||
  "https://campusmart.app"; // fallback for safety

const SITE_NAME = "CampusMart";

/* ── Data helper ─────────────────────────────────────────────────────────────
   Uses the existing public listings API so no DB import is needed here.
   The fetch is de-duplicated by Next.js automatically if the page component
   calls the same URL — both calls share a single network request per render.
──────────────────────────────────────────────────────────────────────────── */

async function getListing(id) {
  try {
    const res = await fetch(`${BASE_URL}/api/listings/public/${id}`, {
      // Cache for 60 s so social crawlers get fast responses, but product
      // edits (title / price changes) still propagate quickly.
      next: { revalidate: 60 },
    });

    if (!res.ok) return null;

    const data = await res.json();
    // The API may return { listing: {...} } or the object directly
    return data?.listing ?? data ?? null;
  } catch {
    return null;
  }
}

/* ── generateMetadata ────────────────────────────────────────────────────────
   Next.js calls this before rendering the page.  The returned object is
   merged into <head> — filling in og:*, twitter:*, and canonical tags that
   were completely missing before this fix.
──────────────────────────────────────────────────────────────────────────── */

export async function generateMetadata({ params }) {
  const listing = await getListing(params.id);

  // ── Graceful 404 fallback ──────────────────────────────────────────────────
  if (!listing) {
    return {
      title: `Listing not found | ${SITE_NAME}`,
    };
  }

  // ── Derived values ─────────────────────────────────────────────────────────

  const pageUrl = `${BASE_URL}/listing/${params.id}`;

  // listings.images is an array of objects: { url, thumbnailUrl, fileId, … }
  // Fall back gracefully when there are no images.
  const primaryImage =
    listing.images?.[0]?.url ??
    listing.images?.[0] ?? // support plain-string fallback
    `${BASE_URL}/og-default.png`; // static default OG image in /public

  const title = listing.title
    ? `${listing.title} | ${SITE_NAME}`
    : SITE_NAME;

  // Build a concise, informative description
  const descriptionParts = [listing.description?.slice(0, 140)];
  if (listing.price != null) descriptionParts.push(`₹${listing.price}`);
  if (listing.condition) descriptionParts.push(`Condition: ${listing.condition}`);
  if (listing.college) descriptionParts.push(`at ${listing.college}`);
  const description = descriptionParts.filter(Boolean).join(" · ");

  // ── Return metadata object ─────────────────────────────────────────────────
  return {
    // ── <title> and <meta name="description"> ─────────────────────────────
    title,
    description,

    // ── Open Graph (Facebook, LinkedIn, WhatsApp, iMessage, Slack, …) ─────
    openGraph: {
      title: listing.title,
      description,
      url: pageUrl,
      siteName: SITE_NAME,
      type: "website",
      images: [
        {
          url: primaryImage,
          width: 1200,
          height: 630,
          alt: listing.title ?? "Product image",
        },
      ],
    },

    // ── Twitter / X card ──────────────────────────────────────────────────
    // "summary_large_image" shows the full-width image preview on Twitter/X.
    twitter: {
      card: "summary_large_image",
      title: listing.title,
      description,
      images: [primaryImage],
    },

    // ── Canonical URL (prevents duplicate-content SEO penalties) ──────────
    alternates: {
      canonical: pageUrl,
    },
  };
}

/* ── Page component ──────────────────────────────────────────────────────────
   Keep your existing JSX here — only the metadata export above is new.
   The listing data is fetched once and shared via Next.js's request
   de-duplication cache.
──────────────────────────────────────────────────────────────────────────── */

export default async function ListingPage({ params }) {
  const listing = await getListing(params.id);

  if (!listing) {
    notFound(); // renders Next.js 404 page
  }

  // ── Replace the JSX below with your actual page component ────────────────
  return (
    <main>
      {/* Your existing listing page JSX goes here */}
      <h1>{listing.title}</h1>
    </main>
  );
}