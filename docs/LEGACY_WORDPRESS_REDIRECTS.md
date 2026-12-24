# WordPress URL migration recovery — 2026-12-24

## Evidence
The original private WordPress catalogue in Supabase contains 577 products,
567 with status publish. 557 have a unique explicit wordpressProductId link
to a current published artwork and all 557 target URLs appear in the live XML
sitemap (746 unique URLs on audit date). No product IDs were matched by title
alone. Ten published legacy products have no verified destination and return
404 rather than misleading redirects. Draft/trash products are not restored.

Only public historical slugs and IDs and current public paths are embedded in
the redirect map. No private staging data, operational fields, or images are
copied into the repo. No database or publication changes are needed.

The audit confirmed 401 responses for sampled legacy /product/, /product-category/,
 /shop, /the-artists, /about-us, /contact-us and /exhibitions paths before the fix.
The stored catalogue provides exact product slugs, not the former complete
permalink configuration. The compatibility layer supports standard WooCommerce
/product/<slug>, /index.php/product/<slug>, and WordPress product query forms.
68 historical artist-category names map to current canonical artist pages,
using normalized term-name slugs and a small number of punctuation aliases.
The original exact taxonomy permalink configuration is not available; archive
paths use standard WooCommerce conventions, and common equivalent page aliases
are supported. Do not infer further patterns from title alone. Search Console
historical landing-page/404 reports can reveal additional custom paths.

## Behavior
Server-side 301 for GET/HEAD requests, canonical https://studioseraai.com
destination, before OS basic auth. Unknown legacy paths return true 404 and
noindex. All modern routes and privileged OS routes remain unchanged. Next.js
may normalize a trailing slash with its built-in permanent redirect first.

## Maintain
Retain historical URL mappings long-term. Review affected mappings before
unpublishing artwork or changing canonical artist URLs. The map is intentionally
a static snapshot, not a live database or API lookup. Re-verify the 557 mappings
against the live sitemap whenever the public catalogue changes. For a removed
artwork with no equivalent, remove its mapping to return 404 rather than
redirect it to an unrelated page. Do not add redirects to sitemap as URLs.
