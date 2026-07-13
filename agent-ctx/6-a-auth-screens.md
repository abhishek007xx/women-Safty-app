# Task 6-a — Auth Screens (auth-screens agent)

**Scope:** Build the 3 auth screens for the SafeHer Expo app at
`expo-app/src/screens/`, matching the web app's design but using React Native
components.

**Files created:**
- `expo-app/src/screens/SplashScreen.tsx`
- `expo-app/src/screens/LoginScreen.tsx`
- `expo-app/src/screens/ProfileSetupScreen.tsx`

---

## SplashScreen.tsx

Full-screen branded launch screen mirroring `src/screens/splash-screen.tsx`.

- **Background:** solid `#5E5CE6` (per task spec — CSS gradients aren't
  available in RN without `expo-linear-gradient`; we keep it solid as
  instructed).
- **Logo:** `Shield` from `lucide-react-native`, filled white, 64px, inside a
  96×96 rounded box (radius 24) with a frosted-glass look
  (`rgba(255,255,255,0.15)` bg, `rgba(255,255,255,0.3)` border, drop shadow).
  A 128×128 semi-transparent white square sits behind it as a glow.
- **Pulsing glow:** `Animated.loop` fades the glow opacity 0.4 ↔ 0.8 over
  1.2s each way (mirrors the web's `animate-pulse`).
- **Title:** "SafeHer" — white, 36px, bold.
- **Subtitle:** "Your Safety, Our Priority" — white 85%, 16px, medium.
- **Bouncing dots:** 3 white 8px circles in a row at the bottom (gap 8,
  paddingBottom 64). Each dot is an `Animated.View` whose `translateY`
  interpolates from -8 → 0 → -8 on a 400ms loop, with staggered delays of
  0ms / 150ms / 300ms to match the web's `animationDelay`. Animations are
  cleaned up on unmount via `stopAnimation()`.

Auto-transition to the login screen is handled by `App.tsx` (2.5s timer), so
the splash only renders visuals.

## LoginScreen.tsx

Auth entry screen mirroring `src/screens/login-screen.tsx`.

- **Hero section** (`height: "38%"`, solid `#5E5CE6`, `borderBottomRadius: 36`):
  two decorative translucent circles, an 80×80 logo box with the white filled
  `Shield` icon (40px), "SafeHer" (30px white bold) and the tagline (14px).
- **Form section** (`ScrollView`, white bg, paddingHorizontal 24):
  - "Welcome Back" (24px bold) + "Login to stay safe and connected" subtitle.
  - Email field: `Mail` icon + `TextInput` pre-filled with
    `helloabhi899@gmail.com`. Row layout in a 56px rounded-16 muted-bg box.
  - Password field: `Lock` icon + `TextInput` pre-filled with `12345678` +
    `Eye`/`EyeOff` toggle button on the right. `secureTextEntry` flips with
    the toggle.
  - Error banner (red tint, shown when validation fails).
  - "Forgot Password?" link (right-aligned, primary color).
  - **Login button:** 56px, radius 20, `#5E5CE6`, white text + `ArrowRight`
    icon, primary-color drop shadow. Shows `ActivityIndicator` while loading.
  - "OR" divider (line — text — line).
  - **Continue with Google button:** 56px, white with border, a real 4-color
    Google "G" SVG (rendered via `react-native-svg` `Svg` + `Path` — exact
    same paths as the web app), and "Continue with Google" label.
  - "Don't have an account? Sign Up" — `Sign Up` is a `TouchableOpacity`
    that calls `showScreen("profile-setup")`.

- **Submit logic:** `handleLogin` validates (both fields present, password ≥ 8
  chars), simulates a 1.2s auth round-trip, then derives a display name from
  the email local part (e.g. `helloabhi899` → `Helloabhi`) using the same
  regex split as the web (`/[._\-0-9]+/`, capitalized) and calls
  `login(email, name)`. Google login hardcodes `login("helloabhi899@gmail.com",
  "Abhi")` after a 1s delay, matching the web.

## ProfileSetupScreen.tsx

Onboarding screen mirroring `src/screens/profile-setup-screen.tsx`.

- **Header:** `ScreenHeader` with title "Set Up Profile" and `onBack` wired to
  `showScreen("login")` (matches the web).
- **Body** (`ScrollView`, bg `#F7F7F9`):
  - **Info banner:** blue tint card (`rgba(94,92,230,0.08)` bg, primary-tinted
    border), `Shield` icon, "Your safety starts here" + description.
  - **Personal Information section:** white card with "Full Name" (`User`
    icon) and "Phone Number" (`Phone` icon) inputs in row-layout boxes
    (radius 12, 48px tall).
  - **Emergency Contacts section:** "EMERGENCY CONTACTS" + "Up to 3" meta +
    description, then 3 white cards. Each card has a numbered primary-color
    circle, "Contact N" label, and 3 fields: name input, phone input
    (keypad `phone-pad`), and a `RelationPicker` dropdown.
- **`RelationPicker`** (defined in the same file): a custom dropdown that
  mimics the web's `<select>`. Tapping the field opens a bottom-sheet `Modal`
  with the 5 options (Parent / Spouse / Sibling / Friend / Other); the
  selected option gets a `Check` icon. Tapping the backdrop closes the modal.
- **Save bar** (fixed at bottom, white bg, top border): "Save & Continue"
  button (52px, radius 20, `#5E5CE6`, `Check` icon + label, primary drop
  shadow, `ActivityIndicator` while saving).
- **Save logic:** `handleSave` filters out empty contacts (those missing a
  name OR phone), pushes them via `updateContacts(validContacts)`, then after
  a 1s delay calls `login("helloabhi899@gmail.com", name || "Abhi")` — same
  behavior as the web.

---

## Conventions followed

- **Styling:** `StyleSheet.create` only — no inline style objects (except
  the single `{ opacity: glow }` on the splash's Animated.View, which is
  required because it's an animated value).
- **Color scheme:** primary `#5E5CE6`, dark text `#1A1A2E`, muted `#6C757D`,
  border `#E5E7EB`, muted bg `#F4F4F6`. Red `#FF3B30` used for the error
  banner.
- **Icons:** all from `lucide-react-native` (`Shield`, `Mail`, `Lock`, `Eye`,
  `EyeOff`, `ArrowRight`, `User`, `Phone`, `Check`, `ChevronDown`).
- **Font sizes:** body 12–16px, headings 24–36px (splash title 36px per the
  spec; login hero title 30px, form heading 24px).
- **Radii:** cards 16, inputs 12, buttons 20 — per the task rules.
- **Padding:** screen 20–24, cards 16.
- **Loading:** `ActivityIndicator` from `react-native` (white on primary
  buttons).
- **Scroll:** form/contact areas use `ScrollView` with
  `keyboardShouldPersistTaps="handled"` and `keyboardDismissMode="on-drag"`.
- **Imports:** `useAppStore` from `@/store/app-store`, `ScreenHeader` from
  `@/components/ScreenHeader`. Each file exports both a named component and a
  default export (the `AppNavigator` imports named exports).

## Verification

`npx tsc --noEmit` reports **zero errors** in any of the 3 new files. (Pre-
existing errors in `BottomNav.tsx`, `AppNavigator.tsx`, and the not-yet-
created `RouteScreen`/`ActiveTripScreen` are owned by other agents.)

## External dependencies relied on

- `@/store/app-store` — `useAppStore` with `login`, `showScreen`,
  `updateContacts`, and the `EmergencyContact` type (all already present).
- `@/components/ScreenHeader` — already created by task 5+7.
- `react-native-svg` — already installed (v15.15.5) in the expo-app; used for
  the Google "G" logo on the login screen.

**No issues encountered.** All three screens are complete, self-contained,
and ready to render via the existing `AppNavigator`.
