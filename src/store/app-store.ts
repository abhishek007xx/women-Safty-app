import { create } from "zustand";

export type ScreenId =
  | "splash"
  | "login"
  | "profile-setup"
  | "home"
  | "route"
  | "active-trip"
  | "safety-layers"
  | "crime-risk"
  | "sos"
  | "nearby"
  | "live-location"
  | "alerts"
  | "assistant"
  | "profile";

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

export interface User {
  email: string;
  name: string;
  phone: string;
  avatar?: string;
}

export interface SafetyLayer {
  id: string;
  label: string;
  description: string;
  icon: string;
  enabled: boolean;
  color: string;
}

export interface SafetyAlert {
  id: string;
  type: "high" | "medium" | "low" | "info";
  title: string;
  description: string;
  time: string;
  location: string;
  icon: string;
}

export interface NearbyPlace {
  id: string;
  name: string;
  type: "police" | "hospital" | "help";
  distance: string;
  address: string;
  open: boolean;
  rating: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

interface AppState {
  // Navigation
  currentScreen: ScreenId;
  previousScreen: ScreenId | null;
  screenHistory: ScreenId[];
  showScreen: (screen: ScreenId) => void;
  goBack: () => void;

  // Auth
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string, name: string) => void;
  logout: () => void;

  // Profile
  emergencyContacts: EmergencyContact[];
  addContact: (contact: Omit<EmergencyContact, "id">) => void;
  removeContact: (id: string) => void;
  updateContacts: (contacts: EmergencyContact[]) => void;

  // SOS
  sosActive: boolean;
  sosCountdown: number;
  triggerSOS: () => void;
  cancelSOS: () => void;

  // Safety layers
  safetyLayers: SafetyLayer[];
  toggleLayer: (id: string) => void;

  // Safety score
  safetyScore: number;
  setSafetyScore: (score: number) => void;

  // Nearby places filter
  nearbyFilter: "police" | "hospital" | "help" | "cctv";
  setNearbyFilter: (filter: "police" | "hospital" | "help" | "cctv") => void;

  // Live location sharing
  sharingContacts: string[];
  toggleSharing: (contactName: string) => void;

  // Chat
  messages: ChatMessage[];
  addMessage: (message: Omit<ChatMessage, "id" | "timestamp">) => void;
  clearMessages: () => void;

  // Destination for route
  destination: string;
  transportMode: "walking" | "driving" | "transit";
  setDestination: (dest: string) => void;
  setTransportMode: (mode: "walking" | "driving" | "transit") => void;

  // User location (real GPS)
  userLocation: { lng: number; lat: number } | null;
  setUserLocation: (loc: { lng: number; lat: number } | null) => void;

  // Active trip
  tripActive: boolean;
  tripStartTime: number | null;
  tripRoute: [number, number][] | null; // selected route coordinates
  tripDistance: number; // meters
  tripSpeed: number; // km/h
  tripTimer: number; // seconds
  startActiveTrip: (route: [number, number][], destination: string) => void;
  endActiveTrip: () => void;
  updateTripStats: (speed: number, distance: number) => void;
  setTripTimer: (seconds: number) => void;

  // Recent trips
  recentTrips: { id: string; destination: string; date: string; duration: string; distance: string; score: number }[];
  addRecentTrip: (trip: { destination: string; duration: string; distance: string; score: number }) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentScreen: "splash",
  previousScreen: null,
  screenHistory: ["splash"],

  showScreen: (screen) =>
    set((state) => ({
      previousScreen: state.currentScreen,
      currentScreen: screen,
      screenHistory: [...state.screenHistory, screen],
    })),

  goBack: () =>
    set((state) => {
      const history = [...state.screenHistory];
      history.pop();
      const prev = history[history.length - 1] || "home";
      return {
        currentScreen: prev,
        previousScreen: state.currentScreen,
        screenHistory: history,
      };
    }),

  isAuthenticated: false,
  user: null,

  login: (email, name) =>
    set({
      isAuthenticated: true,
      user: { email, name, phone: "+91 98765 43210" },
      currentScreen: "home",
      screenHistory: ["home"],
    }),

  logout: () =>
    set({
      isAuthenticated: false,
      user: null,
      currentScreen: "login",
      screenHistory: ["login"],
      sosActive: false,
    }),

  emergencyContacts: [
    { id: "1", name: "Mom (Sunita)", phone: "+91 98765 43210", relation: "Parent" },
    { id: "2", name: "Dad (Rajesh)", phone: "+91 98765 11111", relation: "Parent" },
    { id: "3", name: "Priya (Sister)", phone: "+91 98765 22222", relation: "Sibling" },
  ],

  addContact: (contact) =>
    set((state) => ({
      emergencyContacts: [
        ...state.emergencyContacts,
        { ...contact, id: Date.now().toString() },
      ],
    })),

  removeContact: (id) =>
    set((state) => ({
      emergencyContacts: state.emergencyContacts.filter((c) => c.id !== id),
    })),

  updateContacts: (contacts) => set({ emergencyContacts: contacts }),

  sosActive: false,
  sosCountdown: 5,

  triggerSOS: () => set({ sosActive: true, currentScreen: "sos" }),

  cancelSOS: () => set({ sosActive: false, currentScreen: "home" }),

  safetyLayers: [
    {
      id: "crime-heatmap",
      label: "Crime Heatmap",
      description: "Show areas with reported incidents",
      icon: "🔥",
      enabled: true,
      color: "#FF3B30",
    },
    {
      id: "safe-zones",
      label: "Safe Zones",
      description: "Well-lit and crowded areas",
      icon: "🛡️",
      enabled: true,
      color: "#34C759",
    },
    {
      id: "police-stations",
      label: "Police Stations",
      description: "Nearby police outposts",
      icon: "🚔",
      enabled: true,
      color: "#5E5CE6",
    },
    {
      id: "cctv-coverage",
      label: "CCTV Cameras",
      description: "100+ Delhi CCTV camera locations",
      icon: "📹",
      enabled: true,
      color: "#AF52DE",
    },
    {
      id: "street-lighting",
      label: "Street Lighting",
      description: "Well-lit streets at night",
      icon: "💡",
      enabled: true,
      color: "#FF9500",
    },
    {
      id: "emergency-phones",
      label: "Emergency Phones",
      description: "Public emergency call boxes",
      icon: "📞",
      enabled: false,
      color: "#FF3B30",
    },
  ],

  toggleLayer: (id) =>
    set((state) => ({
      safetyLayers: state.safetyLayers.map((layer) =>
        layer.id === id ? { ...layer, enabled: !layer.enabled } : layer
      ),
    })),

  safetyScore: 82,
  setSafetyScore: (score) => set({ safetyScore: score }),

  nearbyFilter: "police",
  setNearbyFilter: (filter) => set({ nearbyFilter: filter }),

  sharingContacts: ["Mom (Sunita)", "Priya (Sister)"],
  toggleSharing: (contactName) =>
    set((state) => ({
      sharingContacts: state.sharingContacts.includes(contactName)
        ? state.sharingContacts.filter((c) => c !== contactName)
        : [...state.sharingContacts, contactName],
    })),

  messages: [
    {
      id: "1",
      role: "assistant",
      content: "Hi! I'm your AI Safety Assistant. I can help you find safe routes, check area safety scores, or guide you during emergencies. How can I help you today?",
      timestamp: Date.now(),
    },
  ],

  addMessage: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { ...message, id: Date.now().toString(), timestamp: Date.now() },
      ],
    })),

  clearMessages: () => set({ messages: [] }),

  destination: "",
  transportMode: "walking",
  setDestination: (dest) => set({ destination: dest }),
  setTransportMode: (mode) => set({ transportMode: mode }),

  userLocation: null,
  setUserLocation: (loc) => set({ userLocation: loc }),

  tripActive: false,
  tripStartTime: null,
  tripRoute: null,
  tripDistance: 0,
  tripSpeed: 0,
  tripTimer: 0,

  startActiveTrip: (route, dest) =>
    set({
      tripActive: true,
      tripStartTime: Date.now(),
      tripRoute: route,
      tripDistance: 0,
      tripSpeed: 0,
      tripTimer: 0,
      destination: dest,
      currentScreen: "active-trip",
      screenHistory: ["active-trip"],
    }),

  endActiveTrip: () =>
    set((state) => {
      // Add to recent trips
      const duration = state.tripStartTime
        ? `${Math.floor((Date.now() - state.tripStartTime) / 60000)} min`
        : "0 min";
      const newTrip = {
        id: Date.now().toString(),
        destination: state.destination || "Unknown",
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        duration,
        distance: `${(state.tripDistance / 1000).toFixed(1)} km`,
        score: 85,
      };
      return {
        tripActive: false,
        tripStartTime: null,
        tripRoute: null,
        tripDistance: 0,
        tripSpeed: 0,
        tripTimer: 0,
        recentTrips: [newTrip, ...state.recentTrips].slice(0, 5),
        currentScreen: "home",
        screenHistory: ["home"],
      };
    }),

  updateTripStats: (speed, distance) =>
    set({ tripSpeed: speed, tripDistance: distance }),

  setTripTimer: (seconds) => set({ tripTimer: seconds }),

  recentTrips: [],
  addRecentTrip: (trip) =>
    set((state) => ({
      recentTrips: [
        { id: Date.now().toString(), date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }), ...trip },
        ...state.recentTrips,
      ].slice(0, 5),
    })),
}));
