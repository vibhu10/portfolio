# JARVIS 2.0 — release checklist

This branch upgrades the public portfolio and owner-only command centre. It is not yet deployed. Do not merge until build checks and the Supabase staging acceptance checks pass.

## Included
- Context-aware visitor and owner conversations; server retrieves only published portfolio fields.
- Browser speech recognition (where supported) and speech synthesis, opt-in; dictated text can be reviewed before sending. Explicit "show projects" / "open skills" navigation commands.
- Expandable chat, visitor inquiry form using the existing contact_messages inbox, and resume link.
- Owner-only job and client search, opportunity scoring, saved opportunities on this device, application and outreach drafts, explicit cloud-stored owner notes.
- Verified Supabase Auth owner email on every private Edge Function request; no reliance on client-provided user IDs or profile roles. Database-backed hourly aggregate AI quota (60 public, 120 owner); no client API key exposure.
- Existing broader CMS RLS policies are not changed by this release; review separately before enabling sensitive integrations. The public global quota can be exhausted by abusive callers: add a bot challenge and upstream per-client rate limiting before high-traffic use.

## Deployment order
1. Back up the Supabase database. Review and run `supabase/jarvis_v2.sql` in the Supabase SQL Editor. It adds only JARVIS memory and quota objects; access is restricted to the service role.
2. In the project Edge Function secrets configure `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) for primary chat, optionally `GEMINI_MODEL` (default gemini-3.5-flash-lite); or configure `OPENAI_API_KEY` for chat when no Gemini key exists. OpenAI Realtime still requires `OPENAI_API_KEY`, optionally `OPENAI_MODEL` (existing default is gpt-5.4-mini; use a model accessible to your API account), `JARVIS_OWNER_EMAIL` (must match the confirmed owner account and existing admin menu), optionally `TAVILY_API_KEY`. Supabase provides its URL, anon and service role secrets. Do not add secret values to GitHub Pages or this repository.
3. Deploy the updated `supabase/functions/jarvis/index.ts` as the existing `jarvis` function, retaining the project's appropriate JWT gateway settings. If the gateway does not support the project's publishable key, configure it to allow public visitor calls; the function explicitly verifies all private modes via Auth. Test both.
4. Verify unauthorized requests to admin, opportunity_search, memory_get, memory_set and health return 403. Verify confirmed owner access, note save/reload/clear, visitor chat without memory, invalid mode rejection, quota 429, and provider failure responses.
5. Verify visitor form creates one contact_messages row visible in the existing admin inbox. Check published projects/skills/experiences are retrieved; hidden projects are never included. Verify microphone permission, voice output, navigation, mobile keyboard and browser without speech support.
6. After successful build/acceptance checks, merge the branch. The existing main-branch GitHub Actions workflow deploys the static website. Roll back by reverting frontend changes and redeploying prior function if necessary; do not drop memory data during rollback.

## Additional integrations

- Public AI responses stream as text deltas, with offline and interrupted-response states.
- Owner-only OpenAI Realtime voice: set `JARVIS_REALTIME_ENABLED=true` after configuring API billing and provider spend limits. Optional `OPENAI_REALTIME_MODEL` defaults to gpt-realtime. The command centre uses WebRTC with a five-minute browser timer and four session starts per owner per hour. The timer is not a server-enforced provider spend cap. Public speech remains browser-based.
- Google integrations: create a Google Cloud OAuth client, enable Gmail and Calendar APIs, and obtain offline consent with scopes `https://www.googleapis.com/auth/gmail.readonly`, `https://www.googleapis.com/auth/gmail.compose`, and `https://www.googleapis.com/auth/calendar.events`. Store `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REFRESH_TOKEN` only in Supabase Edge Function secrets. The existing ChatGPT Gmail/Calendar connections are not reusable website credentials. Revoke consent and remove those secrets to disconnect. Test with your own account and a test calendar before actual meetings.
- Gmail reads recent inbox snippets and creates reviewed drafts, never sends them. Calendar displays upcoming events and creates an explicitly confirmed event after a conflict preflight (not an atomic reservation). Invitations are sent only if a guest is supplied and explicitly confirmed.
- Opportunity radar runs twice daily (08:47 and 20:47 IST approximately, subject to GitHub Actions delays). Set the same strong random `JARVIS_SCAN_SECRET` in GitHub Actions and Supabase secrets and enable repository variable `JARVIS_RADAR_ENABLED=true` only after deployment and smoke tests. Optional `JARVIS_SCAN_QUERY` changes the search. Results are private and persisted in the database. No automatic applications or unsolicited emails.

## Additional acceptance tests
- Verify non-owner calls to all Google, realtime and scan_get modes return 403. Verify scheduled_scan rejects missing or invalid secret.
- Check Google provider consent, inbox read, draft creation (no sending), calendar conflict rejection and approved event creation. Verify revoked credentials fail safely.
- Verify WebRTC setup and disconnect clean up microphone tracks; confirm session billing and quota in staging. Verify SSE interruption and fallback.
- Trigger radar with a valid secret and inspect private results; verify second attempt within the same hour is rejected.

## Remaining limitations
Provider authorization, deployed database/function smoke tests and browser testing are still required. The existing CMS's broader RLS policies need a separate review; this release adds only restricted JARVIS tables. Public bot protection, action audit and idempotency, stronger server-side Realtime duration enforcement, full semantic project retrieval, and automatic external actions are not implemented. Do not enable unsupervised external writes. Saved manually selected opportunities are device-local; scheduled results are stored server-side. 

## Gemini provider
Gemini is preferred when its key is present; OpenAI is used for text only when a Gemini key is absent. Streaming is normalized to the existing browser protocol. No automatic paid fallback on provider errors. On free-tier Gemini, do not store or submit confidential or sensitive data; review Google's data terms and configure an appropriate paid plan before sending private business information. OpenAI Realtime remains separately disabled unless configured. Browser dictation and speech synthesis are available independently.
