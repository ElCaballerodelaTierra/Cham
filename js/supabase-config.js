// =========================================================================
// CONFIGURACIÓN DE SUPABASE — PROYECTO: Cham
// =========================================================================

const SUPABASE_CONFIG = {
  url: 'https://jhwnegyxccdeqvuwmsui.supabase.co',
  publishableKey: 'sb_publishable_oZTBMhAE3kkmI_cx28hkiw_gGbVLexC'
};

let _supabaseClient = null;

function isSupabaseConfigured() {
  const key = SUPABASE_CONFIG.publishableKey || SUPABASE_CONFIG.anonKey;
  return (
    typeof window.supabase !== 'undefined' &&
    Boolean(SUPABASE_CONFIG.url) &&
    Boolean(key) &&
    !SUPABASE_CONFIG.url.includes('TU_SUPABASE_URL') &&
    !key.includes('TU_SUPABASE_ANON_KEY')
  );
}

function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  if (!_supabaseClient) {
    _supabaseClient = window.supabase.createClient(
      SUPABASE_CONFIG.url,
      SUPABASE_CONFIG.publishableKey || SUPABASE_CONFIG.anonKey
    );
  }
  return _supabaseClient;
}
