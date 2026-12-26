# Continuation report
## Phase 1 (notifications)
Fixed: reminder setting was ignored; reopened tasks lost reminders; editing a completed task scheduled reminders; a scheduling failure after saving reported "create failed".
Verified: `npx tsc --noEmit`, `node --experimental-strip-types tests/reminders.test.mjs` (planning logic only).
Not verified: delivery on an Android device; Firebase reads/writes.
Limits: Android may delay inexact alarms; reminders for changes made on another device update when this app is opened.
## Next
1. Points: derived from currently completed tasks, so deleting one removes its points. Add a per-user reward ledger keyed by task id, backfilled from completed tasks; add history.
2. Add Firestore security rules to the repo (none included) and check the console's rules.
3. Tasks: categories (optional field, no migration), search/filter/sort review, offline saves that wait forever.
4. Planning, statistics, UI review of every screen; then device testing and README roadmap.

## Phase 2 (part 1)
Deleting a completed task now sets `archived: true` instead of removing it, so points, streaks and stats are kept. Rewards shows the last 10 completions. Type check only; not tested against Firebase or on a device. Left: weekly streaks, more milestones.

## Phase 3
Added optional task categories, search, category filter, and a 4s limit on waiting for offline create/edit. Offline changes are held in memory only, so closing the app before reconnecting loses them. Type check and search tests only; not tested on a device.

## Phase 4
Plan: overdue tasks on Today, add a task for the selected day, weekly done/total. Month history includes deleted completed tasks. Type check and unit tests only.

## Phase 5
Statistics: today/week/month counts, week streak, completed vs pending, achievement progress. Daily streak no longer shows 0 before the first completion of the day. Type check and unit tests only. UI polish pending screenshots.

## Phase 6
Type check (including unused-code flags), unit tests and Android JS export run in the sandbox.
`firestore.rules` is a proposed rules file: it has not been tested or deployed. Compare it with the console first.
Open: device and Firebase testing, successful EAS build, notification delivery, UI polish, npm audit review, extra achievement milestones.

## Botanical redesign, step 1
Seven botanical themes added to the existing theme picker; existing themes and saved choices are kept. Type check and contrast test only. Next: System mode, custom theme editor, typography, screens, garden.

## Theme controls
System/Light/Dark, custom colour editor with preview and contrast warning, save/copy/delete personal themes. Custom themes are stored on the device only (not synced). Type check and existing tests only; UI not tried on a phone.

## Customisation
Font (modern/serif/system), card corners and density, stored on the device. Text inputs keep the default font. Type check and existing tests only.

## Screen redesign: Home
Tagline, Little Sprout, lighter progress card, 7-day strip, search and categories behind a button. Type check only. Other screens not yet redesigned.

## Garden
Five growth stages and five unlockable plants derived from completed tasks; planted choices saved in settings. Type check and logic tests only.

## Pixel art
Sprout in empty states, Golden Bloom on achievements, garden growth animation (respects reduce motion), optional seasonal decoration.

## Visual correction
Botanical themes: thin sage outlines, no hard shadows or dot grid, less rounded chips. Profile garden preview and unclipped labels; Plan no longer shows "empty" beside overdue tasks. Still to refine: Rewards stamps, New Task form, calendar cards.

## Cottage garden art
Original layered scene (scripts/make_garden_art.py, assets/garden). Seasonal toggle removed until the scene has seasonal layers. Not yet viewed on a device.

## Redesign pass
Journal component style on all themes, migration off cached Moonlight, new day/dusk colours, new tab bar. Not yet seen on device.

## Component reshape
Leaf-cornered panels and tags, task rows instead of boxed cards, botanical achievement plates. Not yet seen on device.

## Botanical Storybook
Pixel art replaced by original watercolor-style PNGs (scripts/make_storybook_art.py); new day/dusk palette. The TabBar and layouts are unchanged in this step. Not yet seen on device.
