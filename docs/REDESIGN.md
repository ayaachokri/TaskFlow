# TaskFlow redesign: "Sticker Studio"

## Look and feel
Thick 2px outlines, flat bright fills, hard offset shadows, expressive display type.
Fonts: **Bricolage Grotesque** (headlines, big numbers) + **DM Sans** (UI text).

## Where things live
| Path | What |
|---|---|
| `src/design/` | The design system. Import everything from `'../design'`. |
| `src/design/tokens.ts` | Type scale, spacing, radii, border width, min touch target |
| `src/design/palette.ts` | `buildPalette(theme)`: derives ink, shadow, onPrimary, sticker colours, readable text colours from any of the 20 themes; contrast helpers |
| `src/design/Sticker.tsx` | The base block (outlined face + hard shadow + press-down). Button, Card, Chip, Input, IconButton are built on it |
| `src/context/ThemeContext.tsx` | `useTheme()` → `{ theme, palette, isDark, themeId, setThemeId }` (theme id is cached for instant launch) |
| `src/context/SettingsContext.tsx` | One shared Firestore listener for settings (`useSettings()` re-exports it) |
| `src/context/FeedbackContext.tsx` | Points toast + stamp/level celebrations (remembered per user in AsyncStorage) |
| `src/navigation/` | Stack + custom bottom tab bar (`TabBar.tsx`), tabs: Today, Plan, Rewards, Me |
| `src/utils/taskGroups.ts` | Bucketing (overdue/today/upcoming/anytime/done), sorting, today's progress |
| `src/utils/stats.ts` | Streaks, daily/weekly totals. Uses `completedAt` (falls back to `updatedAt` for old tasks) |
| `src/utils/messages.ts` | Maps English service/validation messages to translation keys at display time |
| `src/hooks/useReduceMotion.ts` | OS "reduce motion" setting; every animation checks it |

## Rules of thumb
- Never hard-code colours or font sizes in a screen: use `palette.*`, `<Text variant=…>` and the tokens.
- Text on a coloured fill: `tone="onPrimary"` for primary, `tone="onSticker"` for sun/coral/mint/sky/lilac.
- Text colour for links: `tone="primary"` (uses `primaryText`, adjusted to be readable on the theme).
- New user-facing string → add the key to **both** `en` and `fr` in `constants/translations.ts` (a type error tells you if one is missing).
- Icon-only buttons need a `label` (it is the screen-reader name).

## Data model change
Tasks have an optional `completedAt` (set on completion, cleared when un-completing). Old tasks fall back to `updatedAt`.
If your Firestore security rules restrict task fields, add `completedAt`.

## Bottom sheets
The task and reward forms open as **native form sheets** (`presentation: 'formSheet'` in `RootNavigator.tsx`; react-native-screens, no extra package). Their layout is `design/Sheet.tsx`: it sizes to its content and scrolls past 80% of the screen height, and avoids `flex: 1` because native sheets only partly support it. If a sheet misbehaves on some device, set `USE_BOTTOM_SHEETS = false` at the top of `RootNavigator.tsx` to get the old full-screen slide-up modal back.

## Recurring tasks
Daily / weekly / monthly tasks really repeat now (`utils/recurrence.ts`, `services/taskservice.ts`):
- Completing one keeps it as a normal completed task (points, streaks, stats all count it) and creates the **next occurrence** in the same atomic write (new `recurrenceNextId` field links them).
- The next due date stays on the original schedule (no drift), always lands in the future, and monthly dates clamp (Jan 31 → Feb 28/29). A repeating task with no due date repeats from today at 09:00.
- Un-completing deletes the auto-created next occurrence (unless that one was already completed).
- To stop a series: edit the open occurrence and set Repeat to "One-time".
- Reminders (1 day / 1 hour before) are scheduled for each new occurrence.

## Sound and haptics
`services/effects.ts` is the only place that touches `expo-audio` / `expo-haptics`. Sounds are in `assets/sounds/` (generated WAVs; swap in your own files with the same names).
Taps give a light tick (every interactive sticker and tab), completing a task or redeeming a reward gives a success buzz + chime, stamps/level-ups play the celebration sound. Settings → Feedback toggles both. If the native modules are missing from the installed build, calls silently do nothing.

## Known limitations / ideas
- Focus Mode and App Blocking are not implemented (hidden in Settings).
- Firebase keys are hard-coded in `app.config.ts` while `.env` is unused (web API keys are not secret, but pick one place).
- `react-native-chart-kit` is no longer used: `npm uninstall react-native-chart-kit`.

## Manual test checklist (run on a device)
**Auth**: register (valid / invalid email / short password / mismatched passwords) · log out · log in · wrong password shows a translated message · back button on Login/Register.
**Tasks**: create (title only) · create with due date + time · edit · delete (swipe and from the form) · empty title shows inline error · saving creates exactly ONE task · complete / un-complete · "+10 pts" toast on completion only · overdue label appears for past due dates.
**Recurring**: create a daily task due today → complete it → a new one appears for tomorrow with the same title/priority and the toast says "Next: …" · un-complete → the new one disappears · weekly and monthly the same · complete a task that is several days overdue → next one is in the future · set Repeat to One-time on the open copy → completing it creates nothing.
**Sound / haptics**: complete a task → buzz + chime · tapping buttons/tabs → light tick · Settings → Feedback toggles silence each one independently · phone on silent → no sound (haptics still work).
**Sheets**: open the + button and tap a task and a reward → the form slides up as a sheet with a handle and ✕ · swipe down closes it · tap a text field → keyboard does not hide the field you are typing in (scroll if needed) · date and time pickers work inside the sheet · small phone and tablet-size screens · rotate · Save and Delete still close it · TalkBack/VoiceOver reads the title and the Close button.
**Reminders**: due-time reminder arrives 1 day / 1 hour before (set a task ~65 min ahead) · none after completing or deleting.
**Today**: greeting by time of day · ring updates · every filter chip · sort toggle · empty state with no tasks · skeleton on cold start.
**Plan**: Day strip scrolls, dots correct · Week arrows and tap-to-day · Month heatmap, arrows, tap-to-day · "Today" chip · tasks without due date do not appear.
**Rewards**: points = 10 × completed − redeemed costs · create / edit / delete reward · cannot redeem when too poor · redeem asks for confirmation · stamps unlock · **celebration appears once** and not again after restart.
**Stats / Me**: charts show sensible values · Statistics opens from Me and the back button returns · level bar matches Rewards.
**Settings**: all 20 themes apply instantly and persist after restart · language EN ⇄ FR switches every screen · Large text enlarges text · notifications toggle · log out.
**Themes** (spot-check Back in Black, Champagne, Storm, Moonlight): buttons readable, secondary text readable, dark status bar icons on light themes.
**Accessibility**: turn on OS "Reduce motion" → no confetti/springs, screens fade · TalkBack/VoiceOver reads tab names, checkboxes ("checked"), icon buttons · text still fits with system font size at maximum.
**Rotation / small phones**: nothing clipped on a ~360 dp wide screen.
