# Task 6-c — Safety Screens (safety-screens agent)

**Scope:** Build 4 safety-focused screens for the SafeHer Expo app that match the
web app's design exactly but use React Native components.

**Files created:**
- `src/screens/SosScreen.tsx` — Red-gradient SOS screen with countdown (5s) and
  activated states. Uses `expo-linear-gradient` for the #FF3B30 → #C72A22
  background. Countdown state shows a 176px pulsing circle (two staggered
  `Animated.loop` rings) with the remaining seconds and a "Cancel SOS" button.
  Activated state shows the alert circle, live location card (uses
  `getCurrentPosition` from `@/lib/location` for real GPS once activated),
  Call 112 / Fake Call / Record quick actions, emergency contacts list (from
  the store), tracking link input with copy button, and an "I'm Safe — Cancel
  SOS" button. `Linking.openURL("tel:112")` is used for phone calls.

- `src/screens/NearbyScreen.tsx` — Nearby Safe Places screen with a `ScreenHeader`,
  map section (uses `MapView` from `@/components/MapView`), 4 horizontally
  scrollable filter tabs (Police 🚔, Hospitals 🏥, Metro 🚇, CCTV 📹), Delhi NCR
  restriction notice, and place cards (icon, name, area, distance, Call +
  Directions buttons). For police/hospital/metro: fetches directly from the
  Overpass API (`https://overpass.openstreetmap.fr/api/interpreter`) with two
  backup servers (`overpass-api.de`, `overpass.kumi.systems`). Builds the
  query like:
  ```
  [out:json][timeout:15];
  ( node["amenity"="police"](around:5000,LAT,LNG); );
  out center 30;
  ```
  Falls back to `SAFE_PLACES` from `@/lib/safety-data` if all Overpass servers
  fail or return no results. For CCTV: uses `CCTV_CAMERAS` from
  `@/lib/cctv-data`. Uses `haversineDistance` + `formatDistance` from
  `@/lib/geo` for distance display. `Linking.openURL` is used for calls and
  Google Maps directions.

- `src/screens/CrimeRiskScreen.tsx` — Crime Risk Map with `ScreenHeader`, map
  with risk zone markers (colored via `pinColor` — red #FF3B30 / orange
  #FF9500 / yellow #FFCC00 based on `riskScore`), high-risk warning card
  (`LinearGradient` #FF3B30 → #FF6B5C with a "Find Safer Route" button that
  calls `showScreen("route")`), "Risk Areas Near You" list (top 3 within 5km
  with color bar + High/Medium/Low pill), "Safer Areas Nearby" list (top 3
  with riskScore < 30, shown as safety score = 100 - riskScore + SAFE pill),
  and a "CCTV Surveillance Coverage" card (purple tint, with "View All CCTV
  Cameras" CTA) shown only when the `cctv-coverage` layer is enabled. Uses
  `RISK_ZONES` from `@/lib/safety-data`, `CCTV_CAMERAS` from
  `@/lib/cctv-data`, and `haversineDistance` + `formatDistance` from
  `@/lib/geo`.

- `src/screens/SafetyLayersScreen.tsx` — Safety Layers screen with
  `ScreenHeader`, summary card (`LinearGradient` #5E5CE6 → #AF52DE) showing
  active layer count, orange tip card with `Info` icon, list of 6 layers
  (Crime Heatmap 🔥, Safe Zones 🛡️, Police Stations 🚔, CCTV Cameras 📹,
  Street Lighting 💡, Emergency Phones 📞) each with a `Switch` (green track
  when on) wired to `toggleLayer` from the store, and two CTA cards:
  "View Crime Risk Map" (calls `showScreen("crime-risk")`) and "View CCTV
  Cameras" (calls `showScreen("nearby")`).

**Conventions followed (consistent with Task 5+7):**
- All styling via `StyleSheet.create` — no inline style objects.
- SafeHer colors: #5E5CE6 (primary), #FF3B30 (red), #34C759 (green),
  #AF52DE (purple), #FF9500 (orange), #1A1A2E (text), #71717A (muted).
- `lucide-react-native` for all icons.
- `ScrollView` for scrollable content (vertical for the main scroll,
  horizontal for the filter tabs in NearbyScreen).
- `Switch`, `TouchableOpacity`, `Linking`, `View`, `Text`, `TextInput` from
  `react-native`.
- Real GPS via `getCurrentPosition` from `@/lib/location`.
- TypeScript throughout, strict types, no `any`, no TODOs.

**New dependency added:**
- `expo-linear-gradient@14.0.2` — installed via `bun add` in `expo-app/`. Used
  by SosScreen (red gradient background), CrimeRiskScreen (high-risk warning
  card), and SafetyLayersScreen (summary card gradient). Compatible with
  Expo SDK 52.

**Store interaction notes:**
- The store's `nearbyFilter` type is `"police" | "hospital" | "help" | "cctv"`
  but the web app uses "metro". Following the same convention as the web app,
  the Expo NearbyScreen casts `nearbyFilter` and `setNearbyFilter` to a local
  `FilterType = "police" | "hospital" | "metro" | "cctv"`. The store accepts
  any string at runtime, so this is safe.

**Map markers:**
- Used the `MapMarker` interface exported from `@/components/MapView` (the
  `{ lat, lng, color?, emoji?, popup? }` shape). Markers are passed via the
  `markers` prop. `fitBounds={true}` is set in NearbyScreen when there are
  places to display.

**Animation pattern used (for pulsing rings/dots):**
- `Animated.loop(Animated.timing(value, { ..., useNativeDriver: false }))`
  captured into a variable, then `loop.start()` in `useEffect` and
  `loop.stop()` in the cleanup function. Two staggered rings in the SOS
  countdown state use `Animated.sequence([Animated.delay(n), Animated.timing(...)])`.

**TypeScript verification:**
- Ran `bunx tsc --noEmit` from `expo-app/`. All 4 new screen files compile
  with no errors. (The only remaining errors are pre-existing issues in
  `BottomNav.tsx` from Task 5+7 and `AppNavigator.tsx`'s missing imports for
  screens not yet built by other agents — SplashScreen, LoginScreen, etc.)

**No issues encountered.** All 4 screens are complete, self-contained, and
ready to wire up once the other screen components land.
