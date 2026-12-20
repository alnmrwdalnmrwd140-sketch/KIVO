# KIVO

**One App. Your Entire Life.**

KIVO is an Arabic-first personal operating system for life and business, beginning with an Android-first mobile experience.

## Current implementation

- Expo + React Native + TypeScript
- Android application identifier: `com.kivo.app`
- Arabic-first dashboard and five-tab navigation
- Task and project screens with local-device persistence
- Supabase project with profiles, tasks, projects, and finance tables
- Row Level Security enabled on all four public tables
- Supabase email/password sign-up and sign-in screen
- Session restoration and protected navigation when Supabase environment variables are configured
- Sign-out action in Settings

## Supabase environment

Create a local `.env` file from `.env.example` and set:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Use the Supabase **publishable** key only. Never put a `service_role` or secret key in the mobile app or commit secrets to Git.

For the KIVO Supabase project, the project URL is available in the Supabase dashboard. Configure the same two variables in the EAS build environment before creating a standalone build. Restart Expo after changing environment variables.

If these variables are absent, the app keeps its local-first prototype behavior and does not enforce sign-in.

## Run locally

```bash
npm install
npx expo start
```

Preview with Expo Go during development. A standalone Android APK/AAB still needs EAS configuration, a build, installation, and device testing.

## Known limitations / next work

- Task and project screens currently persist on the device; cloud synchronization is not yet implemented.
- Finance screen is still a placeholder; finance entry CRUD and summaries are not yet implemented.
- Email confirmation behavior depends on the Supabase Auth settings.
- No end-to-end test or Android device test has been completed yet.
- AI assistant, permissions, bilingual UI, automated tests, and release pipeline remain future work.

## Product principles

1. Ship real, testable software in verified stages.
2. Never claim a feature is production-ready before testing.
3. Protect sensitive data and require explicit user consent.
4. Support Arabic and English.
