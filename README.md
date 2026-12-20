# KIVO

**One App. Your Entire Life.**

KIVO is an Arabic-first personal operating system for life and business, beginning with an Android-first mobile experience.

## Implemented foundation

- Expo + React Native + TypeScript
- Android application identifier: `com.kivo.app`
- Arabic-first dashboard and five-tab navigation
- Local task creation and completion (in-memory prototype)
- Local project creation (in-memory prototype)
- Finance overview placeholder with privacy notice
- Settings screen foundation

## Run locally

```bash
npm install
npx expo start
```

Preview with Expo Go during development. A standalone Android APK/AAB still needs to be configured, built, and tested.

## Roadmap

- [x] Initial Android project configuration
- [x] Dashboard and navigation
- [x] Task and project interaction prototypes
- [ ] Persistent local storage
- [ ] Authentication and secure backend
- [ ] AI assistant and permissioned actions
- [ ] Finance records and reporting
- [ ] Automated tests and Android release build

## Product principles

1. Ship real, testable software in verified stages.
2. Never claim a feature is production-ready before testing.
3. Protect sensitive data and require explicit user consent.
4. Support Arabic and English.
