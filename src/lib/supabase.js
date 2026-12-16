import { createClient } from '@supabase/supabase-js';

const CLOUD_OVERRIDE_KEY = 'rrc_studio_cloud_cfg_v1';

export function getEnvSupabaseConfig() {
  return {
    url: String(import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, ''),
    anonKey: String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()
  };
}

export function loadCloudOverride() {
  try {
    const raw = localStorage.getItem(CLOUD_OVERRIDE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { url: '', anonKey: '' };
}

export function saveCloudOverride(url, anonKey) {
  const clean = {
    url: String(url || '').trim().replace(/\/+$/, ''),
    anonKey: String(anonKey || '').trim()
  };
  localStorage.setItem(CLOUD_OVERRIDE_KEY, JSON.stringify(clean));
  return clean;
}

export function clearCloudOverride() {
  localStorage.removeItem(CLOUD_OVERRIDE_KEY);
}

export function getEffectiveSupabaseConfig() {
  const env = getEnvSupabaseConfig();
  const ov = loadCloudOverride();
  return {
    url: ov.url || env.url,
    anonKey: ov.anonKey || env.anonKey,
    fromEnv: Boolean(!ov.url && env.url && env.anonKey)
  };
}

export function createSupabaseInstance() {
  const cfg = getEffectiveSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) return null;
  return createClient(cfg.url, cfg.anonKey, {
    realtime: { params: { eventsPerSecond: 10 } }
  });
}
