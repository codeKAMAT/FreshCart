# @freshcart/mobile — React Native (Expo SDK 58)

The FreshCart checkout as a native Android/iOS app, in the final **paper-and-pen (V5) design**. It shares one domain package with the web prototype, [`@freshcart/core`](../../packages/core): pricing, slot calendar, validation, English/Arabic copy, mock API and analytics schema. Only the UI layer differs.

## Start screen: pick a scenario

The app opens on a scenario picker, so a reviewer can walk every path without setup:

| Scenario | What it shows |
|---|---|
| **Sara · returning shopper** | Saved address, usual slot and card: Basket → Pay (2 taps) |
| **New guest** | Delivery details → time → payment, with blur validation and focus on the first error |
| **Empty basket** | "Order again": last week's shop back in one tap |
| **Slot sells out** | The slot is taken while paying, and a bottom sheet offers the 3 nearest times |
| **Card declined** | Clear banner, "you haven't been charged", CVC cleared, retry succeeds |
| **Offline** | Dark offline banner, basket kept, Pay waits for the network |
| **Slow network** | Spinner, and after 2.5 s a "you won't be charged twice" banner |

The back arrow on the basket (or the Android back button) returns to the picker. The picker also switches the whole app to **Arabic (RTL)**.

## What's native about it

- **V5 design system (paper and pen):** warm paper and ink, Fraunces headings, Geist UI text, Geist Mono prices, Caveat for handwritten margin notes, a red pen for errors and notes, a highlighter on totals, sticky notes for the one thing worth noticing on each screen, and real product photos (Unsplash License). Tokens live in `src/theme.ts`; components in `src/ui.tsx`.
- **Thumb-zone footer:** the ink pill shows the action on the start side and the amount (Geist Mono) on the end side, above the gesture bar.
- **Motion:**
  - quantity and totals "bump" when they change;
  - the declined banner shakes once;
  - the sold-out sheet slides up;
  - on success, the circle springs in and the tick scales in.
  - All of it is skipped when the OS "reduce motion" setting is on.
- **Haptics:** a light tap on quantity changes, a warning on a sold-out slot or a form error, success or error on payment.
- **Android back button and gesture** step back through checkout instead of quitting.
- **Platform wallet:** the express button reads *Apple Pay* on iOS and *Google Pay* on Android (mocked).
- **Correct keyboards and autofill:** `keyboardType`, `inputMode`, `autoComplete` and `textContentType` on every field.
- **Accessibility:**
  - 44 pt minimum targets;
  - roles and states on every control;
  - `announceForAccessibility` for quantity, errors and payment;
  - live regions on banners.
- **Interruptions:** basket, address, slot and step persist with AsyncStorage. Card data is never stored.

## Run

```bash
npm install                 # from the repo root (npm workspaces)
npm run mobile              # Expo dev server
npx expo run:android        # dev build (native modules: fonts, haptics, async-storage)
```

## Release APK (local, no EAS)

```bash
cd apps/mobile
npx expo prebuild --platform android
echo "sdk.dir=$HOME/Library/Android/sdk" > android/local.properties   # prebuild --clean removes it
cd android
JAVA_HOME=$(/usr/libexec/java_home -v 17) ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
# → android/app/build/outputs/apk/release/app-release.apk
```

Release builds are signed with the debug keystore (Expo's default), which is fine for sideloading a prototype. For the Play Store, use an upload keystore or `eas build`.

## Known limits

- `Intl.DateTimeFormat#formatRange` and `Intl.PluralRules` aren't guaranteed on Hermes, so `@freshcart/core` falls back to manual formatting and CLDR Arabic plural rules.
- Light theme only. The V5 dark palette hasn't been designed yet; the web prototype keeps its dark mode.
- Fraunces, Geist Mono and Caveat have no Arabic glyphs, so Arabic uses IBM Plex Sans Arabic for every role (no handwriting in Arabic).
- "Save address as" and "Save card" are visual only in the prototype.
