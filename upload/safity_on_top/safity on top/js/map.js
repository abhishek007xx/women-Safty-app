// ============================================
// MAP — Mapbox Initialization, Route Drawing, Safety Zones
// ============================================

const MapModule = (() => {
  let map = null;
  let userMarker = null;
  let watchId = null;
  let onRouteSelectedCallback = null;

  // ---- Initialize Map ----
  function init(containerId = 'map-container') {
    if (map) return map;

    mapboxgl.accessToken = CONFIG.MAPBOX_TOKEN;

    map = new mapboxgl.Map({
      container: containerId,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [77.2, 28.6], // Delhi center
      zoom: 12,
      attributionControl: false,
    });

    // Add navigation controls
    map.addControl(new mapboxgl.NavigationControl(), 'bottom-right');

    // Add geolocation control
    const geolocate = new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
      showUserHeading: true,
    });
    map.addControl(geolocate, 'bottom-right');

    map.on('load', () => {
      console.log('[Map] Loaded successfully');
      geolocate.trigger();

      // Add empty route source for multiple routes
      map.addSource('routes', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      // Background line for routes (wider)
      map.addLayer({
        id: 'routes-line-bg',
        type: 'line',
        source: 'routes',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': ['case', ['boolean', ['get', 'selected'], false], 8, 4],
          'line-opacity': ['case', ['boolean', ['get', 'selected'], false], 1.0, 0.4],
        },
      });

      // Foreground line for routes
      map.addLayer({
        id: 'routes-line',
        type: 'line',
        source: 'routes',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': ['case', ['boolean', ['get', 'selected'], false], 5, 2],
          'line-opacity': 1.0,
        },
      });

      // Handle route clicks
      map.on('click', 'routes-line-bg', (e) => {
        if (e.features.length > 0 && onRouteSelectedCallback) {
          const routeId = e.features[0].properties.id;
          onRouteSelectedCallback(routeId);
        }
      });
      map.on('click', 'routes-line', (e) => {
        if (e.features.length > 0 && onRouteSelectedCallback) {
          const routeId = e.features[0].properties.id;
          onRouteSelectedCallback(routeId);
        }
      });

      // Change cursor on hover
      map.on('mouseenter', 'routes-line-bg', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'routes-line-bg', () => {
        map.getCanvas().style.cursor = '';
      });

      // Safety zone source
      map.addSource('safety-zones', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      map.addLayer({
        id: 'safety-zones-fill',
        type: 'fill',
        source: 'safety-zones',
        paint: {
          'fill-color': '#00D2A0',
          'fill-opacity': 0.15,
        },
      });

      map.addLayer({
        id: 'safety-zones-border',
        type: 'line',
        source: 'safety-zones',
        paint: {
          'line-color': '#00D2A0',
          'line-width': 2,
          'line-dasharray': [2, 2],
        },
      });
    });

    return map;
  }

  // ---- Get Map Instance ----
  function getMap() {
    return map;
  }

  // ---- Update User Location ----
  function updateUserPosition(lng, lat) {
    if (!map) return;

    if (!userMarker) {
      const markerEl = document.createElement('div');
      markerEl.className = 'user-marker-pulse';
      userMarker = new mapboxgl.Marker({ element: markerEl })
        .setLngLat([lng, lat])
        .addTo(map);
    } else {
      userMarker.setLngLat([lng, lat]);
    }
  }

  // ---- Draw Multiple Routes ----
  // routesData is an array of objects: { id, geometry, color, selected }
  function drawRoutes(routesData) {
    if (!map || !map.getSource('routes')) return;

    const features = routesData.map(r => ({
      type: 'Feature',
      geometry: r.geometry,
      properties: {
        id: r.id,
        color: r.color,
        selected: r.selected || false
      }
    }));

    const geojson = {
      type: 'FeatureCollection',
      features: features
    };

    map.getSource('routes').setData(geojson);

    // Fit map to first selected route, or all routes
    if (features.length > 0) {
      let targetRoute = features.find(f => f.properties.selected);
      if (!targetRoute) targetRoute = features[0];
      
      const coords = targetRoute.geometry.coordinates;
      const bounds = coords.reduce(
        (b, c) => b.extend(c),
        new mapboxgl.LngLatBounds(coords[0], coords[0])
      );
      map.fitBounds(bounds, { padding: 60 });
    }
  }

  // ---- Select Route ----
  function selectRoute(routeId, routesData) {
    const updatedRoutes = routesData.map(r => ({
      ...r,
      selected: r.id === routeId
    }));
    drawRoutes(updatedRoutes);
    return updatedRoutes;
  }

  function setOnRouteSelected(callback) {
    onRouteSelectedCallback = callback;
  }

  // ---- Clear Route ----
  function clearRoute() {
    if (map && map.getSource('routes')) {
      map.getSource('routes').setData({
        type: 'FeatureCollection',
        features: []
      });
    }
  }

  // ---- Add Safety Zones ----
  function addSafetyZones(zones) {
    if (!map || !map.getSource('safety-zones')) return;

    const features = zones.map((z) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [z.lng, z.lat],
      },
      properties: {
        name: z.name,
        type: z.type,
        radius: z.radius || 200,
      },
    }));

    // Convert points to circles (approximate)
    const circleFeatures = features.map((f) => {
      const center = f.geometry.coordinates;
      const radius = f.properties.radius;
      const points = 64;
      const coords = [];

      for (let i = 0; i < points; i++) {
        const angle = (i / points) * 2 * Math.PI;
        const dx = radius * Math.cos(angle);
        const dy = radius * Math.sin(angle);
        const lat = center[1] + (dy / 111320);
        const lng = center[0] + (dx / (111320 * Math.cos((center[1] * Math.PI) / 180)));
        coords.push([lng, lat]);
      }
      coords.push(coords[0]); // Close polygon

      return {
        type: 'Feature',
        geometry: { type: 'Polygon', coordinates: [coords] },
        properties: f.properties,
      };
    });

    map.getSource('safety-zones').setData({
      type: 'FeatureCollection',
      features: circleFeatures,
    });
  }

  // ---- Add Marker ----
  function addMarker(lng, lat, options = {}) {
    if (!map) return null;

    const markerOptions = {};
    if (options.color) markerOptions.color = options.color;

    const marker = new mapboxgl.Marker(markerOptions)
      .setLngLat([lng, lat])
      .addTo(map);

    if (options.popup) {
      marker.setPopup(
        new mapboxgl.Popup({ offset: 25 }).setHTML(options.popup)
      );
    }

    return marker;
  }

  // ---- Fly To ----
  function flyTo(lng, lat, zoom = 15) {
    if (map) {
      map.flyTo({ center: [lng, lat], zoom, essential: true });
    }
  }

  // ---- Resize ----
  function resize() {
    if (map) {
      setTimeout(() => map.resize(), 100);
    }
  }

  // ---- Destroy ----
  function destroy() {
    if (map) {
      map.remove();
      map = null;
      userMarker = null;
    }
  }

  return {
    init, getMap, updateUserPosition, drawRoutes, clearRoute, selectRoute, setOnRouteSelected,
    addSafetyZones, addMarker, flyTo, resize, destroy,
  };
})();
