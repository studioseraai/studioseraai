# SEO / AEO / GEO: public gallery discovery

## Step 02: page-specific keyword mapping

The four core pages read the same public Supabase keyword table used by website search. Only the exact assigned keywords are included on each page (62 homepage, 118 artworks, 18 artists, 22 exhibitions as of 23 December 2026). The metadata survives catalog failure independently and uses the existing five-minute keyword fetch cache. The keywords tag is maintained for Studio Seraai's organizational requirements, **not as a Google ranking mechanism**. Google ignores meta keywords. Titles, descriptions, canonical URLs and concise, useful visible content are the organic-search focus.

## Step 03: content and internal discovery

Six focused collection pages use the current published catalog: oil painting, acrylic, watercolour, abstract art, calligraphy and landscapes. Each includes a genuine metadata-matched artwork selection with individual artwork links. Empty topics are not listed in the sitemap. The existing collection still provides interactive search, artist filtering and the gallery's original design. Canonical artist pages use stable readable URL-safe slugs with a name fingerprint (legacy encoded names redirect) and have crawlable individual links and a link back to the filtered catalog. No thin keyword landing pages, claims about prices, or invented biographies were created.

## Step 04: technical SEO

The sitemap includes canonical published artwork, artist, exhibition and visible journal pages, actual artwork image URLs, core pages and nonempty topic pages. Search result pages and query-filtered collection variants are noindex; private workspace paths remain excluded. Robots.txt permits published artwork and exhibition images while retaining the API exclusion. Metadata is generated on the server with canonical URLs and image-sharing previews.

## Step 05: AEO/GEO groundwork

ArtGallery and WebSite JSON-LD reference the confirmed gallery identity, public contact address, phone, hours and social profiles. Artwork, collection, exhibition, breadcrumb and journal Article structured data use the displayed published content. Existing FAQPage markup is retained and the pages link visitors toward FAQs and contact information. There is no fabricated price, rating, stock, review or publication date. Public crawl rules apply to search bots; no training-specific preference was changed.

No special AI markup or llms.txt is required for Google AI answers; technical eligibility and reader-useful content are the focus. Search Console submission, crawler indexing, impressions, ranking, conversion measurements and external AI citations require verification over time; a ready website is not proof of ranking.

## Validation

Run `pnpm test` and `pnpm run build` with VERCEL=1. Run `SEO_LIVE_TEST=1 node --experimental-strip-types --test tests/website-seo.test.mjs` to verify the live keyword dataset.

## Local SEO expansion

The 40 additional search phrases focus on Karachi, DHA Phase 6, commercial and contemporary galleries, art buying, Pakistani artists and local exhibitions. Search demand and difficulty are unverified; the added terms remain pending validation. The homepage, collection, about and contact pages use natural, location-specific copy and links. The gallery has regular Monday–Saturday hours and closes on Sundays except for special exhibitions.
