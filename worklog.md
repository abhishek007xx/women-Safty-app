# SafeHer Expo App — Work Log

This file is the shared work log for all agents building the SafeHer Expo mobile app
at `/home/z/my-project/expo-app/src/`. Each agent appends its own entry after finishing.

Per-agent work records live in `/home/z/my-project/agent-ctx/{task-id}-{agent-name}.md`.

---

## Task 5+7 — Navigation & Shared Components (navigation-and-shared-components agent)

**Scope:** Build the navigation system and shared components for the Expo app.

**Files created:**
- `src/navigation/AppNavigator.tsx` — Zustand-driven screen router. Reads `currentScreen`
  from `@/store/app-store` and conditionally renders the active screen. Shows `BottomNav`
  on the 9 in-app screens (home, route, alerts, profile, nearby, live-location, assistant,
  safety-layers, crime-risk) and hides it on auth/immersive screens (splash, login,
  profile-setup, sos, active-trip). Status bar style switches to `light` for splash,
  login, and sos (dark/colored backgrounds) and `dark` everywhere else.
- `src/components/BottomNav.tsx` — 4-tab bottom navigation (Home, Routes, Alerts, Profile)
  using lucide-react-native icons. Active color `#5E5CE6`, inactive `#999`. The active-tab
  logic mirrors the web app (e.g. Home tab is active for home/safety-layers/crime-risk/
  nearby/live-location; Profile tab is active for profile/assistant). White background with
  a top border and a subtle shadow.
- `src/components/ScreenHeader.tsx` — Header with `ChevronLeft` back button (left),
  centered title (and optional subtitle), and an optional right-action slot. White
  semi-transparent background with a bottom border, matching the web app.
- `src/components/MapView.tsx` — Wrapper around `react-native-maps` exposing the same
  conceptual API as the web MapView: `center`, `zoom`, `markers`, `routes`,
  `showUserLocation`, `userLocation`, `fitBounds`, `children`. Markers accept `{ lat, lng }`
  coords. Route coordinates are `[lng, lat]` pairs (GeoJSON convention) and are converted
  to `{ latitude, longitude }` for `Polyline`. The user-location dot is a custom blue
  (`#5E5CE6`) circle with a white ring, matching the web user pin. `fitBounds` animates the
  viewport to contain all markers + routes + user location. Falls back to a Delhi
  (Connaught Place) default region when no center is supplied.

**Conventions used (please follow in subsequent tasks):**
- All styling via `StyleSheet.create` — no inline style objects.
- SafeHer color scheme: primary `#5E5CE6` (blue), `#FF3B30` (red), `#34C759` (green),
  `#AF52DE` (purple), `#FF9500` (orange). Neutral text `#1A1A2E`, muted `#71717A`.
- Icons come from `lucide-react-native` and are rendered as `<Icon color={...} size={...} />`.
- TypeScript throughout, no `any`, no TODOs.

**External dependencies relied on (expected to be created by other agents):**
- `@/store/app-store` — Zustand store exporting `useAppStore` and `type ScreenId`
  (`"splash" | "login" | "profile-setup" | "home" | "route" | "active-trip" |
    "safety-layers" | "crime-risk" | "sos" | "nearby" | "live-location" | "alerts" |
    "assistant" | "profile"`). Needs `currentScreen`, `showScreen(screen)`, `goBack()`.
- `@/screens/*` — One default-exported component per ScreenId, in PascalCase files
  (e.g. `src/screens/HomeScreen.tsx` exporting `HomeScreen`).

**No issues encountered.** All 4 files are complete, self-contained, and ready to wire up
once the store and screen components are in place.

---

## Task 6-d — Live Location / Alerts / Assistant / Profile Expo Screens (expo-screens agent)

**Scope:** Build 4 mobile screens for the Expo app, mirroring the web app's
`live-location-screen.tsx`, `alerts-screen.tsx`, `assistant-screen.tsx`, and
`profile-screen.tsx` exactly but using React Native components.

**Files created:**
- `src/screens/LiveLocationScreen.tsx` — Map (`MapView`) with LIVE badge,
  purple sharing status card with "Stop Sharing" button, current location card
  with coordinates, contacts list with Share/Sharing toggles, and a tracking
  link card with a Copy button. Calls `getCurrentPosition` from `@/lib/location`
  on mount (falls back to Delhi default if denied).
- `src/screens/AlertsScreen.tsx` — Summary stats grid (3 cards: High/Medium/
  Resolved), "Recent Alerts" list with the same 6 hardcoded alerts as the web
  app, color-coded severity badges (HIGH red, MEDIUM orange, LOW blue, INFO
  green), 3px colored left border per card, "Find Safer Route" button on HIGH
  alerts (navigates to `route`), and an "Alert Preferences" CTA card.
- `src/screens/AssistantScreen.tsx` — Wrapped in `KeyboardAvoidingView`.
  Header banner with primary-blue `Sparkles` avatar + green online dot,
  messages list (user right in primary blue, AI left in white), `ActivityIndicator`
  typing bubble, quick suggestions grid (4 buttons) when `messages.length <= 1`,
  and an input bar with `TextInput` + `Send` button. POSTs to
  `http://10.0.2.2:3000/api/assistant` on Android and
  `http://localhost:3000/api/assistant` on iOS, with a 6 s timeout. On failure,
  falls back to a hardcoded safety response listing 112, 181, 1098. Uses
  `messages` and `addMessage` from the store.
- `src/screens/ProfileScreen.tsx` — `ScreenHeader` with an `Edit3` right action,
  user card on primary-blue with avatar + name + email + phone lines, Emergency
  Contacts section with green call buttons (`Linking.openURL("tel:PHONE")`),
  6-row menu list (Notifications, Safety Settings, AI Assistant, Saved Places,
  App Settings, Help & Support), "SafeHer v1.0.0" version text, and a red-outline
  Logout button that wires `logout` from the store.

**Conventions followed (matching agent 5+7):**
- All styling via `StyleSheet.create` — only per-item dynamic colors are inline.
- SafeHer palette as a `COLORS` constant: `#5E5CE6` primary, `#FF3B30` red,
  `#34C759` green, `#AF52DE` purple, `#FF9500` orange, `#1A1A2E` text,
  `#71717A` muted, `#F4F4F6` bg, `#FFFFFF` cardBg.
- Icons from `lucide-react-native`; icon-typed fields use the `LucideIcon` type.
- Font sizes: 12 small, 14 body, 16 subtitle, 20 heading (header title 17 from
  the shared `ScreenHeader`).
- `KeyboardAvoidingView` (iOS `padding`) wraps the AssistantScreen.

**Verification:** All 4 files typecheck cleanly under `tsc --noEmit`. (Pre-existing
errors elsewhere in `expo-app` — missing `SplashScreen`/`LoginScreen`/etc. and a
`SosScreen` signature mismatch — are out of scope for this task.)

**No issues encountered.** Full per-screen details are in
`/home/z/my-project/agent-ctx/6-d-expo-screens.md`.


---

## Task 6-c — Safety Screens (safety-screens agent)

**Scope:** Build 4 safety-focused Expo screens that match the web app's design
exactly but use React Native components.

**Files created:**
- `src/screens/SosScreen.tsx` — Red-gradient (#FF3B30 → #C72A22 via
  `expo-linear-gradient`) SOS screen. Countdown state (5s) with two staggered
  pulsing `Animated.loop` rings around a 176px circle + "Cancel SOS" button.
  Activated state: alert circle, live location card (real GPS via
  `getCurrentPosition` from `@/lib/location`), Call 112 / Fake Call / Record
  quick actions, emergency contacts list (from store), tracking link input
  with copy button, "I'm Safe — Cancel SOS" button. Phone calls via
  `Linking.openURL("tel:112")`.
- `src/screens/NearbyScreen.tsx` — Nearby Safe Places screen. `ScreenHeader`
  + map + 4 horizontally scrollable filter tabs (Police 🚔, Hospitals 🏥,
  Metro 🚇, CCTV 📹) + Delhi NCR restriction notice + place cards with
  Call/Directions buttons. For police/hospital/metro: fetches directly from
  Overpass API (`overpass.openstreetmap.fr` + 2 backup servers) with the
  exact query format requested. Falls back to `SAFE_PLACES` from
  `@/lib/safety-data` if API fails. For CCTV: uses `CCTV_CAMERAS` from
  `@/lib/cctv-data`. Uses `haversineDistance` + `formatDistance` from
  `@/lib/geo`. Directions via
  `Linking.openURL("https://www.google.com/maps/dir/?api=1&destination=LAT,LNG")`.
- `src/screens/CrimeRiskScreen.tsx` — Crime Risk Map with `ScreenHeader`,
  map with risk zone markers (red/orange/yellow based on `riskScore`),
  high-risk warning card (`LinearGradient` #FF3B30 → #FF6B5C with
  "Find Safer Route" button → `showScreen("route")`), "Risk Areas Near You"
  list (top 3 within 5km), "Safer Areas Nearby" list (top 3 with riskScore
  < 30), CCTV Surveillance Coverage card (shown only when `cctv-coverage`
  layer is enabled). Uses `RISK_ZONES` from `@/lib/safety-data`,
  `CCTV_CAMERAS` from `@/lib/cctv-data`.
- `src/screens/SafetyLayersScreen.tsx` — Safety Layers screen with
  `ScreenHeader`, summary card (`LinearGradient` #5E5CE6 → #AF52DE) showing
  active count, orange tip card with `Info` icon, list of 6 layers with
  `Switch` toggles wired to `toggleLayer` from store, "View Crime Risk Map"
  CTA → `showScreen("crime-risk")`, "View CCTV Cameras" CTA →
  `showScreen("nearby")`.

**New dependency added:** `expo-linear-gradient@14.0.2` (compatible with
Expo SDK 52). Used in SosScreen, CrimeRiskScreen, SafetyLayersScreen for
gradient backgrounds/cards.

**Conventions followed (consistent with Task 5+7):**
- All styling via `StyleSheet.create` — no inline style objects.
- SafeHer colors: #5E5CE6 (primary), #FF3B30 (red), #34C759 (green),
  #AF52DE (purple), #FF9500 (orange), #1A1A2E (text), #71717A (muted).
- `lucide-react-native` for icons.
- `Switch`, `TouchableOpacity`, `Linking`, `View`, `Text`, `TextInput`,
  `ScrollView`, `Animated` from `react-native`.
- TypeScript throughout, strict types, no `any`, no TODOs.

**Store note:** The store's `nearbyFilter` type is `"police" | "hospital" |
"help" | "cctv"` but the web app uses "metro". The Expo NearbyScreen casts
`nearbyFilter`/`setNearbyFilter` to a local `FilterType` that includes
"metro" (same pattern as the web app). Safe at runtime since the store just
stores and reads back a string.

**TypeScript verification:** Ran `bunx tsc --noEmit` from `expo-app/`. All 4
new screen files compile with no errors. (The only remaining errors are
pre-existing in `BottomNav.tsx` from Task 5+7 and `AppNavigator.tsx`'s missing
imports for screens not yet built by other agents — SplashScreen, LoginScreen,
HomeScreen, RouteScreen, LiveLocationScreen, AlertsScreen, AssistantScreen,
ProfileScreen, ActiveTripScreen, ProfileSetupScreen.)

**Work record:** `/home/z/my-project/agent-ctx/6-c-safety-screens.md`

**No issues encountered.** All 4 screens are complete and ready to wire up.

---

## Task 6-a — Auth Screens (auth-screens agent)

**Scope:** Build the 3 auth screens for the Expo app at `expo-app/src/screens/`,
matching the web app's design but using React Native components.

**Files created:**
- `expo-app/src/screens/SplashScreen.tsx` — Full-screen branded launch screen.
  Solid `#5E5CE6` background, white filled `Shield` (64px) inside a 96×96
  frosted-glass rounded box with a pulsing glow behind it (Animated opacity
  0.4↔0.8 on a 2.4s loop), "SafeHer" title (36px white bold), "Your Safety,
  Our Priority" subtitle (16px), and 3 white bouncing dots at the bottom
  (Animated `translateY` -8↔0, staggered 0/150/300ms delays — mirrors the
  web's `animate-bounce`). Splash→login transition is handled by `App.tsx`.
- `expo-app/src/screens/LoginScreen.tsx` — Hero (38% height, `#5E5CE6`,
  rounded bottom, decorative circles, shield logo, "SafeHer", tagline) + a
  white `ScrollView` form: email (`helloabhi899@gmail.com`, `Mail` icon),
  password (`12345678`, `Lock` icon + `Eye`/`EyeOff` toggle), error banner,
  "Forgot Password?" link, primary "Login" button (radius 20, `ArrowRight`
  icon, `ActivityIndicator` while loading), "OR" divider, "Continue with
  Google" button with a real 4-color Google "G" SVG (`react-native-svg`),
  and a "Sign Up" link → `showScreen("profile-setup")`. Submit derives a
  display name from the email local part (same regex as web) and calls
  `login(email, name)`. Google button logs in as `Abhi`.
- `expo-app/src/screens/ProfileSetupScreen.tsx` — `ScreenHeader` ("Set Up
  Profile", back → login), scrollable body with an info banner (blue tint +
  `Shield`), a Personal Information card (Full Name + Phone with `User`/`Phone`
  icons), and an Emergency Contacts section with 3 contact cards. Each
  contact has name + phone `TextInput`s plus a custom `RelationPicker`
  dropdown (bottom-sheet `Modal` with Parent/Spouse/Sibling/Friend/Other and
  a `Check` on the selected option). Fixed bottom save bar with a "Save &
  Continue" button (`Check` icon) that calls `updateContacts(validContacts)`
  then `login("helloabhi899@gmail.com", name || "Abhi")`.

**Conventions followed:**
- `StyleSheet.create` for ALL styling (one inline `{ opacity: glow }` on an
  Animated.View — required because it's an animated value).
- Colors: primary `#5E5CE6`, dark `#1A1A2E`, muted `#6C757D`, red `#FF3B30`.
- Icons from `lucide-react-native` (`Shield`, `Mail`, `Lock`, `Eye`, `EyeOff`,
  `ArrowRight`, `User`, `Phone`, `Check`, `ChevronDown`).
- Radii: cards 16, inputs 12, buttons 20. Padding: screen 20–24, cards 16.
- `ActivityIndicator` for loading. `ScrollView` with
  `keyboardShouldPersistTaps="handled"` + `keyboardDismissMode="on-drag"`.
- Named + default exports (AppNavigator imports the named exports).
- `react-native-svg` (already installed, v15.15.5) used for the Google "G".

**Verification:** `npx tsc --noEmit` reports zero errors in any of the 3 new
files. Pre-existing errors in `BottomNav.tsx`, `AppNavigator.tsx`, and the
not-yet-created `RouteScreen`/`ActiveTripScreen` are owned by other agents.

**No issues encountered.** All three screens are complete and ready to render
via the existing `AppNavigator`.

---

## Task 6-b — Core Screens: Home, Route, Active Trip (core-screens agent)

**Scope:** Build the 3 core Expo screens — `HomeScreen`, `RouteScreen`,
`ActiveTripScreen` — at `expo-app/src/screens/`, matching the web app's
`home-screen.tsx`, `route-screen.tsx`, and `active-trip-screen.tsx` exactly
but using React Native components.

**Files created:**
- `src/screens/HomeScreen.tsx` — Scrollable home (`ScrollView`, `#F4F4F5` bg):
  conditional active-trip banner (green `LinearGradient` + `Navigation` icon),
  greeting row with gradient avatar (`#5E5CE6→#AF52DE`, first letter),
  tappable search bar (`Search` + `Mic`) → Route screen, 208px map
  (`MapView`) with `Safety Layers` + `Risk Map` floating glass buttons,
  safety-score card (`LinearGradient` green/orange/red based on score) with
  **SVG circular progress** (two `<Circle>`s from `react-native-svg` — track
  ring + progress arc with `strokeDasharray`/`strokeDashoffset`, rotated
  `-90deg` so the arc starts at 12 o'clock, matching the web's `-rotate-90`
  SVG class), 4-column quick-actions grid (`Share2`/`Route`/`MapPin`/`Phone`
  with tinted icon backgrounds), red `LinearGradient` SOS banner with `Zap`
  icon (→ `triggerSOS`), conditional recent-trips list, and purple
  `LinearGradient` AI Assistant CTA (`Sparkles` → assistant screen). Uses
  `getCurrentPosition` from `@/lib/location` (Delhi fallback), `RISK_ZONES`
  from `@/lib/safety-data`, `CCTV_CAMERAS` from `@/lib/cctv-data` (only if
  `cctv-coverage` layer enabled), `haversineDistance` from `@/lib/geo`.
- `src/screens/RouteScreen.tsx` — Safe Route planner: `ScreenHeader` ("Safe
  Route") + flex layout with `ScrollView` body and fixed bottom button. Map
  (224px) shows route polylines + user/destination markers, `fitBounds` when a
  destination is selected, From/To glass overlay. Destination search uses
  **Nominatim directly** (`nominatim.openstreetmap.org/search?...&countrycodes=in`,
  with `User-Agent` header, 400ms debounce). Results dropdown is a nested
  `ScrollView` (`nestedScrollEnabled`, `maxHeight: 256`). Transport modes
  (Walk/Cab/Transit via `Footprints`/`Car`/`Bus`) — active mode gets
  `#5E5CE6` bg. Routes fetched from **OSRM directly**
  (`router.project-osrm.org/route/v1/{profile}/...?alternatives=true&geometries=geojson&overview=full`);
  profile mapping `walking→foot`, `driving→car`, `transit→driving` (OSRM has
  no transit). Up to 3 routes scored via `calculateRouteSafety`, colored via
  `getSafetyColor`, labeled `Safest/Fastest/Alternative` with badges, sorted
  by safety score. Each route card: shield icon, name+badge, safety label,
  duration+distance, score + `Well-lit`/`Caution` tag. Bottom "Start Safe
  Trip" button (disabled until routes load) → `startActiveTrip`.
  `keyboardShouldPersistTaps="handled"` for tap-while-keyboard-up.
- `src/screens/ActiveTripScreen.tsx` — Live trip: full-screen `#0a0e1a` dark
  background with `<StatusBar style="light" />` override (so status bar is
  legible against the dark map). Absolute-fill `MapView` with route polyline
  (green `#34C759`) + current-position marker (blue) + destination marker
  (red). Top bar: glass pill with pulsing green dot + "Trip Active" + timer
  (`HH:MM:SS`, `fontVariant: ["tabular-nums"]`), red 48×48 SOS button
  (`triggerSOS`). Orange warning banner for deviation > 200m or stopped > 3
  min. Collapsible bottom panel (`marginTop: "auto"`): From/To row with
  destination distance, 3-column stats grid (speed/distance/timer),
  deviation indicator bar (green on-route / orange off-route), call-112
  button (`Linking.openURL("tel:112")`) + red "End Trip" button
  (`endActiveTrip`). Uses `watchPosition` from `@/lib/location` (NOT
  `navigator.geolocation`) with proper `LocationSubscription` cleanup;
  accumulates distance via `haversineDistance`, checks deviation via
  `getMinDistanceToRoute`, formats via `formatDistance`.

**Conventions followed (matching agents 5+7 / 6-c / 6-d):**
- All styling via `StyleSheet.create` — only dynamic per-item colors (route
  colors, `${color}1A` alpha tints) are inline.
- SafeHer palette: `#5E5CE6` primary, `#FF3B30` red, `#34C759` green,
  `#AF52DE` purple, `#FF9500` orange, `#1A1A2E` text, `#71717A` muted.
- Icons from `lucide-react-native`; the `modes` array in RouteScreen uses
  `as TransportMode` const-assertions so `setTransportMode(mode.id)` typechecks.
- Font sizes: 12 small, 14 body, 16 subtitle, 20 heading, 24/28 large.
- `expo-linear-gradient` for all gradient cards (avatar, safety score, SOS,
  AI CTA, trip banner). `react-native-svg` for the circular progress (1:1
  port of the web's SVG ring). `expo-status-bar` for the light status bar
  override in ActiveTripScreen.
- TypeScript strict, no `any`, no TODOs, named exports.

**TypeScript verification:** `npx tsc --noEmit` from `expo-app/` reports
**zero errors** in all 3 new screen files. (The only remaining tsc errors in
the project are pre-existing in `src/components/BottomNav.tsx` from task 5+7
— a `LucideIcon` vs `ComponentType` propTypes mismatch — which is outside
this task's scope.)

**Work record:** `/home/z/my-project/agent-ctx/6-b-core-screens.md`

**No issues encountered.** All 3 screens are complete and ready to render
via the existing `AppNavigator`.
