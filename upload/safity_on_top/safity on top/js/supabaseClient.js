// ============================================
// SUPABASE CLIENT — Initialize Supabase
// ============================================

let dbInstance = null;

function initSupabase() {
  if (!window.supabase) {
    console.warn('[Supabase] SDK not loaded. Check CDN link.');
    return null;
  }
  dbInstance = window.supabase.createClient(
    CONFIG.SUPABASE_URL,
    CONFIG.SUPABASE_ANON_KEY
  );
  console.log('[Supabase] Client initialized.');
  return dbInstance;
}

function getSupabase() {
  if (!dbInstance) {
    return initSupabase();
  }
  return dbInstance;
}
