# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HeartConnect is an AI-powered personality analysis and relationship compatibility platform built with React 18, TypeScript, Vite, and Supabase. It combines Vedic wisdom with modern psychology to help individuals find compatible partners and couples strengthen relationships.

**Live**: https://connect.poojabharat.com | **Deployed on**: Railway.com

## Commands

```bash
# Development
npm run dev                    # Dev server on port 5174 (host 0.0.0.0)
npm run build                  # tsc && vite build
npm run preview                # Preview production build

# Testing - Jest (unit/integration)
npm test                       # All Jest tests
npm test -- path/to/test.test.ts  # Single test file
npm run test:watch             # Watch mode
npm run test:coverage          # With coverage report
npm run test:unit:fast         # Fast unit tests (75% workers, 5s timeout)
npm run test:integration       # Integration tests only

# Testing - Playwright (E2E)
npm run test:e2e               # All E2E tests
npm run test:e2e:headed        # With browser UI visible
npm run test:e2e:debug         # Debug mode
npm run test:e2e -- path/to/test.e2e.ts  # Single E2E test

# Code quality
npm run lint                   # ESLint
```

## Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite + TailwindCSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions, Realtime)
- **UI**: Radix UI primitives, Lucide icons, Framer Motion
- **Charts**: Chart.js + react-chartjs-2, Recharts
- **Testing**: Jest (jsdom) for unit/integration, Playwright for E2E

### Three User Journeys

The app serves three user types with distinct flows, all routed through `SmartRouteGuard` and `SmartDashboardSelector`:

1. **Individual Seekers** (singles): Registration -> Assessment -> Individual Dashboard -> Invite partners -> Compatibility testing
2. **Couples (Compatibility)**: Both register -> Both complete assessments -> Multi-dimensional compatibility report
3. **Couples (Therapy)**: Register -> Assessments -> Coach assignment -> Behavioral change programs -> Progress tracking

User roles (`admin`, `coach`, `couple_creator`, `couple_invitee`) are determined by email in `src/lib/config.ts`. The `SmartDashboardSelector` (`src/components/routing/SmartDashboardSelector.tsx`) auto-routes users to the appropriate dashboard based on journey type.

### Key Modules

**Routing** (`src/components/routing/`):
- `SmartRouteGuard` - Role-based access control with journey awareness. Wraps protected routes in `App.tsx`.
- `SmartDashboardSelector` - Auto-detects user journey type and redirects to the correct dashboard.

**Auth** (`src/contexts/AuthContext.tsx`):
- Provides `useAuth()` hook with `user`, `userJourney`, `signIn`, `signOut`, `determineUserJourney`.
- `AuthUser` type (from `src/types/auth.ts`) includes role, profile, and journey completion status.
- Role determination via `getUserRole()` in `src/lib/config.ts` (email-based matching).

**Database layer** (`src/lib/database.ts`, ~3000 lines):
- All Supabase queries are centralised here. Every component uses this module for data access.
- `callTherapyOperation()` calls the Supabase Edge Function `therapy-portal-operations` for server-side operations requiring elevated permissions.
- Types defined in `src/types/database.ts` and `src/types/auth.ts`.
- All tables use Row Level Security (RLS). Never bypass RLS.

**Config** (`src/lib/config.ts`):
- `publicConfig` - Centralised env var access that works in both Vite browser and Jest/Node environments.
- `isCoach(email)`, `isAdmin(email)`, `getUserRole(email)` - Role helper functions.

**Supabase client** (`src/lib/supabase.ts`):
- Single `createClient` instance exported and used by database.ts and other modules.

### Assessment System

**Unified Assessment** (`src/components/assessment/EnhancedAssessmentModule.tsx`):
A single modular assessment with 8 sections (138 total questions):
- **Core** (required, 76 questions) - 22 relationship domains, Big Five, attachment style
- **MBTI** (optional, 16 questions) - Personality type via `calculateMBTIType()` in `src/services/analysis-service.ts`
- **Values** (optional, 8 questions, 8 categories) - Values profile via `calculateValuesProfile()` in `src/services/analysis-service.ts`
- **Attachment Style**, **Love Languages**, **Emotional Intelligence**, **Family Patterns**, **Stress & Coping** (optional sections)

Both MBTI and Values results write to the `assessment_results` table (discriminated by `result_type` column), NOT to separate `mbti_results`/`values_results` tables.

**Spiritual Analysis** (`src/components/spiritual/`):
- Vedic astrology, palmistry, numerology, handwriting, voice analysis
- Each modality uses `supabase.functions.invoke('spiritual-analysis')` via `src/services/aiAnalysisService.ts`

### Compatibility Scoring

Weighted multi-dimensional: MBTI (30%) + Values (25%) + Vedic (20%) + Psychological (15%) + Communication (10%). Results include strengths, challenge areas, communication guide, and 90-day action plan.

### Coach System

`src/components/coach/` - Dashboard for therapists managing couples. Supports habit breaking, emotional regulation, communication skills programs. Progress tracked via `progress_tracking` table.

`src/lib/coaching-engine.ts` - AI-powered coaching plan generation.

### Realtime

`src/lib/realtime/` contains `websocket-manager.ts` and `subscription-manager.ts` for Supabase realtime channels (messaging, progress updates, assessment completion).

### Database (59+ tables)

Core table groups:
- **Users**: `user_profiles`, `user_consents`
- **Couples**: `couples`, `couple_members`, `compatibility_partnerships`, `compatibility_invitations`, `compatibility_results`
- **Assessments**: `assessments`, `assessment_questions`, `assessment_submissions`, `assessment_responses`, `assessment_results`, `domain_scores`
- **Assessment Results**: `assessment_results` (unified table with `result_type` discriminator for mbti, values, domain scores)
- **Vedic**: `astrology_birthdata`, `birth_chart_calculations`, `palmistry_submissions`, `numerology_profiles`, `handwriting_submissions`, `voice_submissions` (each with corresponding `_results` tables)
- **AI Acharya**: `acharya_conversations`, `acharya_sessions`, `acharya_user_context_cache`
- **Coaching**: `coaches`, `coach_assignments`, `coaching_plans`, `coaching_tasks`, `habit_tracking`, `progress_tracking`

Migrations in `supabase/migrations/`.

## Code Conventions

- **Components**: PascalCase functional components with TypeScript
- **Files**: PascalCase for components, camelCase for utilities
- **Styling**: TailwindCSS utility classes only, no custom CSS files
- **Imports**: `@/` alias maps to `src/` (configured in jest.config.cjs and tsconfig)
- **Error boundaries**: `ErrorBoundary` component wraps at the route level
- **Logging**: Use `logger` from `src/lib/logger.ts`
- **TypeScript**: Strict mode (`noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`)

## Environment Variables

Required in `.env.local` (all client-side vars need `VITE_` prefix):
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

## Testing Notes

- **Jest config**: `jest.config.cjs` - jsdom environment, babel-jest transform, 30s default timeout
- **Playwright config**: `playwright.config.ts` - global setup/teardown in `tests/e2e/`, 120s timeout
- **Path aliases in tests**: `@/` -> `src/`, `@tests/` -> `tests/`
- **Playwright browsers**: Run `npx playwright install` before first E2E run
- **E2E reports**: `test-results/html-report/`, view with `npm run test:e2e:report`
- Jest transforms `@supabase` and `lucide-react` from node_modules (see `transformIgnorePatterns`)

## Build Configuration

Vite produces manual chunks: `react-vendor`, `supabase`, `ui-vendor`, `chart`. Production builds use Terser to strip console logs and debugger statements. Sourcemaps disabled in production. Chunk size warning limit set to 1000KB.
