# Public website search

The global search dialog now submits to `/search?q=...`. The dialog fetches public suggestions from `/api/gallery/search-keywords`. Search results link to the destination already assigned in `public.seo_keywords` and also show matching public catalog artworks, artist names and exhibitions. The Artworks page continues to filter its catalog and recognizes exact mapped collection keywords.

Set `SERAAI_SEARCH_URL` to the Supabase project URL and `SERAAI_SEARCH_PUBLIC_KEY` to its modern publishable key in the website deployment environment (not the private integration token). The adapter selects only keyword, category, target_page and priority. It uses the existing anonymous SELECT policy, a five-minute fetch cache, safe internal destination allowlisting, pagination and a bounded timeout. No database writes, migrations or private-gallery data are needed.

Broad buying/collector phrases recommend browsing the collection; they do not imply a particular artwork is available, certified, affordable or otherwise suitable. Medium/style searches use relevant catalog metadata. Exact exhibition and artist SEO phrases retain their database-assigned destination and may show specific matching published content separately.

Tests: `node --experimental-strip-types --test tests/website-search.test.mjs`. To include the live integration check (at least 220 unique keywords), supply the two search environment variables to the same command.
