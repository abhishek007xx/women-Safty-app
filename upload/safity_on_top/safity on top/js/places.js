// ============================================
// PLACES — Nearby Safe Places via Overpass API
// ============================================

const Places = (() => {
  const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
  let placesMap = null;
  let mapMarkers = [];
  let userLocationMarker = null;
  let allPlaces = [];
  let currentFilter = 'police';
  let userCoords = null;

  // ---- Initialize Places Module ----
  async function init() {
    setupFilterEvents();
    await loadPlaces();
  }

  // ---- Setup Filter Button Events ----
  function setupFilterEvents() {
    document.querySelectorAll('.place-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.place-filter-btn').forEach(b => {
          b.classList.remove('active');
          b.style.background = 'var(--bg-card)';
          b.style.color = 'var(--text-primary)';
          b.style.border = '1px solid var(--border)';
        });

        const target = e.target.closest('.place-filter-btn');
        target.classList.add('active');
        target.style.background = 'var(--accent)';
        target.style.color = 'white';
        target.style.border = '1px solid var(--accent)';

        currentFilter = target.dataset.type;
        applyFilter();
      });
    });
  }

  // ---- Load Places (Cache or Fetch) ----
  async function loadPlaces() {
    const position = await getCurrentPosition();
    if (!position) {
      document.getElementById('places-list').innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">⚠️</span>
          <p>Unable to retrieve current location.</p>
        </div>`;
      return;
    }

    userCoords = {
      lat: position.coords.latitude,
      lng: position.coords.longitude
    };

    // Initialize Mapbox map for Places
    initMap(userCoords);

    // Caching check (10 minutes, within 200m)
    const cachedData = localStorage.getItem('safe_places_cache');
    if (cachedData) {
      try {
        const cache = JSON.parse(cachedData);
        const ageInMs = Date.now() - cache.timestamp;
        const distanceMoved = haversineDistance(cache.lat, cache.lng, userCoords.lat, userCoords.lng);

        if (ageInMs < 600000 && distanceMoved < 200) {
          console.log('[Places] Using cached Overpass results');
          allPlaces = cache.data;
          applyFilter();
          return;
        }
      } catch (e) {
        localStorage.removeItem('safe_places_cache');
      }
    }

    // Fetch from Overpass API
    await fetchNearby(userCoords.lat, userCoords.lng);
  }

  // ---- Initialize Local Map ----
  function initMap(coords) {
    if (placesMap) {
      placesMap.setCenter([coords.lng, coords.lat]);
      updateUserMarker(coords);
      return;
    }

    mapboxgl.accessToken = CONFIG.MAPBOX_TOKEN;
    placesMap = new mapboxgl.Map({
      container: 'places-map-container',
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [coords.lng, coords.lat],
      zoom: 14,
      attributionControl: false
    });

    placesMap.on('load', () => {
      updateUserMarker(coords);
      placesMap.resize();
    });
  }

  function updateUserMarker(coords) {
    if (!placesMap) return;

    if (userLocationMarker) {
      userLocationMarker.setLngLat([coords.lng, coords.lat]);
    } else {
      const el = document.createElement('div');
      el.className = 'user-marker-pulse';
      userLocationMarker = new mapboxgl.Marker({ element: el })
        .setLngLat([coords.lng, coords.lat])
        .addTo(placesMap);
    }
  }

  // ---- Fetch from Overpass API ----
  async function fetchNearby(lat, lng) {
    // Queries Police (amenity=police), Hospitals (amenity=hospital), and Railway/Metro stations (railway=station)
    const query = `[out:json][timeout:25];
(
  node["amenity"="police"](around:2000,${lat},${lng});
  node["amenity"="hospital"](around:2000,${lat},${lng});
  node["railway"="station"](around:2000,${lat},${lng});
);
out body;`;

    try {
      const resp = await fetch(OVERPASS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(query)
      });

      if (!resp.ok) throw new Error('Overpass API returned status ' + resp.status);

      const data = await resp.json();
      allPlaces = (data.elements || []).map(el => {
        let type = 'metro'; // Fallback
        let icon = '🚇';
        let color = '#FFB347'; // Yellow

        if (el.tags?.amenity === 'police') {
          type = 'police';
          icon = '🚔';
          color = '#4A90D9';
        } else if (el.tags?.amenity === 'hospital') {
          type = 'hospital';
          icon = '🏥';
          color = '#E94560';
        }

        const pLat = el.lat || el.center?.lat;
        const pLng = el.lon || el.center?.lon;
        const dist = haversineDistance(lat, lng, pLat, pLng);

        return {
          id: el.id,
          name: el.tags?.name || `${type.charAt(0).toUpperCase() + type.slice(1)} Station`,
          type: type,
          lat: pLat,
          lng: pLng,
          icon: icon,
          color: color,
          distance: dist
        };
      }).filter(p => p.lat && p.lng);

      // Cache results in localStorage
      localStorage.setItem('safe_places_cache', JSON.stringify({
        timestamp: Date.now(),
        lat: lat,
        lng: lng,
        data: allPlaces
      }));

      applyFilter();

    } catch (err) {
      console.error('[Places] Fetch error:', err);
      document.getElementById('places-list').innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">⚠️</span>
          <p>Failed to load nearby safe places.</p>
        </div>`;
    }
  }

  // ---- Apply Filter (Render List & Map Markers) ----
  function applyFilter() {
    clearMapMarkers();

    const filtered = allPlaces
      .filter(p => p.type === currentFilter)
      .sort((a, b) => a.distance - b.distance);

    // Render List
    renderList(filtered);

    // Draw Map Markers
    if (!placesMap) return;

    const bounds = new mapboxgl.LngLatBounds();
    bounds.extend([userCoords.lng, userCoords.lat]);

    filtered.forEach(p => {
      // Create Custom Icon Element
      const el = document.createElement('div');
      el.style.fontSize = '24px';
      el.style.cursor = 'pointer';
      el.textContent = p.icon;

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([p.lng, p.lat])
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(`
          <div style="color: var(--text-primary); text-align: center;">
            <strong style="display:block; margin-bottom: 5px;">${p.icon} ${p.name}</strong>
            <span style="font-size: 0.85rem; color: var(--text-muted);">${(p.distance / 1000).toFixed(2)} km away</span>
            <button onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}', '_blank')" class="btn btn-primary btn-sm" style="margin-top: 8px; width: 100%; font-size: 0.8rem; padding: 4px;">
              Directions
            </button>
          </div>
        `))
        .addTo(placesMap);

      mapMarkers.push(marker);
      bounds.extend([p.lng, p.lat]);
    });

    // Fit map to show user and safe places (with padding)
    if (filtered.length > 0) {
      placesMap.fitBounds(bounds, { padding: 40 });
    }
  }

  // ---- Render List View ----
  function renderList(places) {
    const listEl = document.getElementById('places-list');
    if (!listEl) return;

    if (places.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state" style="padding: 30px;">
          <span class="empty-icon">📍</span>
          <p>No ${currentFilter}s found within 2km.</p>
        </div>`;
      return;
    }

    listEl.innerHTML = places.map(p => {
      const distStr = p.distance < 1000 
        ? `${Math.round(p.distance)} m` 
        : `${(p.distance / 1000).toFixed(2)} km`;

      return `
        <div class="place-card" style="display: flex; align-items: center; background: var(--bg-card); padding: 12px 16px; border-radius: 12px; margin-bottom: 10px; border: 1px solid var(--border); cursor: pointer;" onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}', '_blank')">
          <div class="place-icon" style="font-size: 1.8rem; margin-right: 12px;">
            ${p.icon}
          </div>
          <div style="flex: 1;">
            <h4 style="font-size: 1rem; font-weight: 700; color: var(--text-primary); margin: 0 0 4px 0;">${p.name}</h4>
            <span style="font-size: 0.85rem; color: var(--text-muted);">${distStr} away</span>
          </div>
          <div style="color: var(--accent); font-weight: bold; font-size: 1.2rem;">🧭</div>
        </div>
      `;
    }).join('');
  }

  // ---- Clear Map Markers ----
  function clearMapMarkers() {
    mapMarkers.forEach(m => m.remove());
    mapMarkers = [];
  }

  // ---- Helpers ----
  function haversineDistance(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function getCurrentPosition() {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
      });
    }).catch(() => null);
  }

  return {
    init,
    loadPlaces,
    allPlaces: () => allPlaces
  };
})();
