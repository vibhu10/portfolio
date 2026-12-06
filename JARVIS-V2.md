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
2. In the project Edge Function secrets configure `OPENAI_API_KEY`, optionally `OPENAI_MODEL` (existing default is gpt-5.4-mini; use a model accessible to your API account), `JARVIS_OWNER_EMAIL` (must match the confirmed owner account and existing admin menu), optionally `TAVILY_API_KEY`. Supabase provides its URL, anon and service role secrets. Do not add secret values to GitHub Pages or this repository.
3. Deploy the updated `supabase/functions/jarvis/index.ts` as the existing `jarvis` function, retaining the project's appropriate JWT gateway settings. If the gateway does not support the project's publishable key, configure it to allow public visitor calls; the function explicitly verifies all private modes via Auth. Test both.
4. Verify unauthorized requests to admin, opportunity_search, memory_get, memory_set and health return 403. Verify confirmed owner access, note save/reload/clear, visitor chat without memory, invalid mode rejection, quota 429, and provider failure responses.
5. Verify visitor form creates one contact_messages row visible in the existing admin inbox. Check published projects/skills/experiences are retrieved; hidden projects are never included. Verify microphone permission, voice output, navigation, mobile keyboard and browser without speech support.
6. After successful build/acceptance checks, merge the branch. The existing main-branch GitHub Actions workflow deploys the static website. Roll back by reverting frontend changes and redeploying prior function if necessary; do not drop memory data during rollback.

## Not included yet
OpenAI Realtime streaming speech, live text streaming, Gmail or Google Calendar OAuth and actions, scheduled automation, automatic tool execution or proposals with binding estimates, server-side opportunity storage, or project-level semantic search. The current release drafts but does not send messages, book meetings, or submit applications. Do not connect private accounts until scoped OAuth, approval, audit and revocation controls are implemented.
