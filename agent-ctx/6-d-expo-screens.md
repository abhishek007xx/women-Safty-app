# Task 6-d — Live Location / Alerts / Assistant / Profile Expo Screens (expo-screens agent)

**Scope:** Build 4 mobile screens for the SafeHer Expo app at
`/home/z/my-project/expo-app/src/screens/`, mirroring the web app's design at
`/home/z/my-project/src/screens/` exactly but using React Native components.

## Files created

### `src/screens/LiveLocationScreen.tsx`
Mirrors `live-location-screen.tsx` from the web app.
- `ScreenHeader` with title "Live Location".
- Map (`MapView` from `@/components/MapView`) with a `LIVE` badge (red pill with a
  pulsing-style white dot) overlaid top-left. While location is loading, an
  `ActivityIndicator` is shown.
- Calls `getCurrentPosition` from `@/lib/location` on mount (via `useEffect`).
  If the device denies permission, falls back to the Delhi default
  `{ lat: 28.6328, lng: 77.219 }` so the screen still renders useful content.
  Result is written to the store via `setUserLocation`.
- Sharing status card — purple/blue solid background (`#5E5CE6`) with a translucent
  white icon tile (`Share2`), "Sharing with X people" title, "Started just now"
  subtitle, and a full-width "Stop Sharing" button that navigates to `home`.
- Current location card — white card with a primary-tinted `MapPin` icon, the
  user's coordinates in monospace, and an "Active / Real-time" status on the right.
- Contacts list — white card with rows for each `emergencyContacts` entry. Each
  row has a gradient-style avatar (initial), name + relation + phone, and a
  Share/Sharing toggle button (green when sharing, gray when not). Wires
  `toggleSharing` from the store.
- Tracking link card — uppercase label, the tracking link shown in a fake input,
  and a "Copy" button. `expo-clipboard` is not installed, so the Copy button
  toggles to a "Copied" check state for 2 s as a UI affordance. A small note with
  a `Clock` icon reads "Link expires when you stop sharing".

### `src/screens/AlertsScreen.tsx`
Mirrors `alerts-screen.tsx` from the web app.
- `ScreenHeader` with title "Safety Alerts".
- Summary stats grid — 3 white cards (High=1 red, Medium=2 orange, Resolved=3 green).
- "Recent Alerts" list with the same 6 hardcoded alerts as the web app (Barakhamba
  Road high, Janpath medium, Connaught Place route deviation info, Ring Road low
  light, Connaught Place safe zone info, Rajiv Chowk crowd density medium).
- Each alert card has: a 3px colored left border (HIGH red, MEDIUM orange, LOW
  blue, INFO green), a tinted emoji icon tile, the alert title, a severity badge
  pill, the description, and a meta row with `MapPin` + location and `Clock` +
  time. HIGH alerts show a full-width red "Find Safer Route" button that
  navigates to `route`.
- "Alert Preferences" CTA card at the bottom — bell icon, title + description,
  chevron right.

### `src/screens/AssistantScreen.tsx`
Mirrors `assistant-screen.tsx` from the web app.
- Wrapped in `KeyboardAvoidingView` (iOS uses `padding` behavior) so the input
  bar stays above the keyboard.
- `ScreenHeader` with title "AI Safety Assistant".
- Header banner — primary-tinted background, primary-colored `Sparkles` avatar
  tile with a green online dot, "SafeHer AI" title, "● Online & ready to help"
  subtitle in green.
- Messages list — `ScrollView` with `scrollToEnd` on messages/loading change.
  User bubbles are primary-blue with white text (right-aligned, bottom-right
  corner flattened). AI bubbles are white with border (left-aligned, bottom-left
  corner flattened) and preceded by a small primary-blue avatar tile with a
  `Sparkles` icon.
- Loading indicator — `ActivityIndicator` inside an AI-style bubble while waiting
  for the assistant response.
- Quick suggestions grid (2 columns) — only shown when `messages.length <= 1`.
  Four buttons (Route green, AlertTriangle orange, Phone red, Shield blue) that
  auto-send their text when tapped.
- Input bar — `TextInput` with "Ask about safety..." placeholder, return key
  "send", and a primary-blue `Send` button. Send is disabled when input is empty
  or while loading.
- AI reply logic — POSTs to a platform-aware URL:
  - Android emulator: `http://10.0.2.2:3000/api/assistant`
  - iOS / others: `http://localhost:3000/api/assistant`
  - Uses a 6-second `AbortController` timeout. On any failure (or non-2xx), falls
    back to a hardcoded safety response listing 112 (emergency), 181 (women's
    helpline), and 1098 (child helpline) plus tips about live location sharing
    and SOS.
- Uses `messages` and `addMessage` from `@/store/app-store` exactly as the web app does.

### `src/screens/ProfileScreen.tsx`
Mirrors `profile-screen.tsx` from the web app.
- `ScreenHeader` with title "Profile" and a right action — a circular `Edit3`
  button in primary blue.
- User card — primary-blue solid background with two decorative translucent white
  circles (top-right and bottom-left) to echo the web gradient. Contains a 64px
  avatar tile with the user's initial, the user's name, and two contact lines
  (`Mail` icon + email, `Phone` icon + phone) in semi-transparent white text.
- Emergency Contacts section — header with `Users` icon in red + "Emergency
  Contacts" title and an "Edit" link. White card with rows for each
  `emergencyContacts` entry: red avatar with initial, name + relation, and a
  green-tinted circular call button. Tapping the call button uses
  `Linking.openURL("tel:PHONE")` (phone is whitespace-stripped first).
- Menu items list — white card with 6 rows: Notifications (orange), Safety
  Settings (green), AI Assistant (blue, navigates to `assistant`), Saved Places
  (purple), App Settings (gray), Help & Support (blue). Each row has a tinted
  icon tile, label + description, and a chevron right.
- App version text centered — "SafeHer v1.0.0" and "Your safety, our priority".
- Logout button — red-outline white card with `LogOut` icon + "Log Out" text,
  wires `logout` from the store.

## Conventions followed
- All styling via `StyleSheet.create` — no inline style objects (only dynamic
  inline styles for per-item colors like alert borders, which cannot be expressed
  statically).
- SafeHer color palette as a `COLORS` constant: `#5E5CE6` primary, `#FF3B30` red,
  `#34C759` green, `#AF52DE` purple, `#FF9500` orange, `#1A1A2E` text,
  `#71717A` muted, `#F4F4F6` bg, `#FFFFFF` cardBg.
- Icons from `lucide-react-native`. Typed icon refs use the exported `LucideIcon`
  type (the previous agent's `BottomNav` and `MapView` use the same convention).
- Font sizes follow the spec: 12 small, 14 body, 16 subtitle, 20 heading (headers
  come from the shared `ScreenHeader` which uses 17 for its title).
- `ScrollView` used for the lists; the assistant screen also uses `ScrollView`
  for the message stream with `scrollToEnd` on new messages.
- `KeyboardAvoidingView` wraps the AssistantScreen so the input bar stays above
  the keyboard.
- `Linking.openURL("tel:...")` is used for the profile call buttons, with a
  `.catch(() => {})` to silently handle unsupported cases.
- All 4 files typecheck cleanly. (The only `tsc` errors in `expo-app` come from
  other screens not yet built — `SplashScreen`, `LoginScreen`, `HomeScreen`, etc.
  referenced by `AppNavigator`, plus a pre-existing `SosScreen` issue that is out
  of scope for this task.)

## Dependencies on other agents' work
- `@/store/app-store` — used `useAppStore`, `emergencyContacts`, `sharingContacts`,
  `toggleSharing`, `user`, `logout`, `showScreen`, `messages`, `addMessage`,
  `userLocation`, `setUserLocation`, and the `SafetyAlert` type. All exist as
  defined by agent 5+7.
- `@/components/ScreenHeader` — used as-is.
- `@/components/MapView` — used with `center`, `zoom`, `markers`,
  `showUserLocation`, `userLocation` props. Imported the `MapMarker` type too.
- `@/lib/location` — used `getCurrentPosition`.

## No issues encountered.
