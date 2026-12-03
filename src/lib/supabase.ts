import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

/**
 * The one Supabase client for the app (project "Nimbi").
 * The URL and publishable key come from `.env` (see `.env.example`). The
 * publishable key is safe to ship in the app: Row Level Security on each
 * table decides what it can read and write.
 */
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Supabase is not configured. Copy .env.example to .env, fill in the values, and restart the dev server.',
  );
}

// The web build is pre-rendered on a server (web.output "static"), where there is
// no window and no storage. Keep sessions only where there is somewhere to keep them.
const canStoreSession = Platform.OS !== 'web' || typeof window !== 'undefined';

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: canStoreSession ? AsyncStorage : undefined,
    autoRefreshToken: canStoreSession,
    persistSession: canStoreSession,
    detectSessionInUrl: false,
  },
});

// On iPhone and Android, refresh the sign-in only while the app is open.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
