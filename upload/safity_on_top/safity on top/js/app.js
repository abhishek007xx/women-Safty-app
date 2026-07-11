// ============================================
// APP — Main Router & Initialization
// ============================================

const App = (() => {
  const screenIdMap = {
    'splash': 'screen-splash',
    'auth': 'login-screen',
    'login-screen': 'login-screen',
    'profile-setup': 'profile-screen',
    'profile-screen': 'profile-screen',
    'home': 'home-screen',
    'home-screen': 'home-screen',
    'trip-setup': 'plan-trip-screen',
    'plan-trip-screen': 'plan-trip-screen',
    'active-trip-screen': 'active-trip-screen',
    'sos-screen': 'sos-screen',
    'places': 'nearby-screen',
    'nearby-screen': 'nearby-screen',
    'tracker': 'screen-tracker',
    'settings': 'screen-settings'
  };

  let currentScreen = 'splash';
  let mapInitialized = false;

  // ---- Toast System ----
  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    else if (type === 'error') icon = '🚨';
    else if (type === 'warning') icon = '⚠️';

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    // Animate in
    setTimeout(() => toast.classList.add('active'), 10);

    // Remove after 4 seconds
    setTimeout(() => {
      toast.classList.remove('active');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // Make it global
  window.showToast = showToast;

  // ---- Initialize App ----
  async function init() {
    console.log('[App] Initializing SafeHer…');

    // Global Error Handler
    window.addEventListener('error', (event) => {
      showToast(`Error: ${event.message}`, 'error');
    });
    window.addEventListener('unhandledrejection', (event) => {
      showToast(`Error: ${event.reason?.message || event.reason}`, 'error');
    });

    try {
      // Offline Detection
      updateOnlineStatus();
      window.addEventListener('online', updateOnlineStatus);
      window.addEventListener('offline', updateOnlineStatus);

      // Initialize Supabase client
      initSupabase();

      // Check for tracking mode (shared link)
      const params = new URLSearchParams(window.location.search);
      const trackUserId = params.get('track');
      if (trackUserId) {
        showScreen('tracker');
        Tracker.init(trackUserId);
        return;
      }

      // Show splash
      showScreen('splash');

      // Battery status in footer
      initBatteryStatus();

      // Animate splash then check auth session
      setTimeout(async () => {
        try {
          const hasSession = await Auth.checkSession();
          if (hasSession) {
            showScreen('home');
            initHome();
          } else {
            showScreen('auth');
          }
        } catch (sessionErr) {
          console.error('[App] Session check crashed:', sessionErr);
          showScreen('auth');
        }
      }, 2200);

      // Bind global events
      bindEvents();
      
      // Init Modules UI
      if (window.Trip) Trip.init();
      if (window.SOS) SOS.init();
      if (window.Places) Places.init();
      
    } catch (err) {
      console.error('[App] Initialization crashed:', err);
      showToast('App failed to initialize. Please check console logs.', 'error');
    }
  }

  // ---- Router Function ----
  function showScreen(screenName) {
    const targetId = screenIdMap[screenName] || screenName;
    
    // Hide all screen divs
    const screens = Object.values(screenIdMap);
    screens.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.display = 'none';
      }
    });

    // Show requested screen
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      if (targetId === 'active-trip-screen' || targetId === 'sos-screen') {
        targetEl.style.display = 'flex';
      } else {
        targetEl.style.display = 'block';
      }
    }

    currentScreen = screenName;

    // Special map handling
    if ((screenName === 'active-trip-screen' || targetId === 'active-trip-screen') && !mapInitialized) {
      setTimeout(() => {
        MapModule.init('map-container');
        mapInitialized = true;
        MapModule.resize();
      }, 100);
    }

    if (screenName === 'active-trip-screen' || targetId === 'active-trip-screen') {
      MapModule.resize();
    }

    if (screenName === 'places' || screenName === 'nearby-screen') {
      if (window.Places) Places.loadPlaces();
    }

    updateNav(screenName);
    console.log('[App] Screen:', screenName);
  }

  // Backwards compatibility alias
  function navigateTo(screenId) {
    showScreen(screenId);
  }

  // ---- Init Home Dashboard ----
  async function initHome() {
    const profile = Auth.getProfile();
    const greetEl = document.getElementById('user-greeting');
    if (greetEl) {
      const hour = new Date().getHours();
      let greeting = 'Good evening';
      if (hour < 12) greeting = 'Good morning';
      else if (hour < 17) greeting = 'Good afternoon';
      const name = profile?.name || 'there';
      greetEl.textContent = `${greeting}, ${name} 👋`;
    }

    // Fetch and render recent trips
    try {
      const sb = getSupabase();
      const user = await Auth.getUser();
      if (sb && user) {
        const { data: trips, error } = await sb.from('trips')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3);

        if (error) throw error;

        const tripsList = document.getElementById('recent-trips-list');
        if (tripsList) {
          if (trips && trips.length > 0) {
            tripsList.innerHTML = trips.map(t => {
              const date = new Date(t.created_at).toLocaleDateString();
              const statusColor = t.status === 'completed' ? 'text-success' : t.status === 'active' ? 'text-warning' : 'text-danger';
              return `
                <div class="trip-card">
                  <div class="trip-card-header">
                    <span class="trip-date">📅 ${date}</span>
                    <span class="trip-status ${statusColor}">${t.status}</span>
                  </div>
                  <div class="trip-card-body">
                    <span class="trip-mode">🚗 Mode: ${t.mode}</span>
                  </div>
                </div>
              `;
            }).join('');
          } else {
            tripsList.innerHTML = `
              <div class="empty-state">
                <span class="empty-icon">🚗</span>
                <p>No recent trips found</p>
              </div>
            `;
          }
        }
      }
    } catch (err) {
      console.error('[App] Failed to load recent trips:', err);
    }
  }

  // ---- Update Bottom Nav ----
  function updateNav(screenId) {
    document.querySelectorAll('.nav-item').forEach((item) => {
      const matches = item.dataset.screen === screenId || 
                      screenIdMap[item.dataset.screen] === screenId ||
                      screenIdMap[screenId] === screenIdMap[item.dataset.screen];
      item.classList.toggle('active', matches);
    });
  }

  // ---- Offline Banner Update ----
  function updateOnlineStatus() {
    let banner = document.getElementById('offline-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'offline-banner';
      banner.style.position = 'fixed';
      banner.style.top = '0';
      banner.style.left = '0';
      banner.style.right = '0';
      banner.style.background = '#E94560';
      banner.style.color = 'white';
      banner.style.textAlign = 'center';
      banner.style.padding = '8px';
      banner.style.fontSize = '0.9rem';
      banner.style.fontWeight = 'bold';
      banner.style.zIndex = '99999';
      banner.textContent = 'Offline - Limited features';
      document.body.appendChild(banner);
    }
    banner.style.display = navigator.onLine ? 'none' : 'block';
  }

  // ---- Battery Display ----
  function initBatteryStatus() {
    if (navigator.getBattery) {
      navigator.getBattery().then((battery) => {
        updateBatteryUI(battery);
        battery.addEventListener('levelchange', () => updateBatteryUI(battery));
        battery.addEventListener('chargingchange', () => updateBatteryUI(battery));
      });
    }
  }

  function updateBatteryUI(battery) {
    const level = Math.round(battery.level * 100);
    const charging = battery.charging ? ' ⚡' : '';
    const footerBat = document.getElementById('footer-battery-status');
    if (footerBat) {
      footerBat.textContent = `🔋 ${level}%${charging}`;
    }
  }

  // ---- Bind Events ----
  function bindEvents() {
    // Auth — OTP flow
    document.getElementById('auth-send-otp-btn')?.addEventListener('click', Auth.sendOTP);
    document.getElementById('auth-verify-btn')?.addEventListener('click', Auth.verifyOTP);
    document.getElementById('auth-resend-btn')?.addEventListener('click', Auth.resendOTP);
    document.getElementById('auth-back-btn')?.addEventListener('click', Auth.backToPhoneStep);
    document.getElementById('profile-save-btn')?.addEventListener('click', Auth.saveProfile);

    // Navigation
    document.querySelectorAll('.nav-item').forEach((item) => {
      item.addEventListener('click', () => {
        const screen = item.dataset.screen;
        if (screen) showScreen(screen);
      });
    });

    // SOS Panic Button & Confirmation Modal
    document.getElementById('sos-fab')?.addEventListener('click', () => {
      document.getElementById('sos-confirm-modal')?.classList.add('active');
    });

    document.getElementById('sos-confirm-cancel-btn')?.addEventListener('click', () => {
      document.getElementById('sos-confirm-modal')?.classList.remove('active');
    });

    // Safety Check OK button
    document.getElementById('safety-check-ok-btn')?.addEventListener('click', () => {
      if (window.Trip) Trip.resolveSafetyCheck();
    });

    // Dashboard shortcuts
    document.getElementById('home-start-trip-btn')?.addEventListener('click', () => {
      showScreen('trip-setup');
    });

    document.getElementById('home-share-live-btn')?.addEventListener('click', () => {
      Tracker.shareTrackingLink();
    });

    document.getElementById('map-view-toggle-btn')?.addEventListener('click', () => {
      showScreen('active-trip-screen');
    });

    document.getElementById('map-back-btn')?.addEventListener('click', () => {
      showScreen('home-screen');
    });

    document.getElementById('trip-cancel-btn')?.addEventListener('click', () => {
      showScreen('home');
    });
  }

  // Run initial loading
  window.addEventListener('load', init);

  return {
    showScreen,
    navigateTo,
    initHome
  };
})();
