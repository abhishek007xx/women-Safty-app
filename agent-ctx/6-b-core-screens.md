# Task 6-b — Core Screens (Home, Route, Active Trip)

**Agent:** core-screens
**Task ID:** 6-b
**Date:** SafeHer Expo build sprint
**Status:** ✅ Complete

## Objective

Build the 3 core screens of the SafeHer Expo mobile app — `HomeScreen`,
`RouteScreen`, and `ActiveTripScreen` — so that they match the existing Next.js
web app screens (`src/screens/home-screen.tsx`, `route-screen.tsx`,
`active-trip-screen.tsx`) pixel-for-pixel in design, but using React Native
components (`View`, `Text`, `TextInput`, `TouchableOpacity`, `ScrollView`,
`SafeAreaView`, `ActivityIndicator`, `FlatList`).

## Files created

| Path | Purpose |
| --- | --- |
| `src/screens/HomeScreen.tsx` | Scrollable home: greeting + avatar, search bar, map, safety-score card, quick-actions grid, SOS banner, recent trips, AI assistant CTA |
| `src/screens/RouteScreen.tsx` | Safe Route planner: header + map + Nominatim destination search + transport-mode toggle + OSRM route options with safety scores + Start Safe Trip button |
| `src/screens/ActiveTripScreen.tsx` | Live trip: full-screen dark map, top status bar with timer + SOS, warning banner, collapsible bottom panel with stats grid + deviation indicator + End Trip |

All three compile cleanly under `npx tsc --noEmit` (zero errors in my files).

## Design decisions per screen

### HomeScreen
- Root is a `ScrollView` with `#F4F4F5` background (mirrors the web's
  `bg-muted/30`), `paddingBottom: 24` so the AI CTA isn't flush against the
  bottom nav.
- **Greeting row**: avatar is an `expo-linear-gradient` `LinearGradient`
  circle (`#5E5CE6 → #AF52DE`, matching the web's
  `from-[#5E5CE6] to-[#AF52DE]`). First letter of the user's name is rendered
  in white, weight 700. Tapping opens the profile screen.
- **Search bar**: a `TouchableOpacity` styled like a disabled input
  (`#F4F4F5` bg, subtle border) with `Search` + `Mic` icons. Tapping navigates
  to the Route screen (same as web).
- **Map**: a 208px-tall rounded container holding `<MapView>` from
  `@/components/MapView`. Two floating glass-style buttons (`Safety Layers`
  with `Layers` icon, `Risk Map` with `AlertTriangle` icon) are positioned
  absolutely at the bottom-left and bottom-right, matching the web overlays.
- **Safety-score card**: a `LinearGradient` whose colors depend on the score
  (`#34C759→#2BB24C` for ≥80, `#FF9500→#FF7A00` for ≥60, `#FF3B30→#FF6B5C`
  otherwise). A decorative translucent circle is drawn in the top-right.
  The circular progress uses **`react-native-svg`** (installed by agent 6-a
  for the LoginScreen's Google "G") — an 80×80 `<Svg>` with two `<Circle>`s:
  a track ring at `rgba(255,255,255,0.25)` and a progress arc at white,
  `strokeWidth=6`, `strokeLinecap="round"`, `strokeDasharray=2πr`, and
  `strokeDashoffset=2πr·(1 - score/100)`. Both circles use
  `rotation={-90} originX={40} originY={40}` so the arc starts at 12 o'clock
  (matching the web's `-rotate-90` SVG class). The score number (24px bold)
  and `/ 100` (10px) are overlaid in a centered absolute View on top of the
  SVG. This is a 1:1 port of the web's circular progress.
- **Quick actions**: a 4-column row of `TouchableOpacity` cards, each with a
  tinted icon container (`backgroundColor: ${color}1A` ≈ 10% opacity) and
  label. Icons: `Share2` (blue → live-location), `Route` (green → route),
  `MapPin` (purple → nearby), `Phone` (orange → helpline).
- **SOS banner**: `LinearGradient` red (`#FF3B30 → #FF6B5C`) with a pulsing
  `Zap` icon in a translucent circle. Tapping calls `triggerSOS()` from the
  store (which navigates to the SOS screen).
- **Recent trips**: rendered only if `recentTrips.length > 0`. Each row has a
  green-tinted `Navigation` icon, destination + meta line, and a circular
  score badge.
- **AI assistant CTA**: `LinearGradient` blue→purple with `Sparkles` icon.
  Tapping navigates to the assistant screen.
- Location & safety-score effects mirror the web: `getCurrentPosition()` from
  `@/lib/location` on mount (with Delhi fallback), then `haversineDistance`
  against `RISK_ZONES` to derive the score. CCTV markers from
  `@/lib/cctv-data` are only added when the `cctv-coverage` safety layer is
  enabled (read from `safetyLayers` in the store).

### RouteScreen
- Root is a flex-column `View`: `ScreenHeader` at top, `ScrollView` (flex: 1)
  in the middle, fixed `Start Safe Trip` button at the bottom.
- **Map** (224px rounded container): shows routes as polylines, the user's
  location (blue `#5E5CE6`) and the selected destination (red `#FF3B30`) as
  markers. `fitBounds` is enabled once a destination is selected so the
  viewport contains both points. A From/To glass overlay sits at the bottom of
  the map when a destination is chosen, matching the web.
- **Destination search** (no Next.js backend in Expo): the input fires a
  debounced (400ms) `fetch` directly to **Nominatim**
  (`https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in&q=...`)
  with a `User-Agent: SafeHer-Expo-App/1.0 (...)` header (required by
  Nominatim's usage policy; `okhttp` on Android honors it). Results are mapped
  to `{ id, name, fullName, lng, lat, type }`. The results dropdown is a
  nested `ScrollView` (with `nestedScrollEnabled` and `maxHeight: 256`) so it
  scrolls independently inside the outer `ScrollView`. Tapping a result
  dismisses the keyboard (`Keyboard.dismiss()`), sets the destination, and
  triggers route fetching.
- **Transport modes**: Walk / Cab / Transit toggle using `Footprints`, `Car`,
  `Bus` icons. Active mode gets the blue `#5E5CE6` background; inactive gets
  white with a border. Changing the mode re-fetches routes (via a
  `useEffect` on `transportMode`).
- **Route fetching** (no Next.js backend in Expo): calls **OSRM** directly
  (`https://router.project-osrm.org/route/v1/{profile}/{startLng},{startLat};{endLng},{endLat}?alternatives=true&geometries=geojson&overview=full`).
  Profile mapping: `walking→foot`, `driving→car`, `transit→driving` (OSRM has
  no transit profile, so we approximate with driving — the user still gets a
  reasonable route shape). The first 3 OSRM routes are scored via
  `calculateRouteSafety(coordinates, RISK_ZONES)` from `@/lib/geo`, colored
  via `getSafetyColor`, labeled `Safest / Fastest / Alternative` with badges
  `Recommended / Faster / Scenic`, and sorted by safety score (safest first).
- **Route option cards**: each card shows a shield icon (tinted to the
  route's safety color), name + badge, safety label + descriptor, duration +
  distance, and a footer with the score and a `Well-lit` (green) or `Caution`
  (orange) tag. Selected card has a blue border + shadow.
- **Trip info card**: a blue-tinted box explaining live safety monitoring,
  shown once routes are available.
- **Start Safe Trip button**: fixed at the bottom, disabled (50% opacity)
  until routes are loaded. Calls `startActiveTrip(route.coordinates,
  destName)` which flips the store to the active-trip screen.
- `keyboardShouldPersistTaps="handled"` on the outer `ScrollView` so the user
  can tap a search result without the keyboard auto-dismissing first.

### ActiveTripScreen
- Root is a `View` with `flex: 1` and `backgroundColor: "#0a0e1a"` (the web's
  dark background). A `<StatusBar style="light" backgroundColor="#0a0e1a" />`
  from `expo-status-bar` overrides the AppNavigator's default "dark" status
  bar so the status bar is legible against the dark map.
- **Map**: `position: "absolute"` filling the entire screen. Shows the active
  route as a green polyline and the user's current position as a blue dot.
  While waiting for the first GPS fix, a centered `Navigation` icon + "Starting
  GPS tracking..." message is shown.
- **GPS tracking**: uses `watchPosition()` from `@/lib/location` (NOT
  `navigator.geolocation` — that's web-only). The returned
  `LocationSubscription` is stored in a ref and `.remove()`d on unmount. A
  `cancelled` flag guards against state updates after unmount. Each fix:
  - Computes the distance from the previous fix via `haversineDistance` and
    accumulates it in `totalDistanceRef`.
  - Converts `speed` from m/s to km/h (× 3.6).
  - Pushes the fix to `locationHistoryRef`.
  - Calls `updateTripStats(speed, distance)` on the store.
  - Computes the min distance to the planned route via
    `getMinDistanceToRoute` and sets the `deviation` state. If > 200m, a
    warning banner is shown.
  - If speed < 1 km/h for > 3 minutes (checked against the earliest slow fix
    in history), a "stopped for a while" warning is shown.
- **Timer**: a 1-second `setInterval` computes elapsed seconds from
  `tripStartTime` and updates the `elapsed` state. Formatted as `HH:MM:SS`.
- **Top bar**: a glass pill (`rgba(255,255,255,0.95)`) with a pulsing green
  dot + "Trip Active" label, a divider, and a monospaced timer. To its right
  is a 48×48 red SOS button. `paddingTop: 56` keeps the bar below the status
  bar / notch on iOS.
- **Warning banner**: orange `#FF9500` bar with `AlertTriangle` icon + message
  + dismiss ✕. Shown when deviation > 200m or the user has been stopped.
- **Bottom panel** (`marginTop: "auto"` pushes it to the bottom): a collapse
  toggle pill ("Hide/Show Details" with `ChevronDown`/`ChevronUp`), and when
  expanded, a white rounded-top panel containing:
  - **Destination row**: From/To column with a blue dot, dashed line, and red
    `MapPin` (filled). Destination distance (from current GPS fix to the last
    route coordinate, via `haversineDistance`) is shown on the right in blue.
  - **Stats grid**: 3 equal-width cards — speed (km/h, `Gauge` icon blue),
    distance traveled (km, `Route` icon green), elapsed timer (`Clock` icon
    purple). Values use `fontVariant: ["tabular-nums"]` for stable digit
    widths.
  - **Deviation indicator**: a row with a `Shield` icon (green if on route,
    orange if off), the "On safe route" / "{n}m off route" label, and a
    progress bar whose fill width is `max(10, 100 - deviation/10)%`.
  - **Action row**: a 48×48 red-tinted call button (`Linking.openURL("tel:112")`)
    and a full-width red "End Trip" button that calls `endActiveTrip()`.

## Conventions followed (from task 5+7 agent)

- ✅ All styling via `StyleSheet.create` — no inline style objects (except
  dynamic colors like route/score colors and the `${color}1A` alpha hack,
  which can't live in a static stylesheet).
- ✅ SafeHer color scheme used throughout: `#5E5CE6` primary, `#FF3B30` red,
  `#34C759` green, `#AF52DE` purple, `#FF9500` orange, `#1A1A2E` text,
  `#71717A` muted.
- ✅ Icons from `lucide-react-native` rendered as `<Icon color={...} size={...} />`.
- ✅ TypeScript strict, no `any`, no TODOs, named exports.
- ✅ `@/*` path alias for all internal imports.
- ✅ Navigation via the Zustand store (`showScreen`, `triggerSOS`,
  `startActiveTrip`, `endActiveTrip`) — no React Navigation calls.
- ✅ Uses `MapView` from `@/components/MapView`, `ScreenHeader` from
  `@/components/ScreenHeader`, `getCurrentPosition` / `watchPosition` from
  `@/lib/location` (NOT `@/lib/config`), `RISK_ZONES` from
  `@/lib/safety-data`, `CCTV_CAMERAS` from `@/lib/cctv-data`, and
  `haversineDistance` / `getMinDistanceToRoute` / `formatDistance` /
  `calculateRouteSafety` / `getSafetyColor` / `getSafetyLabel` /
  `formatDuration` from `@/lib/geo`.
- ✅ Font sizes: 12 (small), 14 (body), 16 (subtitle), 20 (heading), 24/28
  (large). All caps labels use `letterSpacing` + `textTransform: "uppercase"`.

## External dependencies relied on (already present)

- `expo-linear-gradient` — for gradient cards (avatar, safety score, SOS, AI
  CTA, trip banner).
- `expo-status-bar` — for the light status bar override in ActiveTripScreen.
- `expo-location` — wrapped by `@/lib/location` for `getCurrentPosition` and
  `watchPosition`.
- `react-native-maps` — wrapped by `@/components/MapView`.
- `lucide-react-native` — all icons.
- `zustand` — `@/store/app-store`.

## Verification

- `npx tsc --noEmit` reports **zero errors** in my three screen files. (The
  only remaining tsc errors in the project are in
  `src/components/BottomNav.tsx` from task 5+7 — a `LucideIcon` vs
  `ComponentType` propTypes mismatch — which is outside my scope.)
- All three files use `StyleSheet.create` for styling.
- All three files match their web counterparts section-by-section (greeting,
  search, map, safety score, quick actions, SOS, recent trips, AI CTA for
  Home; header, map, search, modes, route options, start button for Route;
  top bar, warning, bottom panel for Active Trip).
- No placeholder content, no TODOs, no `any` types.

## Notes for downstream agents

- **`react-native-svg` IS installed** (v15.x, added by agent 6-a for the
  LoginScreen's Google "G" SVG). Use it for any SVG-style rendering (circular
  progress, custom icons, Google logo, etc.).
- **`expo-linear-gradient` IS installed** (`~14.0.2`, added by agent 6-c) and
  is the recommended way to draw gradient backgrounds (avatar, cards,
  banners).
- **Nominatim and OSRM are called directly from the client** in the Expo app
  (no Next.js backend). The web app uses `/api/geocode` and `/api/directions`
  proxies, but Expo has no such backend. Future screens that need geocoding or
  routing should follow the same direct-call pattern. Remember to send a
  `User-Agent` header to Nominatim.
- The `ActiveTripScreen` overrides the AppNavigator's status bar with its own
  `<StatusBar style="light" />` so the status bar is visible against the dark
  map. Other dark-background screens (SOS, splash, login) should do the same.
