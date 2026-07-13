# SafeHer — Expo Mobile App

AI-Powered Women's Safety Companion — React Native (Expo) version.

This is the mobile app version of SafeHer, built with Expo and React Native. It has the same features and design as the web version.

## Features

- 🗺️ Real maps with live GPS tracking (react-native-maps)
- 📍 Safe route planning with safety scores (OSRM + Nominatim)
- 🚨 Emergency SOS with real GPS location sharing
- 📡 Live journey tracking with route deviation detection
- 🏥 Nearby safe places (police, hospitals, metro, CCTV) from Overpass API
- 🔥 Crime risk map with 25 Delhi risk zones
- 📹 100 CCTV camera locations across Delhi
- 🤖 AI safety assistant (connects to web app backend)
- 👤 Profile with emergency contacts

## Prerequisites

1. **Node.js** 18+ installed
2. **Expo CLI**: `npm install -g expo-cli`
3. **Expo Go** app on your phone (iOS/Android) OR an emulator

## Setup

```bash
# 1. Navigate to the expo-app directory
cd expo-app

# 2. Install dependencies
npm install

# 3. Start the Expo dev server
npx expo start
```

## Running the App

After `npx expo start`:

### On your phone (easiest):
1. Install **Expo Go** from App Store (iOS) or Play Store (Android)
2. Scan the QR code in the terminal with your phone camera
3. The app opens in Expo Go

### On Android Emulator:
- Press `a` in the terminal (requires Android Studio)

### On iOS Simulator:
- Press `i` in the terminal (requires Xcode, macOS only)

## Connecting to the AI Assistant Backend

The AI Assistant screen calls the web app's API. To use it:

1. Start the web app: `cd .. && bun run dev` (runs on port 3000)
2. The Expo app will automatically try to connect to:
   - `http://localhost:3000/api/assistant` (iOS)
   - `http://10.0.2.2:3000/api/assistant` (Android emulator)
3. If the backend is unreachable, the AI falls back to a hardcoded safety response

## API Services Used (All Free)

| Service | Purpose | URL |
|---------|---------|-----|
| OpenStreetMap | Map tiles | tile.openstreetmap.org |
| Nominatim | Geocoding (address → coords) | nominatim.openstreetmap.org |
| OSRM | Route calculation | router.project-osrm.org |
| Overpass API | Nearby places (police, hospitals) | overpass.openstreetmap.fr |

No API keys required. All data is from OpenStreetMap.

## Project Structure

```
expo-app/
├── App.tsx                    # Entry point
├── app.json                   # Expo config
├── package.json
├── babel.config.js
├── tsconfig.json
└── src/
    ├── navigation/
    │   └── AppNavigator.tsx   # Screen router
    ├── store/
    │   └── app-store.ts       # Zustand state management
    ├── lib/
    │   ├── config.ts          # App config (Mapbox token, defaults)
    │   ├── location.ts        # GPS via expo-location
    │   ├── geo.ts             # Geo math (haversine, safety scoring)
    │   ├── safety-data.ts     # 25 Delhi risk zones + 60 safe places
    │   └── cctv-data.ts       # 100 Delhi CCTV cameras
    ├── components/
    │   ├── BottomNav.tsx      # Bottom tab navigation
    │   ├── ScreenHeader.tsx   # Header with back button
    │   └── MapView.tsx        # react-native-maps wrapper
    └── screens/
        ├── SplashScreen.tsx
        ├── LoginScreen.tsx
        ├── ProfileSetupScreen.tsx
        ├── HomeScreen.tsx
        ├── RouteScreen.tsx
        ├── ActiveTripScreen.tsx
        ├── SosScreen.tsx
        ├── NearbyScreen.tsx
        ├── CrimeRiskScreen.tsx
        ├── SafetyLayersScreen.tsx
        ├── LiveLocationScreen.tsx
        ├── AlertsScreen.tsx
        ├── AssistantScreen.tsx
        └── ProfileScreen.tsx
```

## Login Credentials (Demo)

- Email: `helloabhi899@gmail.com`
- Password: `12345678`

Or tap "Continue with Google" for quick login.

## Building for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

## Troubleshooting

**Map not showing:** Make sure location permissions are granted on your device.

**Places not loading:** The Overpass API can be slow. The app tries 3 servers. If all fail, it falls back to saved Delhi data.

**AI Assistant not responding:** Start the web app backend first (`bun run dev` in the project root). The Expo app connects to it for AI responses.

**Expo Go won't connect:** Make sure your phone and computer are on the same Wi-Fi network.
