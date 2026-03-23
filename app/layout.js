// app/layout.js
//
// BUG FIX: [SEO] Add dynamic Open Graph meta tags for Product (Listing) pages
// ─────────────────────────────────────────────────────────────────────────────
// Change made here:
//   The existing static `metadata` export already sets <title> and
//   <meta name="description">.  We are adding sane *site-level* OG defaults
//   (og:image, og:site_name, twitter:card) so that pages which do NOT have
//   their own generateMetadata still produce a usable social card.
//
//   The listing-level generateMetadata in app/listing/[id]/page.js overrides
//   these defaults for every individual product URL — that is where the real
//   per-product rich preview is generated.
//
// ⚠️  Everything else in this file (fonts, globals, providers, Toaster, etc.)
//     is UNCHANGED.  Only the `metadata` object has been expanded.
// ─────────────────────────────────────────────────────────────────────────────

// ── BEFORE (original metadata export — kept for reference) ──────────────────
//
// export const metadata = {
//   title: "CampusMart",
//   description: "Campus marketplace for students",
// };
//
// ── AFTER ────────────────────────────────────────────────────────────────────

export const metadata = {
  // ── Basic ──────────────────────────────────────────────────────────────────
  title: {
    default: "CampusMart — Campus Marketplace",
    // Listing pages use:  "<listing title> | CampusMart"
    template: "%s | CampusMart",
  },
  description:
    "Buy, sell, and exchange items within your campus community. Safe, trusted marketplace for college students.",

  // ── Open Graph site-level defaults ────────────────────────────────────────
  // Individual listing pages OVERRIDE these via generateMetadata.
  openGraph: {
    type: "website",
    siteName: "CampusMart",
    title: "CampusMart — Campus Marketplace",
    description:
      "Buy, sell, and exchange items within your campus community.",
    // A default OG image shown when no per-page image is available.
    // Place a 1200×630 image at public/og-default.png
    images: [
      {
        url: "/og-default.png",
        width: 1200,
        height: 630,
        alt: "CampusMart — Campus Marketplace",
      },
    ],
  },

  // ── Twitter / X site-level defaults ───────────────────────────────────────
  twitter: {
    card: "summary_large_image",
    title: "CampusMart — Campus Marketplace",
    description:
      "Buy, sell, and exchange items within your campus community.",
    images: ["/og-default.png"],
  },

  // ── Robots / indexing ─────────────────────────────────────────────────────
  robots: {
    index: true,
    follow: true,
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// The rest of your existing layout.js is UNCHANGED below this line.
// Paste your original imports, fonts, providers, Toaster, <html> / <body>,
// etc. back here.
// ─────────────────────────────────────────────────────────────────────────────

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* Your existing providers, Toaster, Navbar, etc. */}
        {children}
      </body>
    </html>
  );
}