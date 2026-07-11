// ============================================
// SOS — Panic Button, Emergency Protocol, Safety Check
// ============================================

const SOS = (() => {
  let isSOSActive = false;
  let audioCtx = null;
  let oscillator = null;
  let gainNode = null;
  let sirenInterval = null;
  let activeAlertId = null;

  // ---- Bind UI Events ----
  function init() {
    // Cancel button click with PIN validation
    document.getElementById('sos-cancel-btn')?.addEventListener('click', handleCancelClick);

    // Copy live tracking link
    document.getElementById('sos-copy-link-btn')?.addEventListener('click', () => {
      const linkInput = document.getElementById('sos-share-link');
      if (linkInput) {
        linkInput.select();
        document.execCommand('copy');
        if (window.showToast) showToast('Tracking link copied to clipboard! 📋', 'success');
        else alert('Link copied!');
      }
    });
  }

  // ---- Trigger Manual SOS ----
  async function triggerManualSOS() {
    await trigger('manual_sos');
  }

  // ---- Trigger Auto SOS ----
  async function triggerAutoSOS() {
    await trigger('auto_sos');
  }

  // ---- Core SOS Trigger ----
  async function trigger(sosType = 'manual_sos') {
    if (isSOSActive) return;
    isSOSActive = true;

    console.warn(`[SOS] 🚨 EMERGENCY TRIGGERED: ${sosType}`);

    // Vibrate device
    if (navigator.vibrate) {
      navigator.vibrate([500, 200, 500, 200, 500]);
    }

    // Get current GPS position
    let location = { lat: 28.6, lng: 77.2 }; // Delhi default fallback
    try {
      if (window.Trip && Trip.getCurrentPosition) {
        const pos = await Trip.getCurrentPosition();
        if (pos) {
          location = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
        }
      }
    } catch (e) {
      console.error('[SOS] Location unavailable');
    }

    const tripId = (window.Trip && Trip.isActive()) ? Trip.getTripId() : null;

    // Start siren
    startSiren();

    // Show SOS overlay screen
    showSOSOverlay(location, tripId);

    // Insert into Supabase anomalies table + update trips status
    try {
      const sb = getSupabase();
      const user = await Auth.getUser();
      
      if (sb) {
        // Update trips table status to 'emergency' if trip is active
        if (tripId) {
          await sb.from('trips')
            .update({ status: 'emergency' })
            .eq('id', tripId);
        }

        // Insert into anomalies table
        if (tripId) {
          const { data, error } = await sb.from('anomalies').insert({
            trip_id: tripId,
            type: sosType === 'auto_sos' ? 'unexpected_stop' : 'offline', // Using valid enum types from DB schema constraint
            lat: location.lat,
            lng: location.lng,
            resolved: false
          }).select('id').single();

          if (!error && data) {
            activeAlertId = data.id;
          }
        }

        // Broadcast SOS Realtime Notification
        if (user) {
          const channel = sb.channel(`emergency:${user.id}`);
          await channel.subscribe(async (status) => {
            if (status === 'SUBSCRIBED') {
              await channel.send({
                type: 'broadcast',
                event: 'sos_alert',
                payload: {
                  user_id: user.id,
                  type: sosType,
                  location: location,
                  trip_id: tripId,
                  timestamp: new Date().toISOString()
                }
              });
            }
          });
        }
      }
    } catch (err) {
      console.error('[SOS] Failed to complete database inserts:', err);
    }

    if (window.showToast) showToast('🚨 SOS Alert Triggered!', 'error');
  }

  // ---- Cancel SOS ----
  async function cancel() {
    isSOSActive = false;
    stopSiren();
    hideSOSOverlay();

    // Reset PIN input
    const pinInput = document.getElementById('sos-cancel-pin');
    if (pinInput) {
      pinInput.value = '';
      pinInput.style.display = 'none';
    }

    // Update status to resolved / cancelled
    try {
      const sb = getSupabase();
      const tripId = (window.Trip && Trip.isActive()) ? Trip.getTripId() : null;
      
      if (sb) {
        if (tripId) {
          // Resolve trip status
          await sb.from('trips')
            .update({ status: 'completed' })
            .eq('id', tripId);
        }

        if (activeAlertId) {
          // Resolve anomaly
          await sb.from('anomalies')
            .update({ resolved: true })
            .eq('id', activeAlertId);
        }
      }
    } catch (err) {
      console.error('[SOS] Failed to cancel database status:', err);
    }

    activeAlertId = null;
    
    // Stop trip if active
    if (window.Trip && Trip.isActive()) {
      Trip.endTrip();
    }

    if (window.showToast) showToast('SOS cancelled. Stay safe!', 'info');
  }

  // ---- PIN Cancel Handler ----
  function handleCancelClick() {
    const pinInput = document.getElementById('sos-cancel-pin');
    if (!pinInput) {
      // Direct confirmation if no PIN element
      if (confirm('Are you sure you want to cancel the emergency SOS?')) {
        cancel();
      }
      return;
    }

    if (pinInput.style.display === 'none') {
      pinInput.style.display = 'block';
      pinInput.focus();
      if (window.showToast) showToast('Enter PIN (default 1234) and click cancel again to confirm.', 'info');
    } else {
      const enteredPin = pinInput.value.trim();
      if (enteredPin === '1234') {
        cancel();
      } else {
        if (window.showToast) showToast('Invalid PIN. Cancellation denied.', 'error');
        pinInput.value = '';
      }
    }
  }

  // ---- Siren Generation (Web Audio) ----
  function startSiren() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (oscillator) return; // already playing

      oscillator = audioCtx.createOscillator();
      gainNode = audioCtx.createGain();

      oscillator.type = 'square';
      oscillator.frequency.value = 800;

      // Looping alternate siren effect (800Hz / 1000Hz)
      let toggle = true;
      sirenInterval = setInterval(() => {
        if (oscillator && audioCtx) {
          oscillator.frequency.setValueAtTime(toggle ? 800 : 1000, audioCtx.currentTime);
          toggle = !toggle;
        }
      }, 400);

      gainNode.gain.setValueAtTime(0.8, audioCtx.currentTime);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();
    } catch (e) {
      console.error('[SOS] Web Audio siren failed:', e);
    }
  }

  function stopSiren() {
    if (sirenInterval) {
      clearInterval(sirenInterval);
      sirenInterval = null;
    }
    if (oscillator) {
      try {
        oscillator.stop();
        oscillator.disconnect();
      } catch (e) {}
      oscillator = null;
    }
  }

  // ---- Overlay Controls ----
  async function showSOSOverlay(location, tripId) {
    const overlay = document.getElementById('sos-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
      
      const locText = document.getElementById('sos-location-text');
      if (locText && location) {
        locText.textContent = `📍 ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`;
      }

      // Live Tracking Link
      const trackingInput = document.getElementById('sos-share-link');
      if (trackingInput) {
        const displayTripId = tripId || 'active';
        trackingInput.value = `${window.location.origin}/tracker.html?trip_id=${displayTripId}`;
      }
    }
  }

  function hideSOSOverlay() {
    const overlay = document.getElementById('sos-overlay');
    if (overlay) {
      overlay.style.display = 'none';
    }
  }

  return {
    init,
    triggerManualSOS,
    triggerAutoSOS,
    trigger, // Keep backwards compatibility
    cancel,
    isActive: () => isSOSActive,
  };
})();
