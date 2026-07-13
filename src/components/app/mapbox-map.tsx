"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export interface MapMarker {
  lng: number;
  lat: number;
  color?: string;
  element?: HTMLElement;
  popup?: string;
}

export interface RouteData {
  id: string;
  coordinates: [number, number][];
  color: string;
  selected?: boolean;
}

interface MapboxMapProps {
  className?: string;
  center?: { lng: number; lat: number };
  zoom?: number;
  markers?: MapMarker[];
  routes?: RouteData[];
  showUserLocation?: boolean;
  userLocation?: { lng: number; lat: number } | null;
  userHeading?: number | null; // degrees 0-360 (0=North)
  fitBounds?: [[number, number], [number, number]] | null;
  onMapReady?: (map: maplibregl.Map) => void;
  onMapClick?: (lng: number, lat: number) => void;
  interactive?: boolean;
}

// Free OSM tile style
const MAP_STYLE = {
  version: 8,
  sources: {
    "osm-tiles": {
      type: "raster",
      tiles: [
        "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png",
      ],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
      maxzoom: 19,
    },
  },
  layers: [
    {
      id: "osm-layer",
      type: "raster",
      source: "osm-tiles",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

export function MapboxMap({
  className = "",
  center = { lng: 77.209, lat: 28.6139 },
  zoom = 12,
  markers = [],
  routes = [],
  showUserLocation = false,
  userLocation = null,
  userHeading = null,
  fitBounds = null,
  onMapReady,
  onMapClick,
  interactive = true,
}: MapboxMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE as maplibregl.StyleSpecification,
      center: [center.lng, center.lat],
      zoom,
      attributionControl: { compact: true },
      interactive,
    });

    map.on("load", () => {
      // Add route source
      map.addSource("routes", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      // Route background line (wider, semi-transparent)
      map.addLayer({
        id: "routes-line-bg",
        type: "line",
        source: "routes",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": ["get", "color"],
          "line-width": ["case", ["boolean", ["get", "selected"], false], 12, 7],
          "line-opacity": ["case", ["boolean", ["get", "selected"], false], 0.3, 0.15],
        },
      });

      // Route main line
      map.addLayer({
        id: "routes-line",
        type: "line",
        source: "routes",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": ["get", "color"],
          "line-width": ["case", ["boolean", ["get", "selected"], false], 6, 3],
          "line-opacity": 1.0,
        },
      });

      if (onMapReady) onMapReady(map);
    });

    if (onMapClick) {
      map.on("click", (e) => {
        onMapClick(e.lngLat.lng, e.lngLat.lat);
      });
    }

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update routes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getSource("routes")) return;

    const features = routes.map((r) => ({
      type: "Feature" as const,
      geometry: {
        type: "LineString" as const,
        coordinates: r.coordinates,
      },
      properties: {
        id: r.id,
        color: r.color,
        selected: r.selected || false,
      },
    }));

    (map.getSource("routes") as maplibregl.GeoJSONSource).setData({
      type: "FeatureCollection",
      features,
    });
  }, [routes]);

  // Update markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    markers.forEach((m) => {
      const markerOptions: maplibregl.MarkerOptions = {};
      if (m.color) markerOptions.color = m.color;
      if (m.element) markerOptions.element = m.element;

      const marker = new maplibregl.Marker(markerOptions)
        .setLngLat([m.lng, m.lat])
        .addTo(map);

      if (m.popup) {
        marker.setPopup(
          new maplibregl.Popup({ offset: 25, closeButton: true }).setHTML(m.popup)
        );
      }

      markersRef.current.push(marker);
    });
  }, [markers]);

  // Update user location marker with heading/direction
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !showUserLocation || !userLocation) return;

    if (!userMarkerRef.current) {
      // Create user marker with direction indicator
      const el = document.createElement("div");
      el.style.cssText = `
        position: relative;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
      `;

      // Outer pulse ring
      const pulseRing = document.createElement("div");
      pulseRing.style.cssText = `
        position: absolute;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: rgba(94, 92, 230, 0.2);
        animation: userPulse 2s infinite;
      `;

      // Direction arrow (only visible when heading is available)
      const arrow = document.createElement("div");
      arrow.className = "user-heading-arrow";
      arrow.style.cssText = `
        position: absolute;
        width: 0;
        height: 0;
        border-left: 8px solid transparent;
        border-right: 8px solid transparent;
        border-bottom: 14px solid #5E5CE6;
        top: -10px;
        transition: transform 0.3s ease;
        display: none;
        filter: drop-shadow(0 1px 3px rgba(0,0,0,0.4));
      `;

      // Center dot
      const dot = document.createElement("div");
      dot.style.cssText = `
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: #5E5CE6;
        border: 3px solid white;
        box-shadow: 0 0 0 4px rgba(94, 92, 230, 0.3), 0 2px 8px rgba(0,0,0,0.3);
        position: relative;
        z-index: 2;
      `;

      el.appendChild(pulseRing);
      el.appendChild(arrow);
      el.appendChild(dot);

      // Add pulse animation style if not already added
      if (!document.getElementById("user-marker-pulse-style")) {
        const style = document.createElement("style");
        style.id = "user-marker-pulse-style";
        style.textContent = `
          @keyframes userPulse {
            0%, 100% { transform: scale(1); opacity: 0.4; }
            50% { transform: scale(1.5); opacity: 0; }
          }
        `;
        document.head.appendChild(style);
      }

      userMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([userLocation.lng, userLocation.lat])
        .addTo(map);
    } else {
      userMarkerRef.current.setLngLat([userLocation.lng, userLocation.lat]);
    }

    // Update heading arrow rotation
    const arrowEl = userMarkerRef.current.getElement().querySelector(".user-heading-arrow") as HTMLElement;
    if (arrowEl) {
      if (userHeading !== null && userHeading !== undefined) {
        arrowEl.style.display = "block";
        arrowEl.style.transform = `rotate(${userHeading}deg)`;
      } else {
        arrowEl.style.display = "none";
      }
    }
  }, [userLocation, showUserLocation, userHeading]);

  // Fit bounds
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fitBounds) return;

    const bounds = new maplibregl.LngLatBounds(fitBounds[0], fitBounds[1]);
    map.fitBounds(bounds, { padding: 60, maxZoom: 16 });
  }, [fitBounds]);

  // Handle resize when container becomes visible
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !containerRef.current) return;

    const observer = new ResizeObserver(() => {
      map.resize();
    });
    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, []);

  return <div ref={containerRef} className={`w-full h-full ${className}`} />;
}

// Helper to create a custom emoji marker element
export function createEmojiMarker(emoji: string, size = 28): HTMLElement {
  const el = document.createElement("div");
  el.style.cssText = `
    font-size: ${size}px;
    cursor: pointer;
    line-height: 1;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
  `;
  el.textContent = emoji;
  return el;
}

// Helper to create a colored dot marker
export function createDotMarker(color: string, size = 14): HTMLElement {
  const el = document.createElement("div");
  el.style.cssText = `
    width: ${size}px;
    height: ${size}px;
    border-radius: 50%;
    background: ${color};
    border: 2px solid white;
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
  `;
  return el;
}
