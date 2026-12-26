<div align="center">

<img src="assets/logo.png" alt="Task Flow logo" width="220">

# TaskFlow

**Grow at your own pace.**

A mobile productivity app that turns finished tasks into points, stamps and a small watercolor garden.

![React Native](https://img.shields.io/badge/React_Native-0.81-526B50?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK_54-344B3C?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-6F8A5E?logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-12-B8795D?logo=firebase&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Android-79634D?logo=android&logoColor=white)

[Preview](#preview) · [Features](#features) · [Architecture](#architecture) · [Getting started](#getting-started)

</div>

---

## Preview

<table>
  <tr><td align="center" valign="top" width="25%"><img src="docs/screenshots/welcome.jpg" alt="Welcome" width="200"><br><sub><b>Welcome</b><br>Sign up or log in</sub></td><td align="center" valign="top" width="25%"><img src="docs/screenshots/home.jpg" alt="Today" width="200"><br><sub><b>Today</b><br>Daily progress and garden</sub></td><td align="center" valign="top" width="25%"><img src="docs/screenshots/task-list.jpg" alt="Tasks" width="200"><br><sub><b>Tasks</b><br>Search, filters, overdue</sub></td><td align="center" valign="top" width="25%"><img src="docs/screenshots/planning.jpg" alt="Plan" width="200"><br><sub><b>Plan</b><br>Day, week and month</sub></td></tr>
  <tr><td align="center" valign="top" width="25%"><img src="docs/screenshots/add-task.jpg" alt="New task" width="200"><br><sub><b>New task</b><br>Priority, category, repeat</sub></td><td align="center" valign="top" width="25%"><img src="docs/screenshots/rewards.jpg" alt="Rewards" width="200"><br><sub><b>Rewards</b><br>Points, levels, stamps</sub></td><td align="center" valign="top" width="25%"><img src="docs/screenshots/statistics.jpg" alt="Statistics" width="200"><br><sub><b>Statistics</b><br>Rates and streaks</sub></td><td align="center" valign="top" width="25%"><img src="docs/screenshots/profile.jpg" alt="Me" width="200"><br><sub><b>Me</b><br>Garden and shortcuts</sub></td></tr>
</table>

## About

To-do lists are good at recording what is left and poor at showing what you have achieved. TaskFlow is for students and anyone organizing everyday responsibilities who wants planning to feel calm and progress to feel visible.

What sets it apart is the link between work and reward: completed tasks earn points, advance streaks, unlock stamps and grow a garden. Missing a day never damages the garden.

## Features

| Area | What you can do |
|:--|:--|
| **Tasks** | Create, edit, complete, reopen and delete tasks, with descriptions, priorities and categories (Work, Study, Personal, Health) |
| **Organization** | Search by title or description, filter by status and category, spot overdue tasks |
| **Planning** | Day, week and month views, due dates, and daily, weekly or monthly repeats |
| **Rewards** | 10 points per completed task, levels every 100 points, 7 collectible stamps, and your own rewards to redeem |
| **Garden** | Five growth stages and unlockable plants based on completed tasks and streaks |
| **Statistics** | Completion rate, daily, weekly and monthly counts, streaks and charts |
| **Reminders** | Local notifications one day and one hour before a due time |
| **Personalization** | System, light and dark modes, 27 built-in themes, custom colors, fonts, card corners and spacing |
| **Comfort** | English and French, large text, sound and haptic feedback |
| **Account** | Email and password sign-in, with data stored per user in Cloud Firestore |

### Current limitations

- Reminder scheduling is implemented and its planning logic is unit-tested, but delivery has **not yet been verified** in an installed Android build.
- Custom themes and layout preferences are stored on the device and do not sync.
- Offline changes are held in memory only, so closing the app before reconnecting loses them.
- iOS is configured but has not been tested.

## Screens

- **Today:** greeting, daily progress, seven-day activity, garden preview and task list.
- **Plan:** switch between day, week and month, and add a task to a chosen date.
- **Add task:** one form for details, priority, category, due date and repetition.
- **Rewards:** available points, level progress, stamps and personal rewards.
- **Me:** profile, totals, garden, and links to statistics and settings.
- **Settings:** appearance, reminders, feedback, language and accessibility.

## Customization

<table>
  <tr><td align="center" valign="top" width="25%"><img src="docs/screenshots/settings.jpg" alt="Appearance" width="200"><br><sub><b>Appearance</b><br>Mode, font, corners</sub></td><td align="center" valign="top" width="25%"><img src="docs/screenshots/themes.jpg" alt="Themes" width="200"><br><sub><b>Themes</b><br>Built-in palettes</sub></td><td align="center" valign="top" width="25%"><img src="docs/screenshots/color-editor.jpg" alt="Color editor" width="200"><br><sub><b>Color editor</b><br>Personal themes</sub></td><td align="center" valign="top" width="25%"><img src="docs/screenshots/preferences.jpg" alt="Preferences" width="200"><br><sub><b>Preferences</b><br>Reminders and language</sub></td></tr>
</table>

## Design: Botanical Storybook

The interface borrows from botanical journals and countryside storybooks while staying a practical mobile app.

- **Earthy palette:** parchment `#F5F0E5`, forest `#344B3C`, woodland `#526B50`, with a forest-dusk dark mode.
- **Original illustrations:** watercolor-style art generated by [`scripts/make_storybook_art.py`](scripts/make_storybook_art.py).
- **Soft, readable UI:** serif headings, leaf-shaped controls and quiet task rows.

## Tech stack

| Technology | Used for |
|:--|:--|
| React Native 0.81, React 19 | Mobile interface |
| Expo SDK 54 | Development tooling, notifications, audio, haptics |
| TypeScript | Static typing |
| Firebase Authentication | Email and password accounts |
| Cloud Firestore | Tasks, rewards and settings |
| React Navigation | Tab and stack navigation |
| AsyncStorage | On-device appearance preferences |
| react-native-svg, react-native-chart-kit | Icons, progress rings and charts |
| EAS Build | Cloud Android builds |

## Architecture

```mermaid
flowchart TD
    UI[Screens and components] --> Hooks[Hooks and context]
    UI --> Design[Design system and themes]
    Hooks --> Logic[Pure logic: stats, planning, streaks, garden]
    Hooks --> Services[Services]
    Services --> Auth[Firebase Authentication]
    Services --> DB[(Cloud Firestore)]
    Services --> Notify[Local notifications]
```

```text
src/
├── components/   Feature components (task card, garden, stamps, charts)
├── constants/    Themes, translations, categories, points
├── context/      Auth, theme, settings and feedback providers
├── design/       Reusable UI primitives and tokens
├── hooks/        Data subscriptions and app behavior
├── navigation/   Stack, tabs and custom tab bar
├── screens/      Application screens
├── services/     Firebase, notifications and effects
├── types/        Shared TypeScript types
└── utils/        Testable calculations
assets/           Logo, icons, sounds and illustrations
tests/            Logic tests
firestore.rules   Proposed per-user security rules
```

## Getting started

### Prerequisites

- Node.js 22.6 or newer, and npm
- A Firebase project
- An Android phone or emulator
- For local Android builds: Android Studio and JDK 17

### 1. Install

```bash
git clone https://github.com/ayaachokri/TaskFlow.git
cd TaskFlow
npm install
```

### 2. Configure Firebase

1. In the Firebase console, enable **Email/Password** authentication and create a **Cloud Firestore** database.
2. Register a web app, then put its values in the `extra` section of `app.config.ts` (`firebaseApiKey`, `firebaseAuthDomain`, `firebaseProjectId`, `firebaseStorageBucket`, `firebaseMessagingSenderId`, `firebaseAppId`).
3. Review `firestore.rules` and test it before publishing it to your project.
4. If a query asks for a composite index, open the link in the error message to create it.

### 3. Run

Quick preview in [Expo Go](https://expo.dev/go) (SDK 54). Notification support is limited there.

```bash
npx expo start --go
```

Build and run locally on an emulator, or on a phone with USB debugging:

```bash
npm run android
npx expo run:android --device
```

Or build a development client in the cloud. Forks should first replace the EAS `projectId` in `app.config.ts` with their own.

```bash
npx eas-cli@latest build --profile development --platform android
npx expo start --dev-client
```

### 4. Check

```bash
npx tsc --noEmit
node --experimental-strip-types tests/reminders.test.mjs
node --experimental-strip-types tests/search.test.mjs
node --experimental-strip-types tests/plan.test.mjs
node --experimental-strip-types tests/streaks.test.mjs
node --experimental-strip-types tests/themes.test.mjs
node --experimental-strip-types tests/garden.test.mjs
```

## Roadmap

- [x] Initial project setup
- [x] Core application structure
- [x] Task management
- [x] Daily, weekly and monthly planning
- [x] Rewards and achievement system
- [x] Productivity statistics
- [ ] Notification improvements (device verification)
- [ ] UI/UX refinement
- [ ] Final testing and optimization

**Ideas for later:** synced custom themes, persistent offline storage, a visual color picker, seasonal garden decorations, more stamps and automated interface tests.

## Author

**Aya Chokri** · [GitHub](https://github.com/ayaachokri)

## License

No license has been specified for this project yet.
