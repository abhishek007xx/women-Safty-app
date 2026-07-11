// ============================================
// AUTH — Phone OTP Login & Profile Setup
// ============================================
//
// ──────────────── EXPECTED DOM ELEMENTS ────────────────
//
// AUTH SCREEN (#screen-auth):
//   #auth-phone-section        — container for phone input step
//   #auth-phone                — <input type="tel"> for phone number
//   #auth-country-code         — <select> for country code (optional, defaults +91)
//   #auth-send-otp-btn         — button to send OTP
//   #auth-otp-section          — container for OTP input step (starts hidden)
//   #auth-otp                  — <input> for 6-digit OTP
//   #auth-verify-btn           — button to verify OTP
//   #auth-resend-btn           — button to resend OTP (optional)
//   #auth-back-btn             — button to go back to phone step (optional)
//
// PROFILE SETUP SCREEN (#screen-profile-setup):
//   #profile-name              — <input> for display name
//   #ec-container              — wrapper div for emergency contact rows
//   #ec-1-name, #ec-1-phone, #ec-1-relation  — contact 1 inputs
//   #ec-2-name, #ec-2-phone, #ec-2-relation  — contact 2 inputs
//   #ec-3-name, #ec-3-phone, #ec-3-relation  — contact 3 inputs
//   #profile-save-btn          — button to save profile
//
// SIDE MENU (#side-menu):
//   #side-menu                 — overlay container
//   #side-menu-panel           — sliding panel
//   #side-menu-close-btn       — close button
//   #side-menu-user-name       — displays logged-in user name
//   #side-menu-user-phone      — displays logged-in user phone
//   #menu-btn                  — hamburger button on home screen header
//   #logout-btn                — logout button (also in settings)
//   #side-logout-btn           — logout button inside side menu
//
// GLOBAL (provided by app.js):
//   navigateTo(screen)         — show/hide screens
//   showToast(message, type)   — toast notifications
//   getSupabase()              — returns Supabase client instance
// ════════════════════════════════════════════════════════

const Auth = (() => {
  // ---- State ----
  let currentUser = null;
  let userProfile = null;   // { name, phone, emergency_contacts: [...] }
  let resendCooldown = null;

  // ---- Shorthand ----
  const el = (id) => document.getElementById(id);

  // ================================================================
  //  1. SEND OTP
  // ================================================================
  async function sendOTP() {
    const phoneRaw = el('auth-phone').value.trim();

    // Auto-prepend +91 if user typed bare digits
    let phone = phoneRaw;
    if (!phone.startsWith('+')) {
      const code = el('auth-country-code')?.value || '+91';
      phone = code + phone.replace(/[\s\-()]/g, '');
    }

    if (!phone || phone.length < 10) {
      showToast('Please enter a valid phone number', 'error');
      return;
    }

    const btn = el('auth-send-otp-btn');
    setButtonLoading(btn, true, 'Sending…');

    try {
      const sb = getSupabase();
      const { error } = await sb.auth.signInWithOtp({ phone });
      if (error) throw error;

      // Transition to OTP step
      el('auth-phone-section').classList.add('hidden');
      el('auth-otp-section').classList.remove('hidden');

      // Store phone for verify step
      el('auth-otp-section').dataset.phone = phone;

      // Start resend cooldown (60s)
      startResendCooldown();

      showToast('OTP sent! Check your phone 📱', 'success');
      console.log('[Auth] OTP sent to', phone);
    } catch (err) {
      console.error('[Auth] sendOTP error:', err);
      showToast(err.message || 'Failed to send OTP. Try again.', 'error');
    } finally {
      setButtonLoading(btn, false, 'Send OTP');
    }
  }

  // ================================================================
  //  2. VERIFY OTP
  // ================================================================
  async function verifyOTP() {
    const phone = el('auth-otp-section').dataset.phone ||
                  el('auth-phone').value.trim();
    const token = el('auth-otp').value.trim();

    if (!token || token.length < 4) {
      showToast('Please enter the OTP code', 'error');
      return;
    }

    const btn = el('auth-verify-btn');
    setButtonLoading(btn, true, 'Verifying…');

    try {
      const sb = getSupabase();
      const { data, error } = await sb.auth.verifyOtp({
        phone,
        token,
        type: 'sms',
      });
      if (error) throw error;

      currentUser = data.user;
      console.log('[Auth] Verified. User ID:', currentUser.id);

      // Check if this user already has emergency contacts (existing profile)
      const hasProfile = await loadProfile();

      if (hasProfile && userProfile.name) {
        showToast(`Welcome back, ${userProfile.name}! 👋`, 'success');
        navigateTo('home');
      } else {
        // First login — go to profile setup
        showToast('Welcome! Let\'s set up your profile 🎉', 'success');
        navigateTo('profile-setup');
      }
    } catch (err) {
      console.error('[Auth] verifyOTP error:', err);
      showToast(err.message || 'Invalid OTP. Please try again.', 'error');
    } finally {
      setButtonLoading(btn, false, 'Verify');
    }
  }

  // ================================================================
  //  3. RESEND OTP (with 60s cooldown)
  // ================================================================
  async function resendOTP() {
    const phone = el('auth-otp-section').dataset.phone;
    if (!phone) return;

    const btn = el('auth-resend-btn');
    if (btn?.disabled) return;

    try {
      const sb = getSupabase();
      const { error } = await sb.auth.signInWithOtp({ phone });
      if (error) throw error;

      startResendCooldown();
      showToast('New OTP sent!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to resend', 'error');
    }
  }

  function startResendCooldown() {
    const btn = el('auth-resend-btn');
    if (!btn) return;

    let seconds = 60;
    btn.disabled = true;
    btn.textContent = `Resend (${seconds}s)`;

    if (resendCooldown) clearInterval(resendCooldown);
    resendCooldown = setInterval(() => {
      seconds--;
      btn.textContent = `Resend (${seconds}s)`;
      if (seconds <= 0) {
        clearInterval(resendCooldown);
        resendCooldown = null;
        btn.disabled = false;
        btn.textContent = 'Resend OTP';
      }
    }, 1000);
  }

  // ================================================================
  //  4. GO BACK TO PHONE STEP
  // ================================================================
  function backToPhoneStep() {
    el('auth-otp-section').classList.add('hidden');
    el('auth-phone-section').classList.remove('hidden');
    el('auth-otp').value = '';
    if (resendCooldown) {
      clearInterval(resendCooldown);
      resendCooldown = null;
    }
  }

  // ================================================================
  //  5. SAVE PROFILE  (name + up to 3 emergency contacts)
  // ================================================================
  async function saveProfile() {
    const name = el('profile-name')?.value.trim();

    if (!name) {
      showToast('Please enter your name', 'error');
      return;
    }

    // Collect up to 3 emergency contacts
    const contacts = [];
    for (let i = 1; i <= 3; i++) {
      const cName  = el(`ec-${i}-name`)?.value.trim();
      const cPhone = el(`ec-${i}-phone`)?.value.trim();
      const cRel   = el(`ec-${i}-relation`)?.value.trim();

      if (cName && cPhone) {
        // Auto-prepend +91 if bare number
        let formattedPhone = cPhone;
        if (!formattedPhone.startsWith('+')) {
          formattedPhone = '+91' + formattedPhone.replace(/[\s\-()]/g, '');
        }
        contacts.push({
          name: cName,
          phone: formattedPhone,
          relation: cRel || 'Other',
        });
      }
    }

    if (contacts.length === 0) {
      showToast('Add at least one emergency contact', 'error');
      return;
    }

    const btn = el('profile-save-btn');
    setButtonLoading(btn, true, 'Saving…');

    try {
      const sb = getSupabase();
      const user = await getUser();

      // ---- Upsert into profiles table (for display name) ----
      // We store the name in a lightweight profiles table
      const { error: profileErr } = await sb.from('profiles').upsert({
        id: user.id,
        name: name,
        phone: user.phone,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

      // profiles table might not exist yet — that's okay, contacts are the
      // primary store. Log the error but don't block.
      if (profileErr) {
        console.warn('[Auth] profiles upsert skipped:', profileErr.message);
      }

      // ---- Delete old contacts then insert new ones ----
      await sb.from('emergency_contacts')
        .delete()
        .eq('user_id', user.id);

      const rows = contacts.map((c) => ({
        user_id: user.id,
        name: c.name,
        phone: c.phone,
        relation: c.relation,
      }));

      const { error: contactErr } = await sb
        .from('emergency_contacts')
        .insert(rows);

      if (contactErr) throw contactErr;

      // Update local cache
      userProfile = { name, emergency_contacts: contacts };

      showToast('Profile saved! Stay safe 💪', 'success');
      navigateTo('home');
    } catch (err) {
      console.error('[Auth] saveProfile error:', err);
      showToast(err.message || 'Failed to save profile', 'error');
    } finally {
      setButtonLoading(btn, false, 'Save & Continue');
    }
  }

  // ================================================================
  //  6. LOAD PROFILE  (fetch name + contacts from Supabase)
  // ================================================================
  async function loadProfile() {
    try {
      const sb = getSupabase();
      const user = await getUser();
      if (!user) return false;

      // Fetch emergency contacts
      const { data: contacts, error: cErr } = await sb
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', user.id)
        .order('id', { ascending: true })
        .limit(3);

      if (cErr) {
        console.warn('[Auth] loadProfile contacts error:', cErr.message);
      }

      // Fetch profile name (may be in profiles table or fallback to phone)
      let profileName = '';
      const { data: profile, error: pErr } = await sb
        .from('profiles')
        .select('name')
        .eq('id', user.id)
        .single();

      if (!pErr && profile) {
        profileName = profile.name || '';
      }

      userProfile = {
        name: profileName,
        emergency_contacts: contacts || [],
      };

      // Populate form fields if on profile-setup screen
      populateProfileForm();

      // Update side menu
      updateSideMenu();

      return !!(profileName && contacts && contacts.length > 0);
    } catch (err) {
      console.error('[Auth] loadProfile error:', err);
      return false;
    }
  }

  // ---- Populate profile form from cached data ----
  function populateProfileForm() {
    if (!userProfile) return;

    const nameInput = el('profile-name');
    if (nameInput && userProfile.name) {
      nameInput.value = userProfile.name;
    }

    const contacts = userProfile.emergency_contacts || [];
    for (let i = 0; i < 3; i++) {
      const c = contacts[i];
      const nameEl  = el(`ec-${i + 1}-name`);
      const phoneEl = el(`ec-${i + 1}-phone`);
      const relEl   = el(`ec-${i + 1}-relation`);

      if (nameEl)  nameEl.value  = c?.name || '';
      if (phoneEl) phoneEl.value = c?.phone || '';
      if (relEl)   relEl.value   = c?.relation || '';
    }
  }

  // ---- Update side menu with user info ----
  function updateSideMenu() {
    const nameEl  = el('side-menu-user-name');
    const phoneEl = el('side-menu-user-phone');

    if (nameEl)  nameEl.textContent = userProfile?.name || 'User';
    if (phoneEl) phoneEl.textContent = currentUser?.phone || '';
  }

  // ================================================================
  //  7. GET USER (cached)
  // ================================================================
  async function getUser() {
    if (currentUser) return currentUser;
    try {
      const sb = getSupabase();
      const { data } = await sb.auth.getUser();
      currentUser = data?.user || null;
    } catch (err) {
      console.error('[Auth] getUser error:', err);
      currentUser = null;
    }
    return currentUser;
  }

  // ================================================================
  //  8. GET PROFILE (cached, loaded lazily)
  // ================================================================
  function getProfile() {
    return userProfile;
  }

  // ================================================================
  //  9. LOGOUT
  // ================================================================
  async function logout() {
    try {
      const sb = getSupabase();
      await sb.auth.signOut();
      currentUser = null;
      userProfile = null;

      // Reset auth form
      if (el('auth-phone'))        el('auth-phone').value = '';
      if (el('auth-otp'))          el('auth-otp').value = '';
      if (el('auth-phone-section')) el('auth-phone-section').classList.remove('hidden');
      if (el('auth-otp-section'))   el('auth-otp-section').classList.add('hidden');

      // Close side menu if open
      closeSideMenu();

      showToast('Logged out successfully', 'info');
      navigateTo('auth');

      console.log('[Auth] Logged out');
    } catch (err) {
      console.error('[Auth] logout error:', err);
      showToast('Logout failed. Try again.', 'error');
    }
  }

  // ================================================================
  //  10. CHECK SESSION (on app load)
  // ================================================================
  async function checkSession() {
    try {
      const sb = getSupabase();
      const { data, error } = await sb.auth.getSession();

      if (error) {
        console.warn('[Auth] getSession error:', error.message);
        return false;
      }

      if (data?.session) {
        currentUser = data.session.user;
        console.log('[Auth] Active session found. User:', currentUser.id);

        // Load profile in background
        await loadProfile();

        return true;
      }
    } catch (err) {
      console.error('[Auth] checkSession error:', err);
    }
    return false;
  }

  // ================================================================
  //  SIDE MENU — Open / Close
  // ================================================================
  function openSideMenu() {
    const menu = el('side-menu');
    if (menu) {
      menu.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeSideMenu() {
    const menu = el('side-menu');
    if (menu) {
      menu.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  function toggleSideMenu() {
    const menu = el('side-menu');
    if (menu?.classList.contains('open')) {
      closeSideMenu();
    } else {
      openSideMenu();
    }
  }

  // ================================================================
  //  HELPERS
  // ================================================================
  function setButtonLoading(btn, loading, text) {
    if (!btn) return;
    btn.disabled = loading;
    if (loading) {
      btn.innerHTML = `<span class="spinner-sm"></span> ${text}`;
    } else {
      btn.textContent = text;
    }
  }

  // ================================================================
  //  PUBLIC API
  // ================================================================
  return {
    sendOTP,
    verifyOTP,
    resendOTP,
    backToPhoneStep,
    saveProfile,
    loadProfile,
    getUser,
    getProfile,
    logout,
    checkSession,
    openSideMenu,
    closeSideMenu,
    toggleSideMenu,
    populateProfileForm,
  };
})();
