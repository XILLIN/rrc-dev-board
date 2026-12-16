import { RRC_BOARDS_META, RRC_DEFAULT_BOARD, RRC_BOARD_TEMPLATES } from './defaultData.js';
import { BUILTIN_THEMES, applyThemeConfig } from './themes.js';
import {
  getEffectiveSupabaseConfig,
  createSupabaseInstance,
  saveCloudOverride,
  clearCloudOverride
} from './supabase.js';

const WORKSPACE_KEY = 'rrc_svelte_workspace_v6';
const LOCAL_USERS_KEY = 'rrc_studio_users_v1';
const LOCAL_SESSION_KEY = 'rrc_studio_session_v1';
const CLIENT_SESSION_ID = 'cli-' + Math.random().toString(36).slice(2, 10);

export const NOTE_COLORS = [
  { id: 'yellow', label: 'เหลือง' },
  { id: 'pink', label: 'ชมพู' },
  { id: 'mint', label: 'เขียวมิ้นต์' },
  { id: 'sky', label: 'ฟ้า' },
  { id: 'lavender', label: 'ม่วงลาเวนเดอร์' },
  { id: 'peach', label: 'พีช' }
];

export const OWNER_META = {
  por: { label: 'Por · UX/UI', short: 'Por', icon: '🎨', cls: 'owner-por' },
  syn: { label: 'Syn · Backend/SQL', short: 'Syn', icon: '⚙️', cls: 'owner-syn' },
  moomin: { label: 'Moomin · 3D/Model', short: 'Moomin', icon: '🧊', cls: 'owner-moomin' }
};

export const ROLE_TABS = RRC_BOARDS_META;
export const BOARD_TEMPLATES = RRC_BOARD_TEMPLATES;

export const QUICK_DEMO_ACCOUNTS = {
  por: { id: 'local-por', email: 'por@rrc.local', displayName: 'Por', roleTag: 'UX/UI', avatarEmoji: '🎨', avatarColor: '#ec4899' },
  syn: { id: 'local-syn', email: 'syn@rrc.local', displayName: 'Syn', roleTag: 'Backend/SQL', avatarEmoji: '⚙️', avatarColor: '#0ea5e9' },
  moomin: { id: 'local-moomin', email: 'moomin@rrc.local', displayName: 'Moomin', roleTag: '3D/Model', avatarEmoji: '🧊', avatarColor: '#ea580c' }
};

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function randomRotation() {
  return Math.round((Math.random() * 2.0 - 1.0) * 10) / 10;
}

export function formatDateShort(iso) {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1] || parts[1]}`;
}

export function formatRelativeTime(isoStr) {
  if (!isoStr) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoStr).getTime()) / 1000));
  if (diffSec < 15) return 'เมื่อสักครู่';
  if (diffSec < 60) return `${diffSec} วิที่แล้ว`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} นาทีที่แล้ว`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ชม.ที่แล้ว`;
  return `${Math.floor(hrs / 24)} วันที่แล้ว`;
}

export function getCardOwners(card) {
  if (Array.isArray(card.owners) && card.owners.length > 0) {
    const valid = card.owners.filter((o) => OWNER_META[o]);
    if (valid.length > 0) return valid;
  }
  if (card.owner === 'coop') return ['por', 'syn'];
  if (card.owner && OWNER_META[card.owner]) return [card.owner];
  return ['por', 'syn'];
}

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'RRC-';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function hashPasswordLocal(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'h-' + (h >>> 0).toString(16);
}

function createDefaultMainBoard() {
  const def = deepClone(RRC_DEFAULT_BOARD);
  return {
    id: 'rrc-main',
    title: def.boardTitle || 'Reruncommu Dev Board',
    subtitle: def.boardSubtitle || 'แยกบอร์ดตามหน้าที่: Por (UX/UI) · Syn (Backend/SQL) · Moomin (3D/Model)',
    icon: '📌',
    inviteCode: 'RRC-MAIN',
    themeId: 'liquid-aurora',
    useRoleTabs: true,
    ownerId: 'local-por',
    version: 1,
    columns: def.columns,
    cards: def.cards,
    members: [
      { userId: 'local-por', displayName: 'Por', role: 'owner', roleTag: 'UX/UI', avatarEmoji: '🎨' },
      { userId: 'local-syn', displayName: 'Syn', role: 'editor', roleTag: 'Backend/SQL', avatarEmoji: '⚙️' },
      { userId: 'local-moomin', displayName: 'Moomin', role: 'editor', roleTag: '3D/Model', avatarEmoji: '🧊' }
    ],
    activities: [
      { actor: '📌 System', action: 'โหลดข้อมูลครบ 53 ระบบจาก 13 หมวด Workspace', created_at: new Date().toISOString() }
    ]
  };
}

function loadLocalWorkspace() {
  try {
    const raw = localStorage.getItem(WORKSPACE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.boards) && parsed.boards.length > 0) {
        if (!Array.isArray(parsed.customThemes)) parsed.customThemes = [];
        return parsed;
      }
    }
  } catch {}
  return {
    activeBoardId: 'rrc-main',
    activeRoleTab: 'all',
    compactMode: false,
    sidebarCollapsed: false,
    customThemes: [],
    boards: [createDefaultMainBoard()]
  };
}

function loadLocalUsers() {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function saveLocalUsers(users) {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {}
}

function cloudRowToBoard(row) {
  const d = row.data || {};
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle || '',
    icon: row.icon || '📌',
    inviteCode: row.invite_code || 'RRC-TEAM',
    themeId: row.theme_id || 'liquid-aurora',
    useRoleTabs: !!row.use_role_tabs,
    ownerId: row.owner_id,
    version: Number(row.version || 1),
    columns: Array.isArray(d.columns) ? d.columns : [],
    cards: Array.isArray(d.cards) ? d.cards : [],
    members: [],
    activities: []
  };
}

// =========================================================================
// Singleton Svelte 5 Runes Store
// =========================================================================
function createAppStore() {
  let currentUser = $state(null);
  let workspace = $state(loadLocalWorkspace());
  let filters = $state({ query: '', category: 'all', color: 'all' });
  let mobileSidebarOpen = $state(false);
  let toasts = $state([]);

  let cloud = $state({
    configured: false,
    fromEnv: false,
    connected: false,
    saving: false,
    onlineActors: [],
    lastError: ''
  });

  // Active modals & drawers
  let ui = $state({
    cardModal: { open: false, cardId: null, mode: 'read', defaultColId: null },
    boardModal: { open: false, editBoardId: null },
    joinModalOpen: false,
    membersModalOpen: false,
    themeStudioOpen: false,
    columnModal: { open: false, colId: null },
    cloudModalOpen: false,
    activityModalOpen: false
  });

  let sbClient = null;
  let sbChannel = null;
  let cloudPushChain = Promise.resolve();

  function saveLocal() {
    try {
      localStorage.setItem(WORKSPACE_KEY, JSON.stringify(workspace));
    } catch {}
  }

  function addToast(message) {
    const id = uid('toast');
    toasts.push({ id, message });
    setTimeout(() => {
      toasts = toasts.filter((t) => t.id !== id);
    }, 2600);
  }

  // Computed getters
  const activeBoard = $derived.by(() => {
    const found = workspace.boards.find((b) => b.id === workspace.activeBoardId);
    return found || workspace.boards[0];
  });

  const allThemes = $derived([...BUILTIN_THEMES, ...(workspace.customThemes || [])]);

  function getThemeById(id) {
    return allThemes.find((t) => t.id === id) || BUILTIN_THEMES[0];
  }

  function syncBodyTheme() {
    if (!currentUser) {
      applyThemeConfig(BUILTIN_THEMES[0].config, BUILTIN_THEMES[0].id);
      return;
    }
    const t = getThemeById(activeBoard?.themeId || 'liquid-aurora');
    applyThemeConfig(t.config, t.id);
  }

  function cardBelongsToRoleTab(card, tabId) {
    if (!activeBoard?.useRoleTabs || tabId === 'all') return true;
    const owners = getCardOwners(card);
    if (tabId === 'coop') return owners.length > 1;
    if (OWNER_META[tabId]) return owners.includes(tabId);
    return true;
  }

  function getRoleTabCount(tabId) {
    if (!activeBoard) return 0;
    return activeBoard.cards.filter((c) => cardBelongsToRoleTab(c, tabId)).length;
  }

  const visibleRoleCards = $derived.by(() => {
    if (!activeBoard) return [];
    return activeBoard.cards.filter((c) => cardBelongsToRoleTab(c, workspace.activeRoleTab));
  });

  const boardCategories = $derived.by(() => {
    const set = new Set();
    visibleRoleCards.forEach((c) => {
      if (c.category && c.category.trim()) set.add(c.category.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  });

  const doneColumnId = $derived.by(() => {
    if (!activeBoard || !activeBoard.columns.length) return null;
    const explicit = activeBoard.columns.find((c) => c.id === 'col-done' || /เสร็จ|done|ขึ้นเซิร์ฟ|พร้อม/i.test(c.title));
    return explicit ? explicit.id : activeBoard.columns[activeBoard.columns.length - 1].id;
  });

  const progress = $derived.by(() => {
    const total = visibleRoleCards.length;
    const done = doneColumnId ? visibleRoleCards.filter((c) => c.columnId === doneColumnId).length : 0;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  });

  const hasActiveFilters = $derived(
    filters.query.trim() !== '' || filters.category !== 'all' || filters.color !== 'all'
  );

  function cardMatchesFilters(card) {
    if (!cardBelongsToRoleTab(card, workspace.activeRoleTab)) return false;
    if (filters.category !== 'all' && (card.category || '').trim() !== filters.category) return false;
    if (filters.color !== 'all' && card.color !== filters.color) return false;
    if (filters.query.trim()) {
      const q = filters.query.trim().toLowerCase();
      const hay = [
        card.title, card.description, card.category, card.resource,
        card.porRole, card.synRole, card.moominRole, card.commands,
        card.database, card.perfSecurity, card.exports, ...getCardOwners(card),
        ...(card.checklist || []).map((i) => i.text)
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  // =========================================================================
  // Supabase Cloud & Realtime
  // =========================================================================
  function initCloudClient() {
    const cfg = getEffectiveSupabaseConfig();
    cloud.configured = Boolean(cfg.url && cfg.anonKey);
    cloud.fromEnv = cfg.fromEnv;
    cloud.lastError = '';
    sbClient = createSupabaseInstance();
    return Boolean(sbClient);
  }

  async function hydrateSupabaseProfile(authUser) {
    const meta = authUser.user_metadata || {};
    let prof = null;
    try {
      const { data } = await sbClient.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
      prof = data;
    } catch {}
    return {
      id: authUser.id,
      email: authUser.email,
      displayName: prof?.display_name || meta.display_name || (authUser.email || 'Member').split('@')[0],
      roleTag: prof?.role_tag || meta.role_tag || 'Member',
      avatarEmoji: prof?.avatar_emoji || meta.avatar_emoji || '✨',
      avatarColor: prof?.avatar_color || meta.avatar_color || '#007aff',
      isCloud: true
    };
  }

  async function loadCloudWorkspace() {
    if (!sbClient || !currentUser?.isCloud) return;
    try {
      const { data: rows, error } = await sbClient.from('app_boards').select('*').order('created_at', { ascending: true });
      if (error) throw error;

      if (rows && rows.length > 0) {
        workspace.boards = rows.map(cloudRowToBoard);
        if (!workspace.boards.some((b) => b.id === workspace.activeBoardId)) {
          workspace.activeBoardId = workspace.boards[0].id;
        }
      } else {
        const defBoard = createDefaultMainBoard();
        defBoard.ownerId = currentUser.id;
        const res = await sbClient.rpc('create_app_board', {
          p_id: defBoard.id,
          p_title: defBoard.title,
          p_subtitle: defBoard.subtitle,
          p_icon: defBoard.icon,
          p_invite_code: defBoard.inviteCode,
          p_theme_id: defBoard.themeId,
          p_use_role_tabs: defBoard.useRoleTabs,
          p_data: { columns: defBoard.columns, cards: defBoard.cards },
          p_display_name: currentUser.displayName,
          p_avatar_emoji: currentUser.avatarEmoji,
          p_role_tag: currentUser.roleTag
        });
        if (res.data?.ok) {
          workspace.boards = [defBoard];
          workspace.activeBoardId = defBoard.id;
        }
      }

      const { data: themes } = await sbClient.from('app_custom_themes').select('*').order('created_at', { ascending: true });
      if (Array.isArray(themes)) {
        workspace.customThemes = themes.map((t) => ({
          id: t.id,
          name: t.name,
          emoji: t.config?.emoji || '🎨',
          ownerId: t.owner_id,
          ownerName: t.owner_name,
          builtin: false,
          config: t.config
        }));
      }

      saveLocal();
      await subscribeActiveCloudBoard();
    } catch (err) {
      cloud.lastError = err?.message || 'โหลดข้อมูล Cloud ไม่สำเร็จ';
      addToast('⚠️ ' + cloud.lastError);
    }
  }

  async function subscribeActiveCloudBoard() {
    if (!sbClient || !currentUser?.isCloud || !activeBoard) return;
    const board = activeBoard;

    if (sbChannel) {
      try { await sbClient.removeChannel(sbChannel); } catch {}
      sbChannel = null;
    }

    try {
      const [mRes, aRes] = await Promise.all([
        sbClient.from('app_board_members').select('*').eq('board_id', board.id),
        sbClient.from('app_board_activity').select('*').eq('board_id', board.id).order('created_at', { ascending: false }).limit(50)
      ]);
      if (Array.isArray(mRes.data)) {
        board.members = mRes.data.map((m) => ({
          userId: m.user_id,
          displayName: m.display_name,
          role: m.role,
          roleTag: m.role_tag,
          avatarEmoji: m.avatar_emoji
        }));
      }
      if (Array.isArray(aRes.data)) board.activities = aRes.data;
    } catch {}

    sbChannel = sbClient.channel(`app-board-${board.id}`, {
      config: { presence: { key: CLIENT_SESSION_ID } }
    });

    sbChannel
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'app_boards', filter: `id=eq.${board.id}` },
        (payload) => {
          const next = payload.new;
          if (!next) return;
          const nextVer = Number(next.version || 0);
          if (nextVer <= (board.version || 0)) return;
          board.version = nextVer;
          board.title = next.title;
          board.subtitle = next.subtitle || '';
          board.icon = next.icon || '📌';
          board.themeId = next.theme_id || board.themeId;
          board.useRoleTabs = !!next.use_role_tabs;
          if (next.data) {
            board.columns = next.data.columns || board.columns;
            board.cards = next.data.cards || board.cards;
          }
          saveLocal();
          syncBodyTheme();
          addToast(`⚡ ${next.updated_by || 'เพื่อนร่วมทีม'}: ${next.last_action || 'อัปเดตบอร์ด'}`);
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'app_board_activity', filter: `board_id=eq.${board.id}` },
        (payload) => {
          if (payload.new) {
            board.activities = [payload.new, ...(board.activities || [])].slice(0, 60);
          }
        }
      )
      .on('presence', { event: 'sync' }, () => {
        const pState = sbChannel.presenceState();
        const names = [];
        Object.values(pState).forEach((entries) => {
          entries.forEach((en) => { if (en?.actor) names.push(en.actor); });
        });
        cloud.onlineActors = Array.from(new Set(names));
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          cloud.connected = true;
          cloud.lastError = '';
          await sbChannel.track({
            actor: `${currentUser.avatarEmoji} ${currentUser.displayName}`,
            onlineAt: new Date().toISOString()
          });
        }
      });
  }

  function persistActiveBoard(actionLabel = '', localOnly = false) {
    const board = activeBoard;
    if (!board) return;
    const actor = currentUser ? `${currentUser.avatarEmoji} ${currentUser.displayName}` : 'Member';

    if (!localOnly && actionLabel) {
      if (!Array.isArray(board.activities)) board.activities = [];
      board.activities = [{ actor, action: actionLabel, created_at: new Date().toISOString() }, ...board.activities].slice(0, 60);
    }

    saveLocal();
    if (localOnly || !currentUser?.isCloud || !sbClient) return;

    cloudPushChain = cloudPushChain.then(async () => {
      cloud.saving = true;
      try {
        const { data, error } = await sbClient.rpc('save_app_board', {
          p_board_id: board.id,
          p_title: board.title,
          p_subtitle: board.subtitle || '',
          p_icon: board.icon || '📌',
          p_theme_id: board.themeId || 'liquid-aurora',
          p_use_role_tabs: !!board.useRoleTabs,
          p_data: { columns: board.columns, cards: board.cards },
          p_expected_version: board.version || 1,
          p_actor: actor,
          p_action: actionLabel || 'อัปเดตบอร์ด'
        });
        if (error) throw error;
        if (data?.ok) {
          board.version = Number(data.version || board.version + 1);
          cloud.lastError = '';
        } else if (data?.error === 'VERSION_CONFLICT' && data.board) {
          const fresh = cloudRowToBoard(data.board);
          Object.assign(board, fresh, { members: board.members, activities: board.activities });
          saveLocal();
          syncBodyTheme();
          addToast(`⚠️ ${data.updated_by || 'เพื่อนร่วมทีม'} เพิ่งอัปเดต โหลดเวอร์ชันล่าสุดให้แล้ว`);
        } else if (data?.error === 'FORBIDDEN') {
          addToast('🔒 บัญชีของคุณมีสิทธิ์ดูอย่างเดียวในบอร์ดนี้');
        }
      } catch (err) {
        cloud.lastError = err?.message || 'ซิงค์ไม่สำเร็จ';
        addToast('⚠️ บันทึกขึ้น Cloud ไม่สำเร็จ');
      } finally {
        cloud.saving = false;
      }
    });
  }

  // =========================================================================
  // Auth Actions
  // =========================================================================
  async function enterWorkspace(user) {
    currentUser = user;
    if (!user.isCloud && activeBoard) {
      if (!Array.isArray(activeBoard.members)) activeBoard.members = [];
      if (!activeBoard.members.some((m) => m.userId === user.id)) {
        activeBoard.members.push({
          userId: user.id,
          displayName: user.displayName,
          role: 'editor',
          roleTag: user.roleTag,
          avatarEmoji: user.avatarEmoji
        });
        saveLocal();
      }
    }
    if (user.isCloud && sbClient) {
      await loadCloudWorkspace();
    }
    syncBodyTheme();
  }

  async function quickDemoLogin(key) {
    const preset = QUICK_DEMO_ACCOUNTS[key];
    if (!preset) return;
    const u = { ...preset, isCloud: false };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(u));
    await enterWorkspace(u);
    addToast(`ยินดีต้อนรับ ${u.avatarEmoji} ${u.displayName}!`);
  }

  async function login(emailOrUser, password) {
    if (cloud.configured && sbClient) {
      const { data, error } = await sbClient.auth.signInWithPassword({ email: emailOrUser, password });
      if (error) throw new Error(error.message);
      const user = await hydrateSupabaseProfile(data.user);
      await enterWorkspace(user);
      addToast(`เข้าสู่ระบบ Cloud สำเร็จ! สวัสดี ${user.displayName} 🟢`);
      return;
    }

    const users = loadLocalUsers();
    const lower = emailOrUser.toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === lower || u.displayName.toLowerCase() === lower);
    if (!found || found.passHash !== hashPasswordLocal(password)) {
      throw new Error('ไม่พบบัญชีหรือรหัสผ่านไม่ถูกต้อง (ลองสมัครสมาชิกใหม่ หรือใช้ปุ่มเข้าด่วนด้านล่าง)');
    }
    const sessionUser = {
      id: found.id,
      email: found.email,
      displayName: found.displayName,
      roleTag: found.roleTag,
      avatarEmoji: found.avatarEmoji,
      avatarColor: found.avatarColor,
      isCloud: false
    };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionUser));
    await enterWorkspace(sessionUser);
    addToast(`เข้าสู่ระบบแล้ว — สวัสดี ${sessionUser.avatarEmoji} ${sessionUser.displayName}`);
  }

  async function register({ displayName, email, password, roleTag, avatarEmoji, avatarColor }) {
    if (cloud.configured && sbClient) {
      const { data, error } = await sbClient.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName, role_tag: roleTag, avatar_emoji: avatarEmoji, avatar_color: avatarColor } }
      });
      if (error) throw new Error(error.message);
      if (!data.session) {
        throw new Error('สมัครสำเร็จ! กรุณายืนยันอีเมลในกล่องจดหมายของคุณ (หรือปิด Confirm Email ใน Supabase Auth แล้วล็อกอิน)');
      }
      await sbClient.from('profiles').upsert({
        id: data.user.id,
        display_name: displayName,
        role_tag: roleTag,
        avatar_emoji: avatarEmoji,
        avatar_color: avatarColor
      });
      const user = await hydrateSupabaseProfile(data.user);
      await enterWorkspace(user);
      addToast(`สร้างบัญชี Cloud สำเร็จ! ยินดีต้อนรับ ${displayName} ✨`);
      return;
    }

    const users = loadLocalUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('อีเมลนี้ถูกสมัครไว้แล้ว กรุณาเข้าสู่ระบบ');
    }
    const newUser = {
      id: uid('usr'),
      email,
      displayName,
      roleTag,
      avatarEmoji,
      avatarColor,
      passHash: hashPasswordLocal(password)
    };
    users.push(newUser);
    saveLocalUsers(users);
    const sessionUser = { ...newUser, isCloud: false };
    delete sessionUser.passHash;
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionUser));
    await enterWorkspace(sessionUser);
    addToast(`สมัครสมาชิกสำเร็จ! ยินดีต้อนรับ ${avatarEmoji} ${displayName}`);
  }

  async function logout() {
    if (sbChannel && sbClient) {
      try { await sbClient.removeChannel(sbChannel); } catch {}
      sbChannel = null;
    }
    if (currentUser?.isCloud && sbClient) {
      try { await sbClient.auth.signOut(); } catch {}
    }
    localStorage.removeItem(LOCAL_SESSION_KEY);
    currentUser = null;
    cloud.connected = false;
    cloud.onlineActors = [];
    syncBodyTheme();
    addToast('ออกจากระบบเรียบร้อยแล้ว');
  }

  // =========================================================================
  // Board, Column, Card & Theme Actions
  // =========================================================================
  async function selectBoard(boardId) {
    if (!workspace.boards.some((b) => b.id === boardId)) return;
    workspace.activeBoardId = boardId;
    workspace.activeRoleTab = 'all';
    filters.query = '';
    filters.category = 'all';
    filters.color = 'all';
    mobileSidebarOpen = false;
    saveLocal();
    if (currentUser?.isCloud) await subscribeActiveCloudBoard();
    syncBodyTheme();
  }

  async function createBoard({ title, subtitle, icon, templateKey, themeId, useRoleTabs }) {
    const tpl = BOARD_TEMPLATES[templateKey] || BOARD_TEMPLATES.kanban;
    const newBoard = {
      id: uid('brd'),
      title,
      subtitle,
      icon: icon || '📌',
      inviteCode: generateInviteCode(),
      themeId: themeId || 'liquid-aurora',
      useRoleTabs: Boolean(useRoleTabs),
      ownerId: currentUser?.id || 'local',
      version: 1,
      columns: deepClone(tpl.columns),
      cards: [],
      members: currentUser
        ? [{ userId: currentUser.id, displayName: currentUser.displayName, role: 'owner', roleTag: currentUser.roleTag, avatarEmoji: currentUser.avatarEmoji }]
        : [],
      activities: [{ actor: currentUser ? `${currentUser.avatarEmoji} ${currentUser.displayName}` : 'Team', action: `สร้างบอร์ด "${title}"`, created_at: new Date().toISOString() }]
    };

    if (currentUser?.isCloud && sbClient) {
      const { data, error } = await sbClient.rpc('create_app_board', {
        p_id: newBoard.id,
        p_title: newBoard.title,
        p_subtitle: newBoard.subtitle,
        p_icon: newBoard.icon,
        p_invite_code: newBoard.inviteCode,
        p_theme_id: newBoard.themeId,
        p_use_role_tabs: newBoard.useRoleTabs,
        p_data: { columns: newBoard.columns, cards: newBoard.cards },
        p_display_name: currentUser.displayName,
        p_avatar_emoji: currentUser.avatarEmoji,
        p_role_tag: currentUser.roleTag
      });
      if (error || !data?.ok) {
        addToast('⚠️ สร้างบอร์ดบน Cloud ไม่สำเร็จ');
        return;
      }
    }

    workspace.boards.push(newBoard);
    await selectBoard(newBoard.id);
    addToast(`สร้างบอร์ด "${newBoard.icon} ${newBoard.title}" แล้ว! (รหัส: ${newBoard.inviteCode})`);
  }

  function updateBoardMeta(boardId, { title, subtitle, icon, themeId, useRoleTabs }) {
    const b = workspace.boards.find((x) => x.id === boardId);
    if (!b) return;
    b.title = title;
    b.subtitle = subtitle;
    b.icon = icon;
    b.themeId = themeId;
    b.useRoleTabs = Boolean(useRoleTabs);
    persistActiveBoard(`อัปเดตตั้งค่าบอร์ด "${title}"`);
    syncBodyTheme();
    addToast(`บันทึกบอร์ด "${title}" แล้ว`);
  }

  async function deleteBoard(boardId) {
    if (workspace.boards.length <= 1) return;
    const target = workspace.boards.find((b) => b.id === boardId);
    if (!target) return;
    if (currentUser?.isCloud && sbClient) {
      await sbClient.from('app_boards').delete().eq('id', boardId);
    }
    workspace.boards = workspace.boards.filter((b) => b.id !== boardId);
    await selectBoard(workspace.boards[0].id);
    addToast(`ลบบอร์ด "${target.title}" แล้ว`);
  }

  async function joinBoardByCode(code) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) throw new Error('กรุณาใส่รหัสเชิญ');
    if (currentUser?.isCloud && sbClient) {
      const { data, error } = await sbClient.rpc('join_board_by_code', {
        p_invite_code: clean,
        p_display_name: currentUser.displayName,
        p_avatar_emoji: currentUser.avatarEmoji,
        p_role_tag: currentUser.roleTag
      });
      if (error || !data?.ok) throw new Error('ไม่พบบอร์ดที่ตรงกับรหัสเชิญนี้');
      await loadCloudWorkspace();
      await selectBoard(data.board_id);
      addToast(`เข้าร่วมบอร์ด "${data.title}" เรียบร้อย! 🎉`);
      return;
    }
    const found = workspace.boards.find((b) => (b.inviteCode || '').toUpperCase() === clean);
    if (!found) throw new Error('ไม่พบบอร์ดรหัสนี้ในเครื่อง (เชื่อมต่อ Supabase Cloud เพื่อเข้าบอร์ดเพื่อนข้ามเครื่อง)');
    await selectBoard(found.id);
    addToast(`เปิดบอร์ด "${found.title}" แล้ว`);
  }

  function moveCard(cardId, targetColId, beforeCardId = null) {
    const board = activeBoard;
    if (!board) return;
    const idx = board.cards.findIndex((c) => c.id === cardId);
    if (idx === -1) return;
    const [card] = board.cards.splice(idx, 1);
    const oldColId = card.columnId;
    card.columnId = targetColId;
    card.updatedAt = todayIso();

    if (beforeCardId && beforeCardId !== cardId) {
      const tIdx = board.cards.findIndex((c) => c.id === beforeCardId);
      if (tIdx !== -1) board.cards.splice(tIdx, 0, card);
      else board.cards.push(card);
    } else {
      board.cards.push(card);
    }

    const targetCol = board.columns.find((c) => c.id === targetColId);
    const act = oldColId !== targetColId && targetCol ? `ย้าย "${card.title}" → ${targetCol.emoji} ${targetCol.title}` : `จัดลำดับ "${card.title}"`;
    persistActiveBoard(act);
    if (oldColId !== targetColId && targetCol) addToast(`ย้ายไป "${targetCol.emoji} ${targetCol.title}" แล้ว`);
  }

  function addCard(payload) {
    const board = activeBoard;
    if (!board) return;
    board.cards.push({ id: uid('card'), rotation: randomRotation(), ...payload });
    persistActiveBoard(`แปะ Post-it ใหม่: "${payload.title}"`);
    addToast('แปะ Post-it ใหม่เรียบร้อย 📌');
  }

  function updateCard(cardId, payload) {
    const board = activeBoard;
    const card = board?.cards.find((c) => c.id === cardId);
    if (!card) return;
    Object.assign(card, payload);
    persistActiveBoard(`แก้ไข "${card.title}"`);
    addToast('บันทึกการแก้ไขแล้ว 💾');
  }

  function deleteCard(cardId) {
    const board = activeBoard;
    const target = board?.cards.find((c) => c.id === cardId);
    if (!target) return;
    board.cards = board.cards.filter((c) => c.id !== cardId);
    persistActiveBoard(`ลบ Post-it "${target.title}"`);
    addToast('ลบ Post-it แล้ว 🗑️');
  }

  function duplicateCard(cardId) {
    const board = activeBoard;
    const orig = board?.cards.find((c) => c.id === cardId);
    if (!orig) return;
    const copy = deepClone(orig);
    copy.id = uid('card');
    copy.title = orig.title + ' (สำเนา)';
    copy.pinned = false;
    copy.rotation = randomRotation();
    copy.updatedAt = todayIso();
    board.cards.push(copy);
    persistActiveBoard(`ทำสำเนา "${orig.title}"`);
    addToast('ทำสำเนา Post-it แล้ว 📋');
  }

  function togglePin(cardId) {
    const card = activeBoard?.cards.find((c) => c.id === cardId);
    if (!card) return;
    card.pinned = !card.pinned;
    persistActiveBoard(`${card.pinned ? 'ปักหมุด' : 'ถอนหมุด'} "${card.title}"`);
  }

  function updateCardColor(cardId, color) {
    const card = activeBoard?.cards.find((c) => c.id === cardId);
    if (!card) return;
    card.color = color;
    persistActiveBoard(`เปลี่ยนสี "${card.title}"`);
  }

  function toggleChecklistItem(cardId, idx, checked) {
    const card = activeBoard?.cards.find((c) => c.id === cardId);
    if (!card || !card.checklist?.[idx]) return;
    card.checklist[idx].done = checked;
    card.updatedAt = todayIso();
    persistActiveBoard(`${checked ? 'ติ๊กเสร็จ' : 'ยกเลิกติ๊ก'} "${card.checklist[idx].text}"`);
  }

  function saveColumn({ id, title, emoji, accent }) {
    const board = activeBoard;
    if (!board) return;
    if (id) {
      const col = board.columns.find((c) => c.id === id);
      if (col) { col.title = title; col.emoji = emoji; col.accent = accent; }
      persistActiveBoard(`แก้ไขคอลัมน์ "${emoji} ${title}"`);
    } else {
      board.columns.push({ id: uid('col'), title, emoji, accent });
      persistActiveBoard(`เพิ่มคอลัมน์ "${emoji} ${title}"`);
    }
  }

  function moveColumn(colId, dir) {
    const board = activeBoard;
    if (!board) return;
    const idx = board.columns.findIndex((c) => c.id === colId);
    const next = idx + dir;
    if (idx < 0 || next < 0 || next >= board.columns.length) return;
    const cols = [...board.columns];
    [cols[idx], cols[next]] = [cols[next], cols[idx]];
    board.columns = cols;
    persistActiveBoard('สลับตำแหน่งคอลัมน์');
  }

  function deleteColumn(colId) {
    const board = activeBoard;
    if (!board || board.columns.length <= 1) return;
    const col = board.columns.find((c) => c.id === colId);
    board.columns = board.columns.filter((c) => c.id !== colId);
    const fallback = board.columns[0].id;
    board.cards.forEach((c) => { if (c.columnId === colId) c.columnId = fallback; });
    persistActiveBoard(`ลบคอลัมน์ "${col?.title || ''}"`);
  }

  function applyBoardTheme(themeId) {
    if (!activeBoard) return;
    activeBoard.themeId = themeId;
    persistActiveBoard(`เปลี่ยนธีมเป็น "${getThemeById(themeId).name}"`);
    syncBodyTheme();
    addToast(`ใช้ธีม "${getThemeById(themeId).name}" แล้ว 🎨`);
  }

  async function saveCustomTheme({ name, emoji, config }) {
    const newTheme = {
      id: uid('theme'),
      name,
      emoji: emoji || '🎨',
      ownerId: currentUser?.id || 'local',
      ownerName: currentUser?.displayName || 'Team',
      builtin: false,
      config: { ...config, emoji: emoji || '🎨' }
    };
    workspace.customThemes = [...(workspace.customThemes || []), newTheme];
    if (activeBoard) activeBoard.themeId = newTheme.id;

    if (currentUser?.isCloud && sbClient) {
      await sbClient.from('app_custom_themes').upsert({
        id: newTheme.id,
        owner_id: currentUser.id,
        owner_name: currentUser.displayName,
        name: newTheme.name,
        config: newTheme.config,
        is_shared: true
      });
    }
    persistActiveBoard(`สร้างธีมใหม่ "${newTheme.emoji} ${newTheme.name}"`);
    syncBodyTheme();
    addToast(`บันทึกธีม "${newTheme.emoji} ${newTheme.name}" เรียบร้อย! ✨`);
  }

  async function deleteCustomTheme(themeId) {
    workspace.customThemes = (workspace.customThemes || []).filter((t) => t.id !== themeId);
    workspace.boards.forEach((b) => { if (b.themeId === themeId) b.themeId = 'liquid-aurora'; });
    if (currentUser?.isCloud && sbClient) {
      await sbClient.from('app_custom_themes').delete().eq('id', themeId);
    }
    saveLocal();
    syncBodyTheme();
    addToast('ลบธีมแล้ว');
  }

  async function saveCloudSettings(url, anonKey) {
    saveCloudOverride(url, anonKey);
    initCloudClient();
    ui.cloudModalOpen = false;
    if (cloud.configured) {
      addToast('บันทึกค่า Supabase แล้ว — กรุณาเข้าสู่ระบบบัญชี Cloud 🟢');
      if (currentUser && !currentUser.isCloud) await logout();
    } else {
      addToast('สลับกลับเป็นโหมด Local แล้ว');
    }
  }

  async function disconnectCloud() {
    clearCloudOverride();
    initCloudClient();
    ui.cloudModalOpen = false;
    addToast('ตัดการเชื่อมต่อ Supabase Cloud Override แล้ว');
    if (currentUser?.isCloud && !cloud.configured) await logout();
  }

  function resetActiveBoardToDefault() {
    if (!activeBoard) return;
    const def = createDefaultMainBoard();
    activeBoard.columns = def.columns;
    activeBoard.cards = def.cards;
    activeBoard.useRoleTabs = true;
    persistActiveBoard('รีเซ็ตบอร์ดเป็นข้อมูล 53 ระบบเริ่มต้น');
    addToast('รีเซ็ตข้อมูลเริ่มต้นแล้ว 🔄');
  }

  function clearActiveBoardCards() {
    if (!activeBoard) return;
    activeBoard.cards = [];
    persistActiveBoard('ล้าง Post-it ทั้งหมดในบอร์ด');
    addToast('ล้าง Post-it ทั้งหมดแล้ว 🗑️');
  }

  function importBoardData(parsed) {
    if (!activeBoard || !Array.isArray(parsed?.columns) || !Array.isArray(parsed?.cards)) {
      throw new Error('ไฟล์ JSON ไม่ถูกต้อง');
    }
    activeBoard.columns = parsed.columns;
    activeBoard.cards = parsed.cards;
    if (parsed.title || parsed.boardTitle) activeBoard.title = parsed.title || parsed.boardTitle;
    persistActiveBoard('นำเข้าบอร์ดจากไฟล์ JSON');
    addToast('นำเข้าบอร์ดจาก JSON สำเร็จ 📂');
  }

  async function bootstrap() {
    initCloudClient();
    if (cloud.configured && sbClient) {
      try {
        const { data } = await sbClient.auth.getSession();
        if (data?.session?.user) {
          const user = await hydrateSupabaseProfile(data.session.user);
          await enterWorkspace(user);
          return;
        }
      } catch {}
      syncBodyTheme();
      return;
    }

    try {
      const raw = localStorage.getItem(LOCAL_SESSION_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.id) {
          await enterWorkspace(saved);
          return;
        }
      }
    } catch {}

    syncBodyTheme();
  }

  return {
    get currentUser() { return currentUser; },
    get workspace() { return workspace; },
    get activeBoard() { return activeBoard; },
    get allThemes() { return allThemes; },
    get filters() { return filters; },
    get cloud() { return cloud; },
    get ui() { return ui; },
    get toasts() { return toasts; },
    get mobileSidebarOpen() { return mobileSidebarOpen; },
    set mobileSidebarOpen(v) { mobileSidebarOpen = v; },
    get visibleRoleCards() { return visibleRoleCards; },
    get boardCategories() { return boardCategories; },
    get doneColumnId() { return doneColumnId; },
    get progress() { return progress; },
    get hasActiveFilters() { return hasActiveFilters; },

    bootstrap,
    addToast,
    saveLocal,
    persistActiveBoard,
    syncBodyTheme,
    getThemeById,
    previewTheme: (cfg) => applyThemeConfig(cfg, 'preview'),
    getRoleTabCount,
    cardBelongsToRoleTab,
    cardMatchesFilters,

    quickDemoLogin,
    login,
    register,
    logout,

    selectBoard,
    createBoard,
    updateBoardMeta,
    deleteBoard,
    joinBoardByCode,

    moveCard,
    addCard,
    updateCard,
    deleteCard,
    duplicateCard,
    togglePin,
    updateCardColor,
    toggleChecklistItem,

    saveColumn,
    moveColumn,
    deleteColumn,

    applyBoardTheme,
    saveCustomTheme,
    deleteCustomTheme,

    saveCloudSettings,
    disconnectCloud,
    resetActiveBoardToDefault,
    clearActiveBoardCards,
    importBoardData
  };
}

export const store = createAppStore();
