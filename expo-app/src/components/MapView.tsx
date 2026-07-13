import React, { useRef, useEffect, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import RNMapView, { Marker, Polyline } from "react-native-maps";

// SafeHer color scheme
// Primary blue: #5E5CE6 | Red: #FF3B30 | Green: #34C759 | Purple: #AF52DE | Orange: #FF9500

export interface MapMarker {
  lat: number;
  lng: number;
  /** Pin color. Defaults to the SafeHer primary blue. */
  color?: string;
  /** Optional emoji to render inside the pin (currently informational). */
  emoji?: string;
  /** Optional popup text shown as a marker title/callout. */
  popup?: string;
}

export interface RouteData {
  /**
   * Coordinates as [lng, lat] pairs (GeoJSON convention),
   * matching the web app's coordinate format.
   */
  coordinates: [number, number][];
  color: string;
  /** Whether this route is the currently selected/primary route. */
  selected?: boolean;
}

export interface MapViewProps {
  /** Map center in { lat, lng } form. */
  center?: { lat: number; lng: number };
  /** Zoom level (0–20). Defaults to 14. */
  zoom?: number;
  /** Place markers to display. */
  markers?: MapMarker[];
  /** Route lines to draw. */
  routes?: RouteData[];
  /** Show the user's location dot. Requires `userLocation` to be set. */
  showUserLocation?: boolean;
  /** Current user location in { lat, lng } form. */
  userLocation?: { lat: number; lng: number } | null;
  /** Fit the map viewport to contain all markers + routes + user location. */
  fitBounds?: boolean;
  /** Reserved for API compatibility with the web component (no-op on native). */
  className?: string;
  /** Optional children rendered above the map (e.g. floating overlays). */
  children?: React.ReactNode;
}

// Default region: New Delhi (Connaught Place)
const DEFAULT_REGION = {
  latitude: 28.6328,
  longitude: 77.219,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

/** Convert a Mapbox-style zoom level (0–20) to a latitude delta. */
function deltaFromZoom(zoom: number): number {
  // 360 / 2^zoom gives an approximate delta at the equator.
  const clamped = Math.max(0, Math.min(20, zoom));
  return 360 / Math.pow(2, clamped);
}

/**
 * MapView — a thin wrapper around react-native-maps that mirrors the
 * web app's MapView API (center, zoom, markers, routes, user location).
 *
 * Markers accept { lat, lng } coordinates. Route coordinates are
 * [lng, lat] pairs (GeoJSON convention) and are converted internally
 * to the { latitude, longitude } shape react-native-maps expects.
 */
export function MapView({
  center,
  zoom = 14,
  markers = [],
  routes = [],
  showUserLocation = false,
  userLocation = null,
  fitBounds = false,
  className,
  children,
}: MapViewProps) {
  const mapRef = useRef<RNMapView>(null);

  const delta = deltaFromZoom(zoom);

  const initialRegion = center
    ? {
        latitude: center.lat,
        longitude: center.lng,
        latitudeDelta: delta,
        longitudeDelta: delta,
      }
    : DEFAULT_REGION;

  // Animate to the new center/zoom when they change.
  useEffect(() => {
    if (!mapRef.current || !center) return;
    mapRef.current.animateToRegion(
      {
        latitude: center.lat,
        longitude: center.lng,
        latitudeDelta: deltaFromZoom(zoom),
        longitudeDelta: deltaFromZoom(zoom),
      },
      300
    );
  }, [center?.lat, center?.lng, zoom]);

  // Fit the viewport to contain all markers + routes + user location.
  const fitToAll = useCallback(() => {
    if (!mapRef.current) return;
    const points: { latitude: number; longitude: number }[] = [];
    markers.forEach((m) => points.push({ latitude: m.lat, longitude: m.lng }));
    routes.forEach((r) =>
      r.coordinates.forEach((c) => points.push({ latitude: c[1], longitude: c[0] }))
    );
    if (userLocation) points.push({ latitude: userLocation.lat, longitude: userLocation.lng });
    if (points.length === 0) return;

    const lats = points.map((p) => p.latitude);
    const lngs = points.map((p) => p.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const padding = 0.005; // ~500m of breathing room

    mapRef.current.animateToRegion({
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: Math.max(maxLat - minLat + padding, 0.01),
      longitudeDelta: Math.max(maxLng - minLng + padding, 0.01),
    });
  }, [markers, routes, userLocation]);

  useEffect(() => {
    if (fitBounds) fitToAll();
  }, [fitBounds, fitToAll]);

  return (
    <View style={styles.container}>
      <RNMapView
        ref={mapRef}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={false}
        showsCompass={false}
        showsMyLocationButton={false}
        showsScale={false}
        showsTraffic={false}
        zoomEnabled
        scrollEnabled
        rotateEnabled
        pitchEnabled={false}
        loadingEnabled
        loadingBackgroundColor="#E8F0FA"
        loadingIndicatorColor="#5E5CE6"
      >
        {/* User location marker — custom blue dot with a white ring,
            matching the web app's user pin styling. */}
        {showUserLocation && userLocation && (
          <Marker
            coordinate={{ latitude: userLocation.lat, longitude: userLocation.lng }}
            anchor={{ x: 0.5, y: 0.5 }}
            zIndex={999}
            tracksViewChanges={false}
          >
            <View style={styles.userDot} />
          </Marker>
        )}

        {/* Place markers */}
        {markers.map((m, i) => (
          <Marker
            key={`marker-${i}-${m.lat.toFixed(4)}-${m.lng.toFixed(4)}`}
            coordinate={{ latitude: m.lat, longitude: m.lng }}
            pinColor={m.color || "#5E5CE6"}
            title={m.popup}
            tracksViewChanges={false}
          />
        ))}

        {/* Route polylines */}
        {routes.map((r, i) => (
          <Polyline
            key={`route-${i}`}
            coordinates={r.coordinates.map((c) => ({
              latitude: c[1],
              longitude: c[0],
            }))}
            strokeColor={r.color}
            strokeWidth={r.selected ? 6 : 3}
            lineCap="round"
            lineJoin="round"
            zIndex={r.selected ? 10 : 1}
          />
        ))}
      </RNMapView>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 20,
    backgroundColor: "#E8F0FA",
  },
  map: {
    flex: 1,
  },
  userDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#5E5CE6",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#5E5CE6",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 4,
  },
});
