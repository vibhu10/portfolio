# Smart Portfolio V4 / VIBHU OS
## Public surfaces
- /recruiter/ — evidence-based exact keyword match, shareable matched-skill links, Gemini tailored resume draft (review before use), illustrative editable service estimator.
- /case-study/?name=... — case-study content and mixed-device gallery sourced from published records. Architecture diagrams and numerical outcomes are not invented; add verified records if desired.
- /insights/ — deliberately published articles and consent-confirmed testimonials.
- /client/ — verified account login/registration; owner assigns existing verified accounts. Client-visible summary/milestones, private deliverables/invoices, feedback and milestone approvals. Registration alone grants no project access. Verify email redirect configuration in Auth.
## Admin
- VIBHU OS: manual financial ledger (separate currencies), tasks, contracts, invoice draft PDF, due-date briefing, client workspaces, AI interview/research/audit/blog/contract/analytics drafts, browser voice dictation and local navigation. No legal, tax, payment or delivery guarantees.
- Operations: private recovery snapshot download, explicit public GitHub metadata preview and confirmed link update, link monitoring dashboard links. No automatic repository content overwrites.
- Publications: private drafts and explicit publishing. Testimonials require verified consent.
- Security: opt-in TOTP enrollment and session verification; no automatic account enrollment or global AAL2 enforcement. Existing RLS remains authoritative.
- Network-only installable admin shell: no private response or HTML caching; browser install UI varies, no offline private-data mode.
## Database and scheduled jobs
Apply supabase/portfolio_v4.sql, portfolio_v4_snapshots.sql, portfolio_v4_radar.sql in order. All new private tables use RLS and owner/client membership. Private files are in portfolio-client-files (20MB limit; no public URLs). Revocation prevents future downloads, not recall of existing copies.
Daily same-project logical snapshots at 02:15 UTC, 14-day retention. They include selected portfolio/business/client rows, not Auth, storage bytes, all logs, or an offsite backup. Download an encrypted offsite copy and rehearse full recovery separately.
Public Remotive developer feed is collected at 03:17/15:17 UTC and stored at 03:20/15:20 UTC; results are heuristic matches, not verified offers. No applications or outreach are submitted. Existing manual client searches remain. Do not enable the older overlapping GitHub radar scheduler simultaneously.
GitHub link monitor runs daily and on manual dispatch. Only known HTTPS hosts and query-free links; redirects are reported separately, not followed. New hosts are skipped until deliberately allowlisted. No private credentials sent to external project hosts.
## Known limitations / activation
Search Console ownership verification, custom domain/DNS, professional email, Google OAuth calendar/email, full offsite database and file backup, recovery drills, mandatory MFA policy, native real-time voice, multilingual content, SEO pre-rendering for dynamic case studies and automation beyond read-only scheduled scans require further work or account configuration. AI drafts must be reviewed; free-tier provider terms may restrict confidential data. Actual signed-in acceptance testing requires owner/client accounts. Pricing estimator assumptions are illustrative, adjustable and not commitments. No external messages, paid actions, contracts, or invoices are sent automatically.
