// ============================================================================
// Pure Supabase REST API Client (Zero SDK — native fetch only)
// Endpoints:
//   - Auth (GoTrue):   /auth/v1/token, /auth/v1/signup, /auth/v1/user, /auth/v1/logout
//   - Tables (PostgREST): /rest/v1/<table>
//   - RPC (PostgREST):    /rest/v1/rpc/<function>
// Supports both legacy anon JWT (eyJ...) and new publishable keys (sb_publishable_...)
// ============================================================================

function cleanEnvValue(raw) {
  return String(raw || '')
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .trim();
}

const rawSupabaseUrl = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL).replace(/\/+$/, '');
const SUPABASE_URL =
  rawSupabaseUrl && !/^https?:\/\//i.test(rawSupabaseUrl) ? `https://${rawSupabaseUrl}` : rawSupabaseUrl;
const SUPABASE_ANON_KEY = cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);
const SESSION_STORAGE_KEY = 'glassboard_sb_session_v1';

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function readStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function writeStoredSession(session) {
  try {
    if (!session) localStorage.removeItem(SESSION_STORAGE_KEY);
    else localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {}
}

function normalizeSession(payload) {
  if (!payload?.access_token) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  const expiresAt = Number(payload.expires_at) || nowSec + Number(payload.expires_in || 3600);
  return {
    access_token: payload.access_token,
    refresh_token: payload.refresh_token || '',
    expires_at: expiresAt,
    user: payload.user || null
  };
}

function extractErrorMessage(res, data) {
  if (data && typeof data === 'object') {
    return (
      data.msg ||
      data.error_description ||
      data.message ||
      data.details ||
      data.error ||
      `HTTP ${res.status}`
    );
  }
  return typeof data === 'string' && data.trim() ? data.trim() : `HTTP ${res.status}`;
}

async function parseResponseBody(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function buildHeaders(token = '', extra = {}) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    ...extra
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

let refreshInFlight = null;

async function refreshSessionToken(force = false) {
  const current = readStoredSession();
  if (!current?.access_token) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  if (!force && current.expires_at && current.expires_at - 60 > nowSec) {
    return current;
  }
  if (!current.refresh_token) {
    writeStoredSession(null);
    return null;
  }

  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: buildHeaders('', { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ refresh_token: current.refresh_token })
      });
      const data = await parseResponseBody(res);
      if (!res.ok) {
        if (res.status === 400 || res.status === 401) writeStoredSession(null);
        return null;
      }
      const next = normalizeSession(data);
      if (next) writeStoredSession(next);
      return next;
    } catch {
      return current;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

async function authedFetch(path, options = {}, retryOn401 = true) {
  if (!isSupabaseConfigured()) throw new Error('Supabase REST API ยังไม่ได้ตั้งค่าใน .env');

  const session = await refreshSessionToken(false);
  const token = session?.access_token || '';

  const res = await fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: buildHeaders(token, options.headers || {})
  });

  if (res.status === 401 && retryOn401 && session?.refresh_token) {
    const refreshed = await refreshSessionToken(true);
    if (refreshed?.access_token) {
      return authedFetch(path, options, false);
    }
  }

  const data = await parseResponseBody(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(res, data));
  }
  return data;
}

export const supabaseRest = {
  get configured() {
    return isSupabaseConfigured();
  },

  auth: {
    async signInWithPassword(email, password) {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: buildHeaders('', { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email, password })
      });
      const data = await parseResponseBody(res);
      if (!res.ok) throw new Error(extractErrorMessage(res, data));
      const session = normalizeSession(data);
      writeStoredSession(session);
      return { user: session?.user || data.user, session };
    },

    async signUp({ email, password, data: metadata = {} }) {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: 'POST',
        headers: buildHeaders('', { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email, password, data: metadata })
      });
      const data = await parseResponseBody(res);
      if (!res.ok) throw new Error(extractErrorMessage(res, data));
      const session = normalizeSession(data);
      if (session) writeStoredSession(session);
      return { user: session?.user || data.user || data, session };
    },

    async getSession() {
      const session = await refreshSessionToken(false);
      if (!session?.access_token) return null;

      // Verify & refresh user metadata via GET /auth/v1/user
      try {
        const user = await authedFetch('/auth/v1/user', { method: 'GET' });
        if (user?.id) {
          const updated = { ...session, user };
          writeStoredSession(updated);
          return updated;
        }
      } catch {
        writeStoredSession(null);
        return null;
      }
      return session;
    },

    async updateUser(metadata) {
      const user = await authedFetch('/auth/v1/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: metadata })
      });
      const current = readStoredSession();
      if (current && user?.id) {
        writeStoredSession({ ...current, user });
      }
      return user;
    },

    async signOut() {
      const current = readStoredSession();
      writeStoredSession(null);
      if (!current?.access_token) return;
      try {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
          method: 'POST',
          headers: buildHeaders(current.access_token)
        });
      } catch {}
    }
  },

  rest: {
    async select(table, params = {}) {
      const data = await authedFetch(`/rest/v1/${table}${buildQuery(params)}`, {
        method: 'GET',
        headers: { Accept: 'application/json' }
      });
      return Array.isArray(data) ? data : [];
    },

    async selectSingle(table, params = {}) {
      const rows = await this.select(table, { ...params, limit: 1 });
      return rows[0] || null;
    },

    async upsert(table, payload, onConflict = '') {
      const query = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
      return authedFetch(`/rest/v1/${table}${query}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=representation'
        },
        body: JSON.stringify(payload)
      });
    },

    async delete(table, params = {}) {
      return authedFetch(`/rest/v1/${table}${buildQuery(params)}`, {
        method: 'DELETE',
        headers: { Prefer: 'return=minimal' }
      });
    },

    async rpc(fnName, params = {}) {
      return authedFetch(`/rest/v1/rpc/${fnName}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
    }
  }
};
