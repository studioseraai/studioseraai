# Sheet artwork intake (draft / not activated)

This adds an isolated, add-only intake path for the Artwork Entry spreadsheet. It does not change the existing Excel import, overwrite records, delete records, upload photos, or publish website content.

## Before production
1. Verify a staging clone has the live schema (seraai_records, QR identities and aliases, existing QR trigger); back up production. Review existing SS ID allocation and historical ID records. Test unique SS index with all existing writers and verify legacy imports do not bypass identity policy.
2. Apply the SQL in `supabase/sheet-artwork-intake.sql` to staging. Check function grants and RLS: service_role only, no anonymous/authenticated execution.
3. Deploy the new `sheet-artwork-intake` edge function with custom token auth (verify_jwt=false); set two new private secrets: SERAAI_SHEET_TOKEN (random 32+ characters), SERAAI_SHEET_ID (exact private sheet ID). Never use the Supabase service-role key as the sheet token.
4. Import the prepared workbook as a private Google Sheet and protect output columns R:U. Create a **standalone private owner-only Apps Script** using `scripts/sheet-artwork-intake.gs`, not a shared bound project. Set script properties SERAAI_SHEET_ID, SERAAI_SHEET_TOKEN, SERAAI_INTAKE_URL (HTTPS edge function URL). Authorize spreadsheet and UrlFetch access.
5. In staging, test unauthorized access, missing fields, unknown artist, duplicate old ID, probable duplicate, same request replay, changed payload, simultaneous requests, next SS ID allocation, QR generation, blank optional fields, and error readback. Confirm no website publication and no mutation to existing artwork. Test manual OS creation in parallel (unique index prevents identical SS IDs, but existing manual allocator may need retry handling).
6. After approval and successful staging tests, apply and deploy production, run one real approved row, confirm in OS, and only then run installIntakeTrigger. The trigger polls every five minutes; actual execution can vary. Pause by deleting the trigger.
7. Phase 2: editing existing rows requires explicit conflict handling, audit history, and movement/sales constraints. Do not enable updates in this phase.

No secrets committed. No production migration or deployment was performed for this draft.
