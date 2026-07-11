// ============================================
// TRACKER — Live Tracking Page for Emergency Contacts
// ============================================

const Tracker = (() => {
  let channel = null;
  let trackingMarker = null;
  let trackingMap = null;
  let isTracking = false;

  // ---- Initialize Tracker (for contact viewing the tracking page) ----
  function init(userId) {
    if (!userId) {
      showToast('Invalid tracking link', 'error');
      return;
    }

    initTrackingMap();
    subscribeToLocation(userId);
  }

  // ---- Init a secondary map for tracking view ----
  function initTrackingMap() {
    const container = document.getElementById('tracker-map-container');
    if (!container || trackingMap) return;

    mapboxgl.accessToken = CONFIG.MAPBOX_TOKEN;

    trackingMap = new mapboxgl.Map({
      container: 'tracker-map-container',
      style: 'mapbox://styles/mapbox/dark-v11',
      center: CONFIG.DEFAULT_CENTER,
      zoom: CONFIG.DEFAULT_ZOOM,
      attributionControl: false,
    });

    trackingMap.addControl(new mapboxgl.NavigationControl(), 'bottom-right');
  }

  // ---- Subscribe to Supabase Realtime ----
  function subscribeToLocation(userId) {
    const sb = getSupabase();
    if (!sb) return;

    channel = sb.channel('tracking-' + userId);

    channel.on('broadcast', { event: 'location' }, (payload) => {
      const { lat, lng, speed, timestamp } = payload.payload;
      updateTrackerPosition(lng, lat);
      updateTrackerInfo(lat, lng, speed, timestamp);
    });

    channel.on('broadcast', { event: 'sos' }, (payload) => {
      showTrackerSOS(payload.payload);
    });

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        isTracking = true;
        console.log('[Tracker] Subscribed to user:', userId);
        const statusEl = document.getElementById('tracker-status');
        if (statusEl) {
          statusEl.innerHTML = '<span class="status-dot active"></span> Live';
        }
      }
    });
  }

  // ---- Share Tracking Link ----
  async function shareTrackingLink() {
    const user = await Auth.getUser();
    if (!user) {
      showToast('Please login first', 'error');
      return;
    }

    const tripId = (window.Trip && Trip.isActive()) ? Trip.getTripId() : null;
    const trackingUrl = tripId 
      ? `${window.location.origin}/tracker.html?trip_id=${tripId}`
      : `${window.location.origin}/tracker.html?trip_id=active`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Track My Location — SafeHer',
          text: 'I\'m sharing my live location with you for safety.',
          url: trackingUrl,
        });
      } catch (err) {
        copyToClipboard(trackingUrl);
      }
    } else {
      copyToClipboard(trackingUrl);
    }
  }

  // ---- Broadcast Current Location ----
  async function broadcastLocation(lng, lat, speed) {
    const sb = getSupabase();
    const user = await Auth.getUser();
    if (!sb || !user) return;

    try {
      const ch = sb.channel('tracking-' + user.id);
      await ch.send({
        type: 'broadcast',
        event: 'location',
        payload: { lng, lat, speed, timestamp: Date.now() },
      });
    } catch (err) {
      // Silent
    }
  }

  // ---- Update Marker on Tracking Map ----
  function updateTrackerPosition(lng, lat) {
    if (!trackingMap) return;

    if (!trackingMarker) {
      const el = document.createElement('div');
      el.className = 'tracked-user-marker';
      trackingMarker = new mapboxgl.Marker({ element: el })
        .setLngLat([lng, lat])
        .addTo(trackingMap);
    } else {
      trackingMarker.setLngLat([lng, lat]);
    }

    trackingMap.flyTo({ center: [lng, lat], zoom: 15 });
  }

  // ---- Update Tracker Info Panel ----
  function updateTrackerInfo(lat, lng, speed, timestamp) {
    const infoEl = document.getElementById('tracker-info');
    if (!infoEl) return;

    const time = new Date(timestamp).toLocaleTimeString();
    const speedKmh = ((speed || 0) * 3.6).toFixed(1);

    infoEl.innerHTML = `
      <div class="tracker-info-row">
        <span>📍 Location</span>
        <span>${lat.toFixed(5)}, ${lng.toFixed(5)}</span>
      </div>
      <div class="tracker-info-row">
        <span>🚀 Speed</span>
        <span>${speedKmh} km/h</span>
      </div>
      <div class="tracker-info-row">
        <span>🕐 Last Update</span>
        <span>${time}</span>
      </div>
    `;
  }

  // ---- Show SOS Alert on Tracker ----
  function showTrackerSOS(payload) {
    const banner = document.getElementById('tracker-sos-banner');
    if (banner) {
      banner.classList.add('active');
      banner.innerHTML = `
        <div class="sos-banner-content">
          <span class="sos-banner-icon">🚨</span>
          <div>
            <strong>SOS ALERT!</strong>
            <p>This person has triggered an emergency alert.</p>
            ${payload.location ? `<p>📍 ${payload.location.lat.toFixed(5)}, ${payload.location.lng.toFixed(5)}</p>` : ''}
          </div>
        </div>
      `;
    }

    // Vibrate
    if (navigator.vibrate) {
      navigator.vibrate([500, 200, 500, 200, 500]);
    }
  }

  // ---- Helpers ----
  function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Tracking link copied! 📋', 'success');
    }).catch(() => {
      showToast('Failed to copy link', 'error');
    });
  }

  // ---- Cleanup ----
  function destroy() {
    if (channel) {
      channel.unsubscribe();
      channel = null;
    }
    if (trackingMap) {
      trackingMap.remove();
      trackingMap = null;
      trackingMarker = null;
    }
    isTracking = false;
  }

  return {
    init, shareTrackingLink, broadcastLocation, destroy,
    isTracking: () => isTracking,
  };
})();
