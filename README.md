# KIVO

**One App. Your Entire Life.**

KIVO is an Arabic-first personal operating system for life and business, beginning with an Android-first mobile experience.

## Current implementation

- Expo + React Native + TypeScript
- Android application identifier: `com.kivo.app`
- Arabic-first dashboard and five-tab navigation
- Supabase email/password authentication, persisted sessions, and protected navigation
- Google OAuth sign-in through Supabase Auth with a native Android deep-link return (`kivo://google-auth`)
- Tasks: cloud loading, creation, completion updates, and deletion
- Projects: cloud loading, creation with optional description, and deletion
- Finance: cloud income/expense records with create, edit, delete, and per-currency summaries
- Supabase tables: profiles, tasks, projects, and finance_entries
- Row Level Security enabled on all four public tables
- Public Supabase URL and publishable key are configured as client-side defaults in `lib/supabase.ts`; optional Expo public environment variables can override them
- SecureStore is used for persisted authentication sessions

## Google OAuth setup required

The app-side Google sign-in flow is implemented, but Google sign-in will not work until the provider is enabled in the Supabase Dashboard:

1. In Supabase, open **Authentication → Sign In / Providers → Google** and enable Google.
2. Create a Google OAuth **Web application** client in Google Auth Platform.
3. Add the Supabase project's Auth callback URL shown in the Google provider settings to Google's **Authorized redirect URIs**.
4. Paste the Google Client ID and Client Secret into the Supabase Google provider settings and save.
5. In Supabase **Authentication → URL Configuration → Redirect URLs**, add exactly `kivo://google-auth`.

Do not put the Google Client Secret in this repository or in the mobile app. Supabase holds it server-side.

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

A GitHub Actions workflow runs the TypeScript check on pushes and pull requests. Android preview builds are produced through EAS.

## Known limitations / next work

- Google OAuth requires the one-time Google Cloud and Supabase provider configuration described above.
- Existing task and project records from the earlier AsyncStorage prototype are not automatically migrated; cloud screens currently read the signed-in user's Supabase records.
- Offline write queue and conflict handling are not implemented.
- Email confirmation behavior depends on the Supabase Auth settings.
- A successful OAuth login and device-level Android test must be confirmed after provider configuration.
- AI assistant, permissions, bilingual UI, and production release pipeline remain future work.

## Product principles

1. Ship real, testable software in verified stages.
2. Never claim a feature is production-ready before testing.
3. Protect sensitive data and require explicit user consent.
4. Support Arabic and English.
