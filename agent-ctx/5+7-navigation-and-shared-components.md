# Task 5+7 — Navigation & Shared Components

**Agent:** navigation-and-shared-components
**Date:** SafeHer Expo build sprint
**Status:** ✅ Complete

## Objective

Create the navigation system and shared UI components for the SafeHer Expo mobile app at
`/home/z/my-project/expo-app/src/`, mirroring the existing Next.js web app's design and
behavior. Use the Zustand store at `@/store/app-store` for screen state (not React
Navigation's built-in state), use `lucide-react-native` for icons, and use the SafeHer
color scheme throughout.

## Files created

| Path | Purpose |
| --- | --- |
| `src/navigation/AppNavigator.tsx` | Zustand-driven screen router + StatusBar + conditional BottomNav |
| `src/components/BottomNav.tsx` | 4-tab bottom navigation (Home / Routes / Alerts / Profile) |
| `src/components/ScreenHeader.tsx` | Back button + centered title (+ optional subtitle/right action) |
| `src/components/MapView.tsx` | `react-native-maps` wrapper matching the web MapView API |

## Design decisions

### AppNavigator
- Pure conditional rendering based on `currentScreen` from the store. No React Navigation
  stack/tab state — keeps navigation testable and identical across web/native.
- `screensWithNav` whitelist: `home, route, alerts, profile, nearby, live-location,
  assistant, safety-layers, crime-risk`. Everything else (splash, login, profile-setup,
  sos, active-trip) renders full-screen without the bottom nav.
- StatusBar style flips to `light` on `splash`, `login`, `sos` (dark/colored backgrounds),
  `dark` otherwise. Individual screens can still override with their own `<StatusBar>`.
- Wraps everything in a `SafeAreaView` with a white background, so notches/home indicators
  are respected.

### BottomNav
- 4 tabs from `lucide-react-native`: `Home`, `Route`, `Bell`, `User`. Labels: Home, Routes,
  Alerts, Profile.
- Active color `#5E5CE6`, inactive `#999`. 24px icons, 10px semibold labels.
- Active-tab logic copied from the web app (`src/components/app/bottom-nav.tsx`):
  - Home tab active for: `home`, `safety-layers`, `crime-risk`, `nearby`, `live-location`
  - Routes tab active for: `route`
  - Alerts tab active for: `alerts`
  - Profile tab active for: `profile`, `assistant`
- White semi-transparent background, top border, subtle elevation/shadow to lift it off the
  content. Rounded tap targets (44pt-friendly via the flex layout + padding).

### ScreenHeader
- Layout: `[back] [title-wrap] [right]` with `justify-between`, mirroring the web's
  `flex items-center justify-between px-5 py-3` header.
- Back button is a 36×36 circular `TouchableOpacity` with a `ChevronLeft` (26px, color
  `#1A1A2E`). Falls back to the store's `goBack()` when no `onBack` prop is provided.
- Title is centered, 17px / weight 700. Optional subtitle (12px, `#71717A`) sits below.
- Right slot is 36px wide to keep the title visually centered even when `rightAction`
  is absent.
- Background `rgba(255,255,255,0.85)` with a 1px bottom border in `rgba(0,0,0,0.06)`.
- `hitSlop` on the back button for easier tapping, plus `accessibilityRole="button"`
  and `accessibilityLabel="Go back"`.

### MapView
- Wraps `react-native-maps`'s default `MapView` export (renamed to `RNMapView` to avoid
  the name collision with this component). Uses `Marker` and `Polyline` named exports.
- Props: `center?`, `zoom?` (default 14), `markers?`, `routes?`, `showUserLocation?`,
  `userLocation?`, `fitBounds?`, `className?` (no-op on native, kept for API parity),
  `children?`.
- Marker shape: `{ lat, lng, color?, emoji?, popup? }`. Renders as a `<Marker>` with
  `pinColor` defaulting to `#5E5CE6`. `popup` is passed as the marker `title` for the
  native callout.
- Route shape: `{ coordinates: [lng, lat][], color, selected? }` — GeoJSON convention,
  converted to `{ latitude, longitude }` for `Polyline`. Selected routes get `strokeWidth=6`
  and a higher `zIndex`; unselected get 3.
- User location: rendered as a custom 20px circular `#5E5CE6` dot with a 3px white ring
  and a soft blue glow (shadow). Matches the web's user pin.
- `center`/`zoom` changes trigger `animateToRegion` with a 300ms animation.
- `fitBounds` computes a bounding box from all markers + route points + user location and
  animates to that region with ~500m of padding.
- Falls back to a Delhi (Connaught Place) default region when no `center` is provided,
  matching `CONFIG.DEFAULT_CENTER` in `src/lib/config.ts`.
- `tracksViewChanges={false}` on markers for performance (markers don't re-render every
  frame). `loadingEnabled` with the SafeHer blue indicator color.

## Conventions established (for downstream agents)

1. **Styling**: Always `StyleSheet.create`. No inline styles. No `styled-components`.
2. **Colors**: SafeHer palette —
   - Primary blue `#5E5CE6`, Red `#FF3B30`, Green `#34C759`, Purple `#AF52DE`,
     Orange `#FF9500`
   - Text primary `#1A1A2E`, muted `#71717A`, screen background `#FFFFFF`
3. **Icons**: `lucide-react-native` only. Render as `<Icon color={...} size={...} />`.
4. **Imports**: Use the `@/*` path alias (configured in `tsconfig.json` → `paths`).
5. **TypeScript**: Strict mode, no `any`, no TODOs/placeholders. Export named components
   (e.g. `export function HomeScreen() { ... }`).
6. **Navigation**: Never call React Navigation imperatively. Always use the Zustand store
   (`showScreen`, `goBack`). `AppNavigator` is the single source of truth for what's on
   screen.

## External dependencies

These imports are used by my files and must be provided by other agents (or already exist):

- `@/store/app-store` — Zustand store exporting:
  - `useAppStore` (the hook)
  - `type ScreenId` (union of all 14 screen ids)
  - state: `currentScreen: ScreenId`
  - actions: `showScreen(screen: ScreenId) => void`, `goBack() => void`
- `@/screens/{Splash,Login,ProfileSetup,Home,Route,SafetyLayers,CrimeRisk,Sos,Nearby,
   LiveLocation,Alerts,Assistant,Profile,ActiveTrip}Screen` — one named export per file,
  matching the casing in `AppNavigator.tsx`.
- `react-native-maps` 1.18.0 (already in `package.json`)
- `lucide-react-native` 0.469.0 (already in `package.json`)
- `expo-status-bar` 2.0.0 (already in `package.json`)

## Verification

- Files are syntactically valid TypeScript / TSX.
- All four files use `StyleSheet.create` for styling.
- No `any` types, no TODOs, no placeholder content.
- SafeHer color scheme is used consistently.
- The screen-routing logic and BottomNav active-tab logic exactly match the web app
  (`src/app/page.tsx` and `src/components/app/bottom-nav.tsx`).

No build/lint was run because the Expo project's `@/store/app-store` and `@/screens/*`
targets do not exist yet — they are being produced by parallel agents. Once those land,
the Expo app should compile cleanly against these four files.
