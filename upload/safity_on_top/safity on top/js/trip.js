// ============================================
// TRIP — Smart Trip Mode, Route Planning, GPS Tracking, Anomaly Detection
// ============================================

const Trip = (() => {
  let isActive = false;
  let watchId = null;
  let tripId = null;
  let locationHistory = [];
  let lastTimestamp = null;
  let tripStartTime = null;
  let tripDurationTimer = null;
  
  let currentTransportMode = 'walking'; // default
  let currentOrigin = null;
  let currentDestination = null;
  let routeAlternatives = [];
  let selectedRouteIndex = 0;
  
  let totalDistanceMeters = 0;
  let isBackground = false;
  let audioContext = null;

  // ---- Bind UI Events ----
  function init() {
    // Mode selection
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.mode-btn').forEach(b => {
          b.classList.remove('active');
          b.style.background = 'transparent';
          b.style.color = 'var(--text-primary)';
          b.style.border = '1px solid var(--border)';
        });
        const target = e.target.closest('.mode-btn');
        target.classList.add('active');
        target.style.background = 'var(--accent)';
        target.style.color = 'white';
        target.style.border = '1px solid var(--accent)';
        currentTransportMode = target.dataset.mode;
      });
    });

    // Start trip from map view bottom card
    document.getElementById('map-start-trip-btn')?.addEventListener('click', () => {
      startTrip();
    });
    
    document.getElementById('active-trip-end-btn')?.addEventListener('click', () => {
      endTrip();
    });
    
    // Safety check button
    document.getElementById('safety-check-ok-btn')?.addEventListener('click', () => {
      resolveSafetyCheck();
    });

    // Route selection callback from map
    if (window.MapModule) {
      MapModule.setOnRouteSelected((routeId) => {
        const index = routeAlternatives.findIndex(r => r.id === routeId);
        if (index !== -1) {
          selectRoute(index);
        }
      });
    }

    // Page Visibility for Background Tracking
    document.addEventListener('visibilitychange', () => {
      isBackground = document.visibilityState === 'hidden';
      if (isActive) {
        // Restart tracking with new frequency
        stopTracking();
        trackLocation();
      }
    });
  }

  // ---- Find Safe Routes (Plan Phase) ----
  async function findRoutes(destinationQuery) {
    if (!destinationQuery) {
      alert('Please enter a destination.');
      return;
    }

    const position = await getCurrentPosition();
    if (!position) {
      alert('Unable to get your current location.');
      return;
    }

    currentOrigin = [position.coords.longitude, position.coords.latitude];
    
    // Geocode destination
    const destCoords = await geocodeAddress(destinationQuery);
    if (!destCoords) {
      alert('Location not found.');
      return;
    }
    currentDestination = destCoords;

    // Fetch directions from Mapbox (request alternatives)
    const url = `https://api.mapbox.com/directions/v5/mapbox/${currentTransportMode}/${currentOrigin[0]},${currentOrigin[1]};${currentDestination[0]},${currentDestination[1]}?alternatives=true&geometries=geojson&overview=full&access_token=${CONFIG.MAPBOX_TOKEN}`;
    
    try {
      const resp = await fetch(url);
      const data = await resp.json();

      if (!data.routes || data.routes.length === 0) {
        alert('No routes found.');
        return;
      }

      // Limit to 2 alternatives for simplicity
      const routes = data.routes.slice(0, 2);
      routeAlternatives = [];

      for (let i = 0; i < routes.length; i++) {
        const route = routes[i];
        const geojson = {
          type: 'LineString',
          coordinates: route.geometry.coordinates
        };

        // Call Supabase Edge Function to get safety score
        const safetyData = await getSafetyScore(geojson);
        const score = safetyData ? safetyData.score : 100; // Default to 100 if fails
        
        let color = '#00D2A0'; // Green
        if (score < 50) color = '#E94560'; // Red
        else if (score < 80) color = '#FFB347'; // Yellow

        routeAlternatives.push({
          id: `route-${i}`,
          geometry: geojson,
          color: color,
          score: score,
          distance: (route.distance / 1000).toFixed(1), // km
          duration: Math.round(route.duration / 60), // minutes
          selected: i === 0 // Select first by default
        });
      }

      // Draw on map
      MapModule.drawRoutes(routeAlternatives);
      selectRoute(0); // Update bottom card

    } catch (err) {
      console.error('[Trip] Error finding routes:', err);
      alert('Failed to calculate routes.');
    }
  }

  // ---- Select Route ----
  function selectRoute(index) {
    selectedRouteIndex = index;
    const selected = routeAlternatives[index];
    
    MapModule.selectRoute(selected.id, routeAlternatives);
    
    // Update bottom card
    const scoreEl = document.getElementById('route-score');
    const etaEl = document.getElementById('route-eta');
    const distEl = document.getElementById('route-distance');
    
    if (scoreEl) {
      scoreEl.textContent = selected.score;
      scoreEl.style.color = selected.color;
    }
    if (etaEl) etaEl.textContent = `${selected.duration} min`;
    if (distEl) distEl.textContent = `${selected.distance} km`;
  }

  // ---- Start Trip (Execution Phase) ----
  async function startTrip() {
    if (isActive) {
      alert('Trip already active');
      return;
    }
    if (routeAlternatives.length === 0) {
      alert('No route selected.');
      return;
    }

    isActive = true;
    tripId = 'trip_' + Date.now();
    locationHistory = [];
    totalDistanceMeters = 0;
    tripStartTime = Date.now();

    // UI Updates
    document.getElementById('route-details-card').style.display = 'none';
    document.getElementById('active-trip-top-bar').style.display = 'flex';
    document.getElementById('active-trip-bottom-bar').style.display = 'flex';
    
    document.getElementById('map-view-toggle-btn').style.display = 'none'; // Lock to map view
    document.getElementById('map-back-btn').style.display = 'none'; // Hide dashboard button during active trip

    // Timer
    tripDurationTimer = setInterval(updateTripTimer, 1000);

    // Save trip to Supabase
    try {
      const sb = getSupabase();
      const user = await Auth.getUser();
      if (sb && user) {
        const modeMap = {
          'walking': 'walk',
          'driving': 'cab',
          'cycling': 'public_transit' // Mapbox cycling/transit mapped to mode enum
        };
        const dbMode = modeMap[currentTransportMode] || 'walk';

        const { data, error } = await sb.from('trips').insert({
          user_id: user.id,
          start_lat: currentOrigin[1],
          start_lng: currentOrigin[0],
          end_lat: currentDestination[1],
          end_lng: currentDestination[0],
          status: 'active',
          mode: dbMode,
        }).select('id').single();

        if (!error && data) {
          tripId = data.id;
        }
      }
    } catch (err) {
      console.error('[Trip] Failed to save trip:', err);
    }

    // Start GPS tracking
    trackLocation();
    console.log('[Trip] Started:', tripId);
  }

  function updateTripTimer() {
    const now = Date.now();
    const diff = Math.floor((now - tripStartTime) / 1000);
    const h = String(Math.floor(diff / 3600)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const s = String(diff % 60).padStart(2, '0');
    const timerEl = document.getElementById('active-trip-timer');
    if (timerEl) timerEl.textContent = `${h}:${m}:${s}`;
  }

  // ---- Stop Trip ----
  async function endTrip() {
    if (!isActive) return;

    isActive = false;
    stopTracking();
    clearInterval(tripDurationTimer);
    MapModule.clearRoute();

    document.getElementById('active-trip-top-bar').style.display = 'none';
    document.getElementById('active-trip-bottom-bar').style.display = 'none';
    const toggleBtn = document.getElementById('map-view-toggle-btn');
    if (toggleBtn) toggleBtn.style.display = 'block';
    
    const backBtn = document.getElementById('map-back-btn');
    if (backBtn) backBtn.style.display = 'block';

    // Update trip in Supabase
    try {
      const sb = getSupabase();
      if (sb && tripId) {
        await sb.from('trips')
          .update({ status: 'completed' })
          .eq('id', tripId);
      }
    } catch (err) {
      console.error('[Trip] Failed to update trip:', err);
    }

    tripId = null;
    routeAlternatives = [];
    locationHistory = [];
    
    if (window.showToast) showToast('Trip ended successfully. ✅', 'success');
    else alert('Trip ended successfully. ✅');
  }

  // ---- GPS Tracking ----
  function trackLocation() {
    if (watchId) navigator.geolocation.clearWatch(watchId);

    // If background, reduce frequency via maximumAge
    const options = {
      enableHighAccuracy: !isBackground,
      maximumAge: isBackground ? 30000 : 10000, 
      timeout: 10000
    };

    let lastSent = 0;

    watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        const { longitude, latitude, speed } = pos.coords;
        const now = Date.now();

        MapModule.updateUserPosition(longitude, latitude);

        // Calculate distance
        if (locationHistory.length > 0) {
          const lastLoc = locationHistory[locationHistory.length - 1];
          totalDistanceMeters += haversineDistance(lastLoc.lat, lastLoc.lng, latitude, longitude);
        }

        locationHistory.push({
          lng: longitude,
          lat: latitude,
          speed: speed || 0,
          timestamp: now,
        });

        // Update UI Bars
        const speedKmh = ((speed || 0) * 3.6).toFixed(1);
        document.getElementById('active-trip-speed').textContent = speedKmh;
        document.getElementById('active-trip-distance').textContent = (totalDistanceMeters / 1000).toFixed(2);

        // Throttle Supabase updates to every 10s (or 30s in bg)
        const updateInterval = isBackground ? 30000 : 10000;
        if (now - lastSent >= updateInterval) {
          pushLocationUpdate(longitude, latitude, speed);
          lastSent = now;
        }

        detectAnomaly(longitude, latitude, speed, now);
      },
      (err) => console.error('[Trip] GPS error:', err),
      options
    );
  }

  function stopTracking() {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
  }

  // ---- Push Location to Supabase ----
  async function pushLocationUpdate(lng, lat, speed) {
    try {
      const sb = getSupabase();
      const user = await Auth.getUser();
      if (!sb || !tripId || !user) return;
      
      let batteryLevel = 100;
      if (navigator.getBattery) {
        const bat = await navigator.getBattery();
        batteryLevel = Math.round(bat.level * 100);
      }

      await sb.from('active_locations').insert({
        trip_id: tripId,
        user_id: user.id,
        lat: lat,
        lng: lng,
        battery: batteryLevel,
      });
    } catch (err) {}
  }

  // ---- Anomaly Detection ----
  let anomalyTimeout = null;

  async function detectAnomaly(lng, lat, speed, timestamp) {
    if (document.getElementById('safety-check-modal').classList.contains('active')) return;

    // 1. Route Deviation: > 200 meters for > 30 seconds
    if (routeAlternatives.length > 0) {
      const routeCoords = routeAlternatives[selectedRouteIndex].geometry.coordinates;
      const minDist = getMinDistanceToRoute(lng, lat, routeCoords);
      
      if (minDist > 200) {
        if (!anomalyTimeout) {
          anomalyTimeout = setTimeout(() => {
            showSafetyCheck('route_deviation', 'You have deviated significantly from your planned route.');
          }, 30000); // 30 seconds delay
        }
      } else {
        clearTimeout(anomalyTimeout);
        anomalyTimeout = null;
      }
    }

    // 2. Unexpected Stop: Speed < 1 km/h for > 3 minutes (180s)
    const speedKmh = (speed || 0) * 3.6;
    if (speedKmh < 1.0 && locationHistory.length > 0) {
      const firstStop = locationHistory.find(loc => (loc.speed || 0) * 3.6 < 1.0);
      if (firstStop && (timestamp - firstStop.timestamp > 180000)) {
        // Check if near destination
        const distToDest = haversineDistance(lat, lng, currentDestination[1], currentDestination[0]);
        if (distToDest > 500) {
          showSafetyCheck('unexpected_stop', 'You have been stopped for a long time. Are you okay?');
        }
      }
    }

    // 3. Low Battery: < 5% and not charging
    if (navigator.getBattery) {
      const bat = await navigator.getBattery();
      if (bat.level < 0.05 && !bat.charging) {
        showSafetyCheck('low_battery', 'Your battery is critically low. Sending last known location.');
      }
    }
  }

  // ---- Safety Check Overlay ----
  let safetyCountdownTimer = null;
  
  function playAlertSound() {
    try {
      if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, audioContext.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.5);
      gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
      osc.connect(gainNode);
      gainNode.connect(audioContext.destination);
      osc.start();
      osc.stop(audioContext.currentTime + 1);
    } catch(e) {}
  }

  function showSafetyCheck(type, message) {
    const modal = document.getElementById('safety-check-modal');
    const reasonEl = document.getElementById('safety-check-reason');
    const timerEl = document.getElementById('safety-check-timer');
    if (!modal) return;

    if (reasonEl) reasonEl.textContent = message;
    modal.classList.add('active');
    
    // Play alert sound
    playAlertSound();
    
    // Vibrate device
    if (navigator.vibrate) navigator.vibrate([500, 200, 500, 200, 500]);

    let countdownValue = 60;
    if (timerEl) timerEl.textContent = countdownValue;

    if (safetyCountdownTimer) clearInterval(safetyCountdownTimer);
    
    safetyCountdownTimer = setInterval(() => {
      countdownValue--;
      if (timerEl) timerEl.textContent = countdownValue;

      if (countdownValue <= 0) {
        clearInterval(safetyCountdownTimer);
        modal.classList.remove('active');
        if (window.SOS) SOS.trigger(); // Trigger SOS
      }
    }, 1000);
  }

  function resolveSafetyCheck() {
    if (safetyCountdownTimer) clearInterval(safetyCountdownTimer);
    const modal = document.getElementById('safety-check-modal');
    if (modal) modal.classList.remove('active');
    
    // Reset anomaly history
    locationHistory = [locationHistory[locationHistory.length - 1]]; 
  }

  // ---- Helpers ----
  function getMinDistanceToRoute(lng, lat, coords) {
    let minDist = Infinity;
    for (const c of coords) {
      const d = haversineDistance(lat, lng, c[1], c[0]);
      if (d < minDist) minDist = d;
    }
    return minDist;
  }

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

  async function geocodeAddress(query) {
    try {
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${CONFIG.MAPBOX_TOKEN}&limit=1`;
      const resp = await fetch(url);
      const data = await resp.json();
      if (data.features && data.features.length > 0) return data.features[0].center;
      return null;
    } catch (err) {
      return null;
    }
  }

  async function getSafetyScore(lineStringGeoJSON) {
    try {
      const url = `${CONFIG.SUPABASE_URL}/functions/v1/calculate-safety-score`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${CONFIG.SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({ route_geometry: lineStringGeoJSON })
      });
      if (!resp.ok) return null;
      return await resp.json();
    } catch (err) {
      return null;
    }
  }

  function getCurrentPosition() {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
      });
    }).catch(() => null);
  }

  // Public API
  return {
    init, 
    startTrip, 
    endTrip, 
    findRoutes,
    trackLocation,
    detectAnomaly,
    showSafetyCheck,
    resolveSafetyCheck,
    isActive: () => isActive,
    getTripId: () => tripId,
    getCurrentPosition,
  };
})();
