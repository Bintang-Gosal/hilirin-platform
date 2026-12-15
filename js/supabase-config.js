// Ganti dengan URL dan Anon Key dari Project Settings -> API di Supabase Anda
const SUPABASE_URL = 'https://yfhjtfsbjxoyxbbgeebx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_M5V22PqNg93vlyYAolKVXw_pumU60yg';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Fungsi proteksi halaman: tendang ke index.html jika belum login
async function requireAuth() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    window.location.href = 'index.html';
    return null;
  }
  return session;
}

// Fungsi logout
async function logoutUser() {
  await supabaseClient.auth.signOut();
  window.location.href = 'index.html';
}