# KIVO

**One App. Your Entire Life.**

KIVO is an Arabic-first personal operating system for life and business, beginning with an Android-first mobile experience.

## Current implementation

- Expo + React Native + TypeScript
- Android application identifier: `com.kivo.app`
- Arabic-first dashboard and five-tab navigation
- Supabase email/password authentication, persisted sessions, and protected navigation
- Tasks: cloud loading, creation, completion updates, and deletion
- Projects: cloud loading, creation with optional description, and deletion
- Finance: cloud income/expense records with create, edit, delete, and per-currency summaries
- Supabase tables: profiles, tasks, projects, and finance_entries
- Row Level Security enabled on all four public tables
- Public Supabase URL and publishable key are configured as client-side defaults in `lib/supabase.ts`; optional Expo public environment variables can override them
- SecureStore is used for persisted authentication sessions

## Supabase configuration and security

The mobile client uses the Supabase project URL and **publishable** key. These are client-side credentials; Row Level Security is responsible for restricting each user's rows. Never put a `service_role` or secret key in the mobile app or commit secrets to Git.

Optional EAS environment variables:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

All database screens request the authenticated user and rely on the database's RLS policies. Finance records are manual entries only; no bank account or payment provider is connected.

## Run locally

```bash
npm install
npx expo start
```

A GitHub Actions workflow now runs the TypeScript check on pushes and pull requests. A successful run has not yet been confirmed.

Preview and production Android build profiles are defined in `eas.json`. A standalone APK/AAB still requires an authenticated EAS build, installation, and device testing.

## Known limitations / next work

- Existing task and project records from the earlier AsyncStorage prototype are not automatically migrated; cloud screens currently read the signed-in user's Supabase records.
- Offline write queue and conflict handling are not implemented.
- Email confirmation behavior depends on the Supabase Auth settings.
- No successful automated typecheck, end-to-end test, or Android device test has yet been confirmed.
- AI assistant, permissions, bilingual UI, and production release pipeline remain future work.

## Product principles

1. Ship real, testable software in verified stages.
2. Never claim a feature is production-ready before testing.
3. Protect sensitive data and require explicit user consent.
4. Support Arabic and English.
