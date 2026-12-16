// ============================================================================
// Pure Supabase REST API Client (Zero SDK — native fetch only)
// Endpoints:
//   - Auth (GoTrue):      /auth/v1/{token,signup,resend,recover,user,logout}
//   - Tables (PostgREST): /rest/v1/<table>
//   - RPC (PostgREST):    /rest/v1/rpc/<function>
// Supports both legacy anon JWT (eyJ...) and publishable keys (sb_publishable_...)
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

export function getAppRedirectUrl() {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}`;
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

function translateAuthError(rawMsg, errorCode = '') {
  const msg = String(rawMsg || '');
  const lower = msg.toLowerCase();
  const code = String(errorCode || '').toLowerCase();

  if (code === 'email_not_confirmed' || lower.includes('email not confirmed')) {
    return {
      code: 'email_not_confirmed',
      message: 'อีเมลนี้ยังไม่ได้ยืนยัน กรุณาเช็กกล่องจดหมาย (หรือโฟลเดอร์ Spam) แล้วกดลิงก์ยืนยัน'
    };
  }
  if (code === 'invalid_credentials' || lower.includes('invalid login credentials')) {
    return { code: 'invalid_credentials', message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' };
  }
  if (code === 'user_already_exists' || lower.includes('already registered') || lower.includes('already exists')) {
    return { code: 'user_already_exists', message: 'อีเมลนี้ถูกสมัครใช้งานไว้แล้ว กรุณาเข้าสู่ระบบ' };
  }
  if (code === 'over_email_send_rate_limit' || lower.includes('rate limit') || lower.includes('security purposes')) {
    return { code: 'rate_limit', message: 'ส่งคำขอบ่อยเกินไป กรุณารอสักครู่ (ประมาณ 1 นาที) แล้วลองใหม่' };
  }
  if (code === 'weak_password' || lower.includes('at least 6 characters')) {
    return { code: 'weak_password', message: 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร' };
  }
  if (code === 'same_password' || lower.includes('different from the old password')) {
    return { code: 'same_password', message: 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม' };
  }
  if (code === 'otp_expired' || lower.includes('expired') || lower.includes('invalid link')) {
    return { code: 'otp_expired', message: 'ลิงก์ยืนยันหรือรีเซ็ตรหัสผ่านหมดอายุแล้ว กรุณาขอส่งลิงก์ใหม่' };
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return { code: 'invalid_email', message: 'รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง' };
  }
  if (lower.includes('signup is disabled')) {
    return { code: 'signup_disabled', message: 'ระบบปิดการสมัครสมาชิกชั่วคราว' };
  }
  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) {
    return {
      code: 'provider_disabled',
      message: 'ยังไม่ได้เปิดใช้งาน Google OAuth ใน Supabase Dashboard (Authentication → Providers → Google)'
    };
  }
  if (lower.includes('access_denied')) {
    return { code: 'access_denied', message: 'ยกเลิกการเข้าสู่ระบบด้วย Google' };
  }
  return { code: code || 'auth_error', message: msg || 'เกิดข้อผิดพลาดในการยืนยันตัวตน' };
}

function createAuthError(res, data) {
  const raw =
    data && typeof data === 'object'
      ? data.msg || data.error_description || data.message || data.details || data.error || `HTTP ${res.status}`
      : typeof data === 'string' && data.trim()
        ? data.trim()
        : `HTTP ${res.status}`;
  const rawCode = data && typeof data === 'object' ? data.error_code || data.code || '' : '';
  const translated = translateAuthError(raw, rawCode);
  const err = new Error(translated.message);
  err.code = translated.code;
  err.status = res.status;
  return err;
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
    throw createAuthError(res, data);
  }
  return data;
}

export const supabaseRest = {
  get configured() {
    return isSupabaseConfigured();
  },

  auth: {
    // Handle email confirmation / password recovery redirects (#access_token=... or ?error=...)
    consumeUrlCallback() {
      if (typeof window === 'undefined') return null;

      const hashRaw = window.location.hash.replace(/^#/, '');
      const hashParams = new URLSearchParams(hashRaw);
      const searchParams = new URLSearchParams(window.location.search);

      const errCode = hashParams.get('error_code') || searchParams.get('error_code') || hashParams.get('error') || searchParams.get('error');
      const errDesc = hashParams.get('error_description') || searchParams.get('error_description');
      if (errCode || errDesc) {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.hash = '';
        cleanUrl.searchParams.delete('error');
        cleanUrl.searchParams.delete('error_code');
        cleanUrl.searchParams.delete('error_description');
        window.history.replaceState({}, '', cleanUrl.toString());
        return { error: translateAuthError(errDesc || errCode, errCode).message };
      }

      const accessToken = hashParams.get('access_token');
      if (accessToken) {
        const session = normalizeSession({
          access_token: accessToken,
          refresh_token: hashParams.get('refresh_token') || '',
          expires_in: Number(hashParams.get('expires_in') || 3600),
          expires_at: Number(hashParams.get('expires_at') || 0) || undefined
        });
        const type = hashParams.get('type') || 'signup';
        if (session) writeStoredSession(session);

        const cleanUrl = new URL(window.location.href);
        cleanUrl.hash = '';
        window.history.replaceState({}, '', cleanUrl.toString());
        return { type, session };
      }

      return null;
    },

    signInWithOAuth(provider = 'google', redirectTo = getAppRedirectUrl()) {
      if (!isSupabaseConfigured()) {
        throw new Error('Supabase REST API ยังไม่ได้ตั้งค่าใน .env');
      }
      const params = new URLSearchParams({ provider });
      if (redirectTo) params.set('redirect_to', redirectTo);
      window.location.assign(`${SUPABASE_URL}/auth/v1/authorize?${params.toString()}`);
    },

    async signInWithPassword(email, password) {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: buildHeaders('', { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email, password })
      });
      const data = await parseResponseBody(res);
      if (!res.ok) throw createAuthError(res, data);
      const session = normalizeSession(data);
      writeStoredSession(session);
      return { user: session?.user || data.user, session };
    },

    async signUp({ email, password, data: metadata = {}, redirectTo = getAppRedirectUrl() }) {
      const qs = redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : '';
      const res = await fetch(`${SUPABASE_URL}/auth/v1/signup${qs}`, {
        method: 'POST',
        headers: buildHeaders('', { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email, password, data: metadata })
      });
      const data = await parseResponseBody(res);
      if (!res.ok) throw createAuthError(res, data);

      const user = data?.user || data;
      const session = normalizeSession(data);

      // GoTrue returns HTTP 200 with identities: [] when email already exists & confirm email is enabled
      if (!session && Array.isArray(user?.identities) && user.identities.length === 0) {
        const err = new Error('อีเมลนี้ถูกสมัครใช้งานไว้แล้ว กรุณาเข้าสู่ระบบ');
        err.code = 'user_already_exists';
        throw err;
      }

      if (session) writeStoredSession(session);
      return { user, session };
    },

    async resendConfirmation(email, redirectTo = getAppRedirectUrl()) {
      const qs = redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : '';
      const res = await fetch(`${SUPABASE_URL}/auth/v1/resend${qs}`, {
        method: 'POST',
        headers: buildHeaders('', { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ type: 'signup', email })
      });
      const data = await parseResponseBody(res);
      if (!res.ok) throw createAuthError(res, data);
      return data;
    },

    async resetPasswordForEmail(email, redirectTo = getAppRedirectUrl()) {
      const qs = redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : '';
      const res = await fetch(`${SUPABASE_URL}/auth/v1/recover${qs}`, {
        method: 'POST',
        headers: buildHeaders('', { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email })
      });
      const data = await parseResponseBody(res);
      if (!res.ok) throw createAuthError(res, data);
      return data;
    },

    async getSession() {
      const session = await refreshSessionToken(false);
      if (!session?.access_token) return null;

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

    async updateUser({ data: metadata, password } = {}) {
      const body = {};
      if (metadata !== undefined) body.data = metadata;
      if (password !== undefined) body.password = password;

      const user = await authedFetch('/auth/v1/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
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

    async patch(table, params = {}, payload = {}) {
      return authedFetch(`/rest/v1/${table}${buildQuery(params)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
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
