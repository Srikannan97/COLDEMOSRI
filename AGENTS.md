**HeartConnect Agents Plan**

- **Scope:** Map implemented features, identify gaps, and define agents to deliver the end-to-end experience described on the landing page and README.
- **Status:** Many core UX flows exist; backend schema, RLS policies, and several secure operations and data pipelines are incomplete or stubbed.

**Implemented**
- **Landing UX:** Rich marketing/SEO pages and sections: `CouplesLanding`, `Hero`, `Services`, `About`, `Testimonials`, `Resources`, with local SEO components (`SEOHead`, `StructuredData`, `LocalSEOProvider`, `LocationContent`).
- **Auth & Roles:** Supabase Auth wrapper (`AuthContext`) with role inference and profile bootstrap via edge function. Role-aware routing via `AuthGuard`.
- **Onboarding:** Couple creation and partner join using pair code in `CoupleRegistration` invoking `supabase/functions/therapy-portal-operations`.
- **Consent:** `ConsentManagement` with 8 granular consent toggles (includes handwriting) and branching to spiritual flow or assessment.
- **Spiritual Collection:** `SpiritualDataCollection` wizard for Palmistry, Astrology, Numerology, Handwriting; saves JSON/context via `document_attachments` and base rows to `palmistry_submissions`, `astrology_birthdata`, `numerology_profiles` (paths assumed).
- **Assessment:** `AssessmentModule` loads active assessment, persists responses live, completes submissions, and triggers coaching plan generation when both partners finish.
- **Analysis & Plan (client-side):** `coaching-engine.ts` integrates domain gaps, risk index, and spiritual context to create `relationship_analysis`, `coaching_plans`, and partner `coaching_tasks`.
- **Couple Dashboard:** `CouplesDashboard` with monitoring (`MonitoringDashboard`), actions (`ActionDashboard` + `MessagingCenter`), and assessment link; pair-code prompt if only one partner.
- **Coach Views:** `CoachLogin`, `CoachDashboard`, `CoachClientDashboard` scaffolds exist with role gating.
- **Edge Functions:**
  - `therapy-portal-operations`: create profile, create couple, join couple, stubs for plan/analysis.
  - `secure-operations`: secure admin/coach operations scaffolding.
  - `send-contact-email`: contact form via Resend.
- **Config & Security Docs:** `src/lib/config.ts` for public envs; `docs/SECURITY.md` accurately explains VITE_ scope and server-only secrets.

**Missing / Gaps**
- **Database Schema:** Only one migration present (`20250819112715_lively_butterfly.sql` data-seeding). Missing creation and RLS policies for all referenced tables/views:
  - Tables: `user_profiles`, `app_users`, `couples`, `couple_members`, `consents`, `assessments`, `questions`, `question_options`, `submissions`, `responses`, `relationship_analysis`, `coaching_plans`, `coaching_tasks`, `partner_messages`, `therapy_sessions`, `homework`, `document_attachments`, `palmistry_submissions`, `astrology_birthdata`, `numerology_profiles`.
  - Views: `v_partner_domain_scores`, `v_couple_risk_index`, `v_couple_domain_gaps`.
  - RLS: per-role, per-couple enforcement on every table; coach/admin exceptions where appropriate.
- **Storage:** Palm photo uploads are not implemented; code fakes paths. Need Supabase Storage buckets, upload APIs, and secure access policies.
- **Edge Ops:** `generate_coaching_plan`/`create_analysis` return placeholders; should orchestrate plan/task creation with authorization and audit logging.
- **Assessment Seed:** No migration seeding the 40-question assessment and options.
- **Security:** Explicit RLS policies, rate limiting for functions, and audit trails are not in the repo. Consent-driven field-level exposure not enforced server-side.
- **Coach Assignment:** Coaches currently can see all couples. Need assignment model and policies.
- **Email Templates:** Contact email is implemented; no coach notification emails or assessment completion notifications.
- **Env Hygiene:** `.env.example` contains non-placeholder keys; ensure real secrets are not committed and production uses server-side envs only.

**Agents Overview**

- **Onboarding Agent**
  - Purpose: Register Partner A, create couple + profile; allow Partner B to join via pair code.
  - Inputs: First/last name, email/password, optional coach invite.
  - Tools: Supabase Auth; Edge op `create_couple_with_profiles` / `join_couple_with_profiles`.
  - Output: `couples` row, `couple_members` (A/B), `user_profiles`, pair code.
  - Status: Implemented client; backend ops present; depends on schema and RLS.

- **Consent Agent**
  - Purpose: Capture privacy and analysis consents; gate downstream flows.
  - Inputs: 8 boolean toggles.
  - Tools: `consents` upsert; route control.
  - Output: `consents` record and next-step navigation.
  - Status: Implemented UI + persistence; requires RLS and table.

- **Spiritual Intake Agent**
  - Purpose: Collect optional spiritual data (Palmistry, Astrology, Numerology, Handwriting).
  - Inputs: Photos, birth data, names, writing samples, detailed context.
  - Tools: Supabase Storage (images); `palmistry_submissions`, `astrology_birthdata`, `numerology_profiles`, `document_attachments` for JSON context.
  - Output: Stored artifacts + JSON context linked to couple/user.
  - Status: UI and JSON persistence implemented; image upload/storage and encryption missing; tables/rls missing.

- **Assessment Agent**
  - Purpose: Deliver 40-question assessment; autosave; completion state.
  - Inputs: Responses (Likert/multi/text).
  - Tools: `assessments`, `questions`, `question_options`, `submissions`, `responses`.
  - Output: Completed submission rows.
  - Status: UI implemented; needs schema seed + views for scoring.

- **Analysis Agent**
  - Purpose: Compute partner domain scores, gaps, risk index, and synthesize strengths/growth areas incl. spiritual insights.
  - Inputs: Responses via views; spiritual tables; consents.
  - Tools: DB views (`v_partner_domain_scores`, `v_couple_risk_index`, `v_couple_domain_gaps`); `relationship_analysis` insert.
  - Output: `relationship_analysis` record displayed in `MonitoringDashboard`.
  - Status: Client computation wrapper present; SQL views and table creation missing.

- **Coaching Plan Agent**
  - Purpose: Create plan and personalized tasks per partner based on gaps, risk, and spiritual context.
  - Inputs: Analysis results; domain gaps; role/consents.
  - Tools: `coaching_plans`, `coaching_tasks`; server-side generation via edge function for authority.
  - Output: Active plan with prioritized tasks.
  - Status: Client generator implemented; needs secure server orchestration and tables.

- **Messaging Agent**
  - Purpose: Partner↔Partner and Coach↔Partner messaging (private/public as needed).
  - Inputs: Message content, recipient IDs, visibility.
  - Tools: `partner_messages` with RLS and read receipts.
  - Output: Threads visible in `MessagingCenter`.
  - Status: DB API implemented; UI exists; needs schema + RLS.

- **Coach Agent**
  - Purpose: Coach login, dashboard, client list, per-couple analysis view, plan/task management.
  - Tools: `user_profiles.role`, couple assignment model (missing), analytics queries.
  - Status: UI scaffolds; needs assignment model, policies, and views.

- **Secure Ops Agent**
  - Purpose: High-privilege actions (bulk messaging, admin ops, plan generation) with service role key.
  - Tools: `secure-operations` edge function; Deno runtime; server env.
  - Status: Scaffolds present; needs concrete operations, input validation, and auditing.

- **Email Agent**
  - Purpose: Send contact form and system notifications.
  - Tools: `send-contact-email` edge function via Resend.
  - Status: Contact implemented; add coach notifications for key events.

**Gantt-Style Roadmap**
- Phase 1: Database + Security
  - Add full DDL migrations for all tables and views; enable RLS and policies; create Storage buckets and policies.
  - Seed 40-question assessment and options.
  - Wire Storage upload in spiritual intake.
- Phase 2: Server Orchestration
  - Move plan/analysis generation to `therapy-portal-operations` with proper auth and audit.
  - Implement coach assignment and restrict coach data visibility.
  - Add email notifications for signup, partner join, assessment completion.
- Phase 3: Polishing & UX
  - Finish Sessions and Settings tabs; add coach task creation; add progress tracking.
  - Add rate limiting, input validation, error observability for edge functions.

**Acceptance Criteria**
- Couples can register/join, set consents, optionally provide spiritual data, complete assessment, see analysis, receive a generated plan with tasks, and message privately; coaches see only assigned couples; all data access is enforced via RLS; images stored securely; secrets never exposed to client.

**Operational Checklist**
- Provision env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (client), `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY` (server-only).
- Apply migrations (schema + seed + views) and deploy edge functions.
- Create Storage buckets: `palms`, with signed URL access and policies.
- Update `SpiritualDataCollection` to upload files and store paths.
- Verify RLS and coach assignment by attempting cross-tenant access.

