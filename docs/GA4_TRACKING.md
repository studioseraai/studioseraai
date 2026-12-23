# Studio Seraai public website analytics

Existing GA4 web stream: https://studioseraai.com (measurement ID supplied by the gallery). The production Vercel variable `NEXT_PUBLIC_SERAAI_GA_ID` enables the client tag when it contains that valid measurement ID. Leave the variable unset to keep the feature inactive.

## Before enabling production collection
- Reuse the existing GA4 property/web stream, not a new property.
- Turn Enhanced measurement **off** on the web stream. Page views and website-specific interactions are explicitly sent by the gallery; automatic history views would duplicate them, and automatic outbound links, form interactions and site searches could capture unwanted text. No Measurement Protocol API secret is needed.
- Verify that no other Google tag is injected by a tag manager, CDN, or legacy platform. The runtime also avoids configuring a second Google tag if it detects one.
- Set `NEXT_PUBLIC_SERAAI_GA_ID` in production only and rebuild the project.

## Events
- `page_view` once on entry/route change (sanitized canonical public path)
- `view_artwork`, `view_artist`, `view_exhibition`, `view_article`, `view_collection`, `view_search`
- `whatsapp_click`, `phone_click`, `directions_click`, `gallery_search`
- `generate_lead`: only after a successful website contact/portfolio response, not an attempted submission. It includes a fixed `lead_type` category; WhatsApp click is an intent signal, not a completed message or sale.

All events require a positive analytics choice on the public production site. Raw search query, raw outbound URL, contact/inquiry message or personal data, and arbitrary campaign text are not sent. Public content IDs and generic page type/title, canonical path, referrer origin, plus allowlisted source/medium values are used. Private OS, API, and preview hostnames are excluded. Analytics preferences in the footer lets visitors change consent, and the privacy notice describes the choice. No Google Signals, advertising personalization, or ad storage is enabled by this implementation.

## Verification
Run `pnpm test` and `NEXT_PUBLIC_SERAAI_GA_ID=<measurement-id> VERCEL=1 pnpm run build`. On the actual site, use a clean browser and confirm no Google tag loads before permission or on decline. Allow analytics, visit an artwork page and the contact page, check the event names in GA4 Realtime or DebugView. Never send a fake real inquiry merely to test an event. Revoke consent and confirm tracking stops. Create GA4 custom dimensions as needed for page_type, content_id and lead_type; mark generate_lead as a key event. The existing Search Console property can be linked in GA4 Admin > Product links > Search Console links. Historical reports and realtime receipt are distinct from local tests.
