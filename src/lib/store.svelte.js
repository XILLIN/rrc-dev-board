import { BOARD_TEMPLATES, AVATAR_PRESETS } from './defaultData.js';
import { BUILTIN_THEMES, applyThemeConfig } from './themes.js';
import { isSupabaseConfigured, createSupabaseInstance } from './supabase.js';

const LOCAL_BOARDS_KEY = 'glassboard_local_boards_v1';
const LOCAL_THEMES_KEY = 'glassboard_local_themes_v1';
const LOCAL_PREFS_KEY = 'glassboard_user_prefs_v1';
const LOCAL_USERS_KEY = 'glassboard_users_v1';
const LOCAL_SESSION_KEY = 'glassboard_session_v1';
const CLIENT_SESSION_ID = 'cli-' + Math.random().toString(36).slice(2, 10);

export { BOARD_TEMPLATES, AVATAR_PRESETS };

export const NOTE_COLORS = [
  { id: 'yellow', label: 'เหลือง' },
  { id: 'pink', label: 'ชมพู' },
  { id: 'mint', label: 'เขียวมิ้นต์' },
  { id: 'sky', label: 'ฟ้า' },
  { id: 'lavender', label: 'ม่วงลาเวนเดอร์' },
  { id: 'peach', label: 'พีช' }
];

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

export function isDueSoonOrOverdue(dueDate) {
  if (!dueDate) return null;
  const today = todayIso();
  if (dueDate < today) return 'overdue';
  if (dueDate === today) return 'today';
  return 'upcoming';
}

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'GB-';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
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

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {}
  return fallback;
}

function writeJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

function cloudRowToBoard(row) {
  const d = row.data || {};
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle || '',
    icon: row.icon || '📌',
    inviteCode: row.invite_code || '',
    themeId: row.theme_id || 'liquid-aurora',
    useMemberTabs: row.use_role_tabs !== false,
    ownerId: row.owner_id,
    version: Number(row.version || 1),
    columns: Array.isArray(d.columns) ? d.columns : [],
    cards: Array.isArray(d.cards) ? d.cards : [],
    members: [],
    activities: []
  };
}

// =========================================================================
// Production Svelte 5 Runes Store
// =========================================================================
function createAppStore() {
  let currentUser = $state(null);
  let ready = $state(false);
  let pendingInviteCode = $state('');

  const savedPrefs = readJson(LOCAL_PREFS_KEY, {});
  let workspace = $state({
    activeBoardId: savedPrefs.activeBoardId || null,
    activeMemberTab: 'all',
    compactMode: Boolean(savedPrefs.compactMode),
    sidebarCollapsed: Boolean(savedPrefs.sidebarCollapsed),
    customThemes: [],
    boards: []
  });

  let filters = $state({ query: '', category: 'all', color: 'all' });
  let mobileSidebarOpen = $state(false);
  let toasts = $state([]);

  let cloud = $state({
    configured: false,
    connected: false,
    saving: false,
    onlineActors: [],
    lastError: ''
  });

  let ui = $state({
    cardModal: { open: false, cardId: null, mode: 'read', defaultColId: null },
    boardModal: { open: false, editBoardId: null },
    joinModalOpen: false,
    membersModalOpen: false,
    themeStudioOpen: false,
    columnModal: { open: false, colId: null },
    activityModalOpen: false,
    profileModalOpen: false
  });

  let sbClient = null;
  let sbChannel = null;
  let cloudPushChain = Promise.resolve();

  function savePrefs() {
    writeJson(LOCAL_PREFS_KEY, {
      activeBoardId: workspace.activeBoardId,
      compactMode: workspace.compactMode,
      sidebarCollapsed: workspace.sidebarCollapsed
    });
  }

  function addToast(message) {
    const id = uid('toast');
    toasts.push({ id, message });
    setTimeout(() => {
      toasts = toasts.filter((t) => t.id !== id);
    }, 2800);
  }

  // Derived selectors
  const activeBoard = $derived.by(() => {
    if (!workspace.boards.length) return null;
    return workspace.boards.find((b) => b.id === workspace.activeBoardId) || workspace.boards[0];
  });

  const activeBoardMembers = $derived.by(() => {
    if (!activeBoard) return [];
    if (Array.isArray(activeBoard.members) && activeBoard.members.length > 0) return activeBoard.members;
    if (currentUser) {
      return [{
        userId: currentUser.id,
        displayName: currentUser.displayName,
        role: 'owner',
        roleTag: currentUser.roleTag,
        avatarEmoji: currentUser.avatarEmoji,
        avatarColor: currentUser.avatarColor
      }];
    }
    return [];
  });

  const currentUserBoardRole = $derived.by(() => {
    if (!activeBoard || !currentUser) return 'viewer';
    if (activeBoard.ownerId === currentUser.id) return 'owner';
    const m = activeBoardMembers.find((x) => x.userId === currentUser.id);
    return m?.role || 'editor';
  });

  const canEditActiveBoard = $derived(currentUserBoardRole === 'owner' || currentUserBoardRole === 'editor');

  const allThemes = $derived([...BUILTIN_THEMES, ...(workspace.customThemes || [])]);

  function getThemeById(id) {
    return allThemes.find((t) => t.id === id) || BUILTIN_THEMES[0];
  }

  function syncBodyTheme() {
    if (!currentUser || !activeBoard) {
      applyThemeConfig(BUILTIN_THEMES[0].config, BUILTIN_THEMES[0].id);
      return;
    }
    const t = getThemeById(activeBoard.themeId || 'liquid-aurora');
    applyThemeConfig(t.config, t.id);
  }

  function getCardAssignees(card) {
    return Array.isArray(card.assignees) ? card.assignees : [];
  }

  function resolveMember(userId) {
    return activeBoardMembers.find((m) => m.userId === userId) || null;
  }

  function cardMatchesMemberTab(card, tabId) {
    if (!activeBoard?.useMemberTabs || tabId === 'all') return true;
    const list = getCardAssignees(card);
    if (tabId === 'unassigned') return list.length === 0;
    return list.includes(tabId);
  }

  function getMemberTabCount(tabId) {
    if (!activeBoard) return 0;
    return activeBoard.cards.filter((c) => cardMatchesMemberTab(c, tabId)).length;
  }

  const visibleMemberCards = $derived.by(() => {
    if (!activeBoard) return [];
    return activeBoard.cards.filter((c) => cardMatchesMemberTab(c, workspace.activeMemberTab));
  });

  const boardCategories = $derived.by(() => {
    const set = new Set();
    visibleMemberCards.forEach((c) => {
      if (c.category && c.category.trim()) set.add(c.category.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  });

  const doneColumnId = $derived.by(() => {
    if (!activeBoard || !activeBoard.columns.length) return null;
    const explicit = activeBoard.columns.find((c) => c.id === 'col-done' || /เสร็จ|done|ปล่อย|ส่งมอบ/i.test(c.title));
    return explicit ? explicit.id : activeBoard.columns[activeBoard.columns.length - 1].id;
  });

  const progress = $derived.by(() => {
    const total = visibleMemberCards.length;
    const done = doneColumnId ? visibleMemberCards.filter((c) => c.columnId === doneColumnId).length : 0;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  });

  const hasActiveFilters = $derived(
    filters.query.trim() !== '' || filters.category !== 'all' || filters.color !== 'all'
  );

  function cardMatchesFilters(card) {
    if (!cardMatchesMemberTab(card, workspace.activeMemberTab)) return false;
    if (filters.category !== 'all' && (card.category || '').trim() !== filters.category) return false;
    if (filters.color !== 'all' && card.color !== filters.color) return false;
    if (filters.query.trim()) {
      const q = filters.query.trim().toLowerCase();
      const assigneeNames = getCardAssignees(card)
        .map((id) => resolveMember(id)?.displayName || '')
        .join(' ');
      const hay = [
        card.title, card.description, card.category, card.reference, assigneeNames,
        ...(card.checklist || []).map((i) => i.text)
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  // =========================================================================
  // Local Multi-User Storage (when running without .env Supabase)
  // =========================================================================
  function loadLocalDataForUser(user) {
    const allLocalBoards = readJson(LOCAL_BOARDS_KEY, []);
    const userBoards = allLocalBoards.filter(
      (b) => b.ownerId === user.id || (Array.isArray(b.members) && b.members.some((m) => m.userId === user.id))
    );
    workspace.boards = userBoards;
    if (userBoards.length > 0) {
      if (!userBoards.some((b) => b.id === workspace.activeBoardId)) {
        workspace.activeBoardId = userBoards[0].id;
      }
    } else {
      workspace.activeBoardId = null;
    }

    const allThemesLocal = readJson(LOCAL_THEMES_KEY, []);
    workspace.customThemes = allThemesLocal.filter((t) => t.ownerId === user.id || t.isShared);
  }

  function saveBoardToLocalStore(board) {
    const all = readJson(LOCAL_BOARDS_KEY, []);
    const idx = all.findIndex((b) => b.id === board.id);
    if (idx !== -1) all[idx] = deepClone(board);
    else all.push(deepClone(board));
    writeJson(LOCAL_BOARDS_KEY, all);
  }

  function removeBoardFromLocalStore(boardId) {
    const all = readJson(LOCAL_BOARDS_KEY, []).filter((b) => b.id !== boardId);
    writeJson(LOCAL_BOARDS_KEY, all);
  }

  // =========================================================================
  // Supabase Cloud Integration
  // =========================================================================
  function initCloudClient() {
    cloud.configured = isSupabaseConfigured();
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
      displayName: prof?.display_name || meta.display_name || (authUser.email || 'User').split('@')[0],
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

      workspace.boards = Array.isArray(rows) ? rows.map(cloudRowToBoard) : [];
      if (workspace.boards.length > 0) {
        if (!workspace.boards.some((b) => b.id === workspace.activeBoardId)) {
          workspace.activeBoardId = workspace.boards[0].id;
        }
      } else {
        workspace.activeBoardId = null;
      }

      const { data: themes } = await sbClient.from('app_custom_themes').select('*').order('created_at', { ascending: true });
      workspace.customThemes = Array.isArray(themes)
        ? themes.map((t) => ({
            id: t.id,
            name: t.name,
            emoji: t.config?.emoji || '🎨',
            ownerId: t.owner_id,
            ownerName: t.owner_name,
            isShared: Boolean(t.is_shared),
            builtin: false,
            config: t.config
          }))
        : [];

      savePrefs();
      if (activeBoard) await subscribeActiveCloudBoard();
    } catch (err) {
      cloud.lastError = err?.message || 'โหลดข้อมูลไม่สำเร็จ';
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

    cloud.connected = false;
    cloud.onlineActors = [];

    try {
      const [mRes, aRes] = await Promise.all([
        sbClient.from('app_board_members').select('*').eq('board_id', board.id).order('joined_at', { ascending: true }),
        sbClient.from('app_board_activity').select('*').eq('board_id', board.id).order('created_at', { ascending: false }).limit(50)
      ]);
      if (Array.isArray(mRes.data)) {
        board.members = mRes.data.map((m) => ({
          userId: m.user_id,
          displayName: m.display_name,
          role: m.role,
          roleTag: m.role_tag,
          avatarEmoji: m.avatar_emoji || '✨',
          avatarColor: m.avatar_color || '#007aff'
        }));
      }
      if (Array.isArray(aRes.data)) board.activities = aRes.data;
    } catch {}

    sbChannel = sbClient.channel(`gb-board-${board.id}`, {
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
          board.useMemberTabs = next.use_role_tabs !== false;
          if (next.data) {
            board.columns = next.data.columns || board.columns;
            board.cards = next.data.cards || board.cards;
          }
          syncBodyTheme();
          addToast(`⚡ ${next.updated_by || 'เพื่อนร่วมทีม'}: ${next.last_action || 'อัปเดตบอร์ด'}`);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'app_board_members', filter: `board_id=eq.${board.id}` },
        async () => {
          const { data } = await sbClient.from('app_board_members').select('*').eq('board_id', board.id).order('joined_at', { ascending: true });
          if (Array.isArray(data)) {
            board.members = data.map((m) => ({
              userId: m.user_id,
              displayName: m.display_name,
              role: m.role,
              roleTag: m.role_tag,
              avatarEmoji: m.avatar_emoji || '✨',
              avatarColor: m.avatar_color || '#007aff'
            }));
          }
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
    if (!canEditActiveBoard && !localOnly) {
      addToast('👁️ คุณมีสิทธิ์ดูอย่างเดียวในบอร์ดนี้');
      return;
    }

    const actor = currentUser ? `${currentUser.avatarEmoji} ${currentUser.displayName}` : 'User';

    if (!localOnly && actionLabel) {
      if (!Array.isArray(board.activities)) board.activities = [];
      board.activities = [{ actor, action: actionLabel, created_at: new Date().toISOString() }, ...board.activities].slice(0, 60);
    }

    if (!currentUser?.isCloud || !sbClient) {
      saveBoardToLocalStore(board);
      return;
    }

    if (localOnly) return;

    cloudPushChain = cloudPushChain.then(async () => {
      cloud.saving = true;
      try {
        const { data, error } = await sbClient.rpc('save_app_board', {
          p_board_id: board.id,
          p_title: board.title,
          p_subtitle: board.subtitle || '',
          p_icon: board.icon || '📌',
          p_theme_id: board.themeId || 'liquid-aurora',
          p_use_role_tabs: Boolean(board.useMemberTabs),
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
  // Auth & Profile Actions
  // =========================================================================
  async function enterWorkspace(user) {
    currentUser = user;
    if (user.isCloud && sbClient) {
      await loadCloudWorkspace();
    } else {
      loadLocalDataForUser(user);
    }

    // Handle ?join=CODE invite link automatically after login!
    if (pendingInviteCode) {
      const code = pendingInviteCode;
      pendingInviteCode = '';
      try {
        await joinBoardByCode(code);
        const url = new URL(window.location.href);
        url.searchParams.delete('join');
        window.history.replaceState({}, '', url.toString());
      } catch (err) {
        addToast('⚠️ ' + (err?.message || 'ไม่พบบอร์ดจากลิงก์เชิญ'));
      }
    }

    syncBodyTheme();
  }

  async function login(email, password) {
    if (cloud.configured && sbClient) {
      const { data, error } = await sbClient.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      const user = await hydrateSupabaseProfile(data.user);
      await enterWorkspace(user);
      addToast(`ยินดีต้อนรับกลับ ${user.avatarEmoji} ${user.displayName}`);
      return;
    }

    const users = readJson(LOCAL_USERS_KEY, []);
    const lower = email.toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === lower || u.displayName.toLowerCase() === lower);
    if (!found || found.passHash !== hashPasswordLocal(password)) {
      throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง (หากยังไม่มีบัญชี กรุณากดแท็บสมัครสมาชิกใหม่)');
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
    writeJson(LOCAL_SESSION_KEY, sessionUser);
    await enterWorkspace(sessionUser);
    addToast(`ยินดีต้อนรับกลับ ${sessionUser.avatarEmoji} ${sessionUser.displayName}`);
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
        throw new Error('สมัครสำเร็จ! กรุณายืนยันอีเมลในกล่องจดหมายของคุณ แล้วกลับมาเข้าสู่ระบบ');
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
      addToast(`สร้างบัญชีสำเร็จ! ยินดีต้อนรับ ${avatarEmoji} ${displayName}`);
      return;
    }

    const users = readJson(LOCAL_USERS_KEY, []);
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('อีเมลนี้ถูกสมัครใช้งานไว้แล้ว กรุณาเข้าสู่ระบบ');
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
    writeJson(LOCAL_USERS_KEY, users);
    const sessionUser = { ...newUser, isCloud: false };
    delete sessionUser.passHash;
    writeJson(LOCAL_SESSION_KEY, sessionUser);
    await enterWorkspace(sessionUser);
    addToast(`สร้างบัญชีสำเร็จ! ยินดีต้อนรับ ${avatarEmoji} ${displayName}`);
  }

  async function updateProfile({ displayName, roleTag, avatarEmoji, avatarColor }) {
    if (!currentUser) return;
    currentUser.displayName = displayName;
    currentUser.roleTag = roleTag;
    currentUser.avatarEmoji = avatarEmoji;
    currentUser.avatarColor = avatarColor;

    if (currentUser.isCloud && sbClient) {
      await sbClient.from('profiles').upsert({
        id: currentUser.id,
        display_name: displayName,
        role_tag: roleTag,
        avatar_emoji: avatarEmoji,
        avatar_color: avatarColor
      });
      await sbClient.auth.updateUser({
        data: { display_name: displayName, role_tag: roleTag, avatar_emoji: avatarEmoji, avatar_color: avatarColor }
      });
    } else {
      const users = readJson(LOCAL_USERS_KEY, []);
      const u = users.find((x) => x.id === currentUser.id);
      if (u) {
        u.displayName = displayName;
        u.roleTag = roleTag;
        u.avatarEmoji = avatarEmoji;
        u.avatarColor = avatarColor;
        writeJson(LOCAL_USERS_KEY, users);
      }
      writeJson(LOCAL_SESSION_KEY, currentUser);
    }

    // Update member record inside currently loaded boards
    workspace.boards.forEach((b) => {
      const m = b.members?.find((x) => x.userId === currentUser.id);
      if (m) {
        m.displayName = displayName;
        m.roleTag = roleTag;
        m.avatarEmoji = avatarEmoji;
        m.avatarColor = avatarColor;
      }
      if (!currentUser.isCloud) saveBoardToLocalStore(b);
    });

    addToast('อัปเดตโปรไฟล์เรียบร้อย ✨');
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
    workspace.boards = [];
    workspace.activeBoardId = null;
    workspace.customThemes = [];
    cloud.connected = false;
    cloud.onlineActors = [];
    syncBodyTheme();
    addToast('ออกจากระบบเรียบร้อยแล้ว');
  }

  // =========================================================================
  // Multi-Board, Member Management, Column, Card & Theme Actions
  // =========================================================================
  async function selectBoard(boardId) {
    if (!workspace.boards.some((b) => b.id === boardId)) return;
    workspace.activeBoardId = boardId;
    workspace.activeMemberTab = 'all';
    filters.query = '';
    filters.category = 'all';
    filters.color = 'all';
    mobileSidebarOpen = false;
    savePrefs();
    if (currentUser?.isCloud) await subscribeActiveCloudBoard();
    syncBodyTheme();
  }

  async function createBoard({ title, subtitle, icon, templateKey, themeId, useMemberTabs }) {
    if (!currentUser) return;
    const tpl = BOARD_TEMPLATES[templateKey] || BOARD_TEMPLATES.kanban;
    const newBoard = {
      id: uid('brd'),
      title,
      subtitle,
      icon: icon || '📌',
      inviteCode: generateInviteCode(),
      themeId: themeId || 'liquid-aurora',
      useMemberTabs: Boolean(useMemberTabs),
      ownerId: currentUser.id,
      version: 1,
      columns: deepClone(tpl.columns),
      cards: [],
      members: [{
        userId: currentUser.id,
        displayName: currentUser.displayName,
        role: 'owner',
        roleTag: currentUser.roleTag,
        avatarEmoji: currentUser.avatarEmoji,
        avatarColor: currentUser.avatarColor
      }],
      activities: [{
        actor: `${currentUser.avatarEmoji} ${currentUser.displayName}`,
        action: `สร้างบอร์ด "${title}"`,
        created_at: new Date().toISOString()
      }]
    };

    if (currentUser.isCloud && sbClient) {
      const { data, error } = await sbClient.rpc('create_app_board', {
        p_id: newBoard.id,
        p_title: newBoard.title,
        p_subtitle: newBoard.subtitle,
        p_icon: newBoard.icon,
        p_invite_code: newBoard.inviteCode,
        p_theme_id: newBoard.themeId,
        p_use_role_tabs: newBoard.useMemberTabs,
        p_data: { columns: newBoard.columns, cards: newBoard.cards },
        p_display_name: currentUser.displayName,
        p_avatar_emoji: currentUser.avatarEmoji,
        p_role_tag: currentUser.roleTag,
        p_avatar_color: currentUser.avatarColor
      });
      if (error || !data?.ok) {
        addToast('⚠️ สร้างบอร์ดไม่สำเร็จ: ' + (error?.message || data?.error || ''));
        return;
      }
    } else {
      saveBoardToLocalStore(newBoard);
    }

    workspace.boards = [...workspace.boards, newBoard];
    await selectBoard(newBoard.id);
    addToast(`สร้างบอร์ด "${newBoard.icon} ${newBoard.title}" แล้ว (รหัสเชิญ: ${newBoard.inviteCode})`);
  }

  function updateBoardMeta(boardId, { title, subtitle, icon, themeId, useMemberTabs }) {
    const b = workspace.boards.find((x) => x.id === boardId);
    if (!b) return;
    b.title = title;
    b.subtitle = subtitle;
    b.icon = icon;
    b.themeId = themeId;
    b.useMemberTabs = Boolean(useMemberTabs);
    persistActiveBoard(`อัปเดตตั้งค่าบอร์ด "${title}"`);
    syncBodyTheme();
    addToast(`บันทึกบอร์ด "${title}" แล้ว`);
  }

  async function deleteBoard(boardId) {
    const target = workspace.boards.find((b) => b.id === boardId);
    if (!target) return;
    if (currentUser?.isCloud && sbClient) {
      await sbClient.from('app_boards').delete().eq('id', boardId);
    } else {
      removeBoardFromLocalStore(boardId);
    }
    workspace.boards = workspace.boards.filter((b) => b.id !== boardId);
    if (workspace.boards.length > 0) {
      await selectBoard(workspace.boards[0].id);
    } else {
      workspace.activeBoardId = null;
      savePrefs();
      syncBodyTheme();
    }
    addToast(`ลบบอร์ด "${target.title}" แล้ว`);
  }

  async function joinBoardByCode(code) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) throw new Error('กรุณาใส่รหัสเชิญ');
    if (!currentUser) throw new Error('กรุณาเข้าสู่ระบบก่อน');

    if (currentUser.isCloud && sbClient) {
      const { data, error } = await sbClient.rpc('join_board_by_code', {
        p_invite_code: clean,
        p_display_name: currentUser.displayName,
        p_avatar_emoji: currentUser.avatarEmoji,
        p_role_tag: currentUser.roleTag,
        p_avatar_color: currentUser.avatarColor
      });
      if (error || !data?.ok) throw new Error('ไม่พบบอร์ดที่ตรงกับรหัสเชิญนี้');
      await loadCloudWorkspace();
      await selectBoard(data.board_id);
      addToast(`เข้าร่วมบอร์ด "${data.title}" เรียบร้อย! 🎉`);
      return;
    }

    const allLocal = readJson(LOCAL_BOARDS_KEY, []);
    const found = allLocal.find((b) => (b.inviteCode || '').toUpperCase() === clean);
    if (!found) throw new Error('ไม่พบบอร์ดรหัสนี้');

    if (!Array.isArray(found.members)) found.members = [];
    if (!found.members.some((m) => m.userId === currentUser.id)) {
      found.members.push({
        userId: currentUser.id,
        displayName: currentUser.displayName,
        role: 'editor',
        roleTag: currentUser.roleTag,
        avatarEmoji: currentUser.avatarEmoji,
        avatarColor: currentUser.avatarColor
      });
      saveBoardToLocalStore(found);
    }
    loadLocalDataForUser(currentUser);
    await selectBoard(found.id);
    addToast(`เข้าร่วมบอร์ด "${found.title}" เรียบร้อย! 🎉`);
  }

  async function changeMemberRole(targetUserId, newRole) {
    const board = activeBoard;
    if (!board || currentUserBoardRole !== 'owner') return;
    if (currentUser?.isCloud && sbClient) {
      const { data, error } = await sbClient.rpc('update_board_member_role', {
        p_board_id: board.id,
        p_target_user_id: targetUserId,
        p_new_role: newRole
      });
      if (error || !data?.ok) {
        addToast('⚠️ เปลี่ยนสิทธิ์สมาชิกไม่สำเร็จ');
        return;
      }
    }
    const m = board.members?.find((x) => x.userId === targetUserId);
    if (m) m.role = newRole;
    if (!currentUser?.isCloud) saveBoardToLocalStore(board);
    addToast('อัปเดตสิทธิ์สมาชิกแล้ว');
  }

  async function removeMember(targetUserId) {
    const board = activeBoard;
    if (!board) return;
    const isSelf = targetUserId === currentUser?.id;
    if (!isSelf && currentUserBoardRole !== 'owner') return;

    if (currentUser?.isCloud && sbClient) {
      await sbClient.from('app_board_members').delete().eq('board_id', board.id).eq('user_id', targetUserId);
    }
    board.members = (board.members || []).filter((m) => m.userId !== targetUserId);
    if (!currentUser?.isCloud) saveBoardToLocalStore(board);

    if (isSelf) {
      workspace.boards = workspace.boards.filter((b) => b.id !== board.id);
      workspace.activeBoardId = workspace.boards[0]?.id || null;
      ui.membersModalOpen = false;
      savePrefs();
      syncBodyTheme();
      addToast(`ออกจากบอร์ด "${board.title}" แล้ว`);
    } else {
      addToast('ลบสมาชิกออกจากบอร์ดแล้ว');
    }
  }

  function moveCard(cardId, targetColId, beforeCardId = null) {
    if (!activeBoard || !canEditActiveBoard) return;
    const idx = activeBoard.cards.findIndex((c) => c.id === cardId);
    if (idx === -1) return;
    const [card] = activeBoard.cards.splice(idx, 1);
    const oldColId = card.columnId;
    card.columnId = targetColId;
    card.updatedAt = todayIso();

    if (beforeCardId && beforeCardId !== cardId) {
      const tIdx = activeBoard.cards.findIndex((c) => c.id === beforeCardId);
      if (tIdx !== -1) activeBoard.cards.splice(tIdx, 0, card);
      else activeBoard.cards.push(card);
    } else {
      activeBoard.cards.push(card);
    }

    const targetCol = activeBoard.columns.find((c) => c.id === targetColId);
    const act = oldColId !== targetColId && targetCol ? `ย้าย "${card.title}" → ${targetCol.emoji} ${targetCol.title}` : `จัดลำดับ "${card.title}"`;
    persistActiveBoard(act);
    if (oldColId !== targetColId && targetCol) addToast(`ย้ายไป "${targetCol.emoji} ${targetCol.title}" แล้ว`);
  }

  function addCard(payload) {
    if (!activeBoard || !canEditActiveBoard) return;
    activeBoard.cards.push({
      id: uid('card'),
      rotation: randomRotation(),
      createdBy: currentUser?.displayName || 'User',
      ...payload
    });
    persistActiveBoard(`แปะ Post-it ใหม่: "${payload.title}"`);
    addToast('แปะ Post-it ใหม่เรียบร้อย 📌');
  }

  function updateCard(cardId, payload) {
    if (!activeBoard || !canEditActiveBoard) return;
    const card = activeBoard.cards.find((c) => c.id === cardId);
    if (!card) return;
    Object.assign(card, payload);
    persistActiveBoard(`แก้ไข "${card.title}"`);
    addToast('บันทึกการแก้ไขแล้ว 💾');
  }

  function deleteCard(cardId) {
    if (!activeBoard || !canEditActiveBoard) return;
    const target = activeBoard.cards.find((c) => c.id === cardId);
    if (!target) return;
    activeBoard.cards = activeBoard.cards.filter((c) => c.id !== cardId);
    persistActiveBoard(`ลบ Post-it "${target.title}"`);
    addToast('ลบ Post-it แล้ว 🗑️');
  }

  function duplicateCard(cardId) {
    if (!activeBoard || !canEditActiveBoard) return;
    const orig = activeBoard.cards.find((c) => c.id === cardId);
    if (!orig) return;
    const copy = deepClone(orig);
    copy.id = uid('card');
    copy.title = orig.title + ' (สำเนา)';
    copy.pinned = false;
    copy.rotation = randomRotation();
    copy.updatedAt = todayIso();
    activeBoard.cards.push(copy);
    persistActiveBoard(`ทำสำเนา "${orig.title}"`);
    addToast('ทำสำเนา Post-it แล้ว 📋');
  }

  function togglePin(cardId) {
    if (!activeBoard || !canEditActiveBoard) return;
    const card = activeBoard.cards.find((c) => c.id === cardId);
    if (!card) return;
    card.pinned = !card.pinned;
    persistActiveBoard(`${card.pinned ? 'ปักหมุด' : 'ถอนหมุด'} "${card.title}"`);
  }

  function updateCardColor(cardId, color) {
    if (!activeBoard || !canEditActiveBoard) return;
    const card = activeBoard.cards.find((c) => c.id === cardId);
    if (!card) return;
    card.color = color;
    persistActiveBoard(`เปลี่ยนสี "${card.title}"`);
  }

  function toggleChecklistItem(cardId, idx, checked) {
    if (!activeBoard || !canEditActiveBoard) return;
    const card = activeBoard.cards.find((c) => c.id === cardId);
    if (!card || !card.checklist?.[idx]) return;
    card.checklist[idx].done = checked;
    card.updatedAt = todayIso();
    persistActiveBoard(`${checked ? 'ติ๊กเสร็จ' : 'ยกเลิกติ๊ก'} "${card.checklist[idx].text}"`);
  }

  function saveColumn({ id, title, emoji, accent }) {
    if (!activeBoard || !canEditActiveBoard) return;
    if (id) {
      const col = activeBoard.columns.find((c) => c.id === id);
      if (col) { col.title = title; col.emoji = emoji; col.accent = accent; }
      persistActiveBoard(`แก้ไขคอลัมน์ "${emoji} ${title}"`);
    } else {
      activeBoard.columns.push({ id: uid('col'), title, emoji, accent });
      persistActiveBoard(`เพิ่มคอลัมน์ "${emoji} ${title}"`);
    }
  }

  function moveColumn(colId, dir) {
    if (!activeBoard || !canEditActiveBoard) return;
    const idx = activeBoard.columns.findIndex((c) => c.id === colId);
    const next = idx + dir;
    if (idx < 0 || next < 0 || next >= activeBoard.columns.length) return;
    const cols = [...activeBoard.columns];
    [cols[idx], cols[next]] = [cols[next], cols[idx]];
    activeBoard.columns = cols;
    persistActiveBoard('สลับตำแหน่งคอลัมน์');
  }

  function deleteColumn(colId) {
    if (!activeBoard || !canEditActiveBoard || activeBoard.columns.length <= 1) return;
    const col = activeBoard.columns.find((c) => c.id === colId);
    activeBoard.columns = activeBoard.columns.filter((c) => c.id !== colId);
    const fallback = activeBoard.columns[0].id;
    activeBoard.cards.forEach((c) => { if (c.columnId === colId) c.columnId = fallback; });
    persistActiveBoard(`ลบคอลัมน์ "${col?.title || ''}"`);
  }

  function applyBoardTheme(themeId) {
    if (!activeBoard) return;
    activeBoard.themeId = themeId;
    persistActiveBoard(`เปลี่ยนธีมเป็น "${getThemeById(themeId).name}"`);
    syncBodyTheme();
    addToast(`ใช้ธีม "${getThemeById(themeId).name}" แล้ว 🎨`);
  }

  async function saveCustomTheme({ name, emoji, config, isShared = false }) {
    if (!currentUser) return;
    const newTheme = {
      id: uid('theme'),
      name,
      emoji: emoji || '🎨',
      ownerId: currentUser.id,
      ownerName: currentUser.displayName,
      isShared: Boolean(isShared),
      builtin: false,
      config: { ...config, emoji: emoji || '🎨' }
    };
    workspace.customThemes = [...(workspace.customThemes || []), newTheme];
    if (activeBoard && canEditActiveBoard) activeBoard.themeId = newTheme.id;

    if (currentUser.isCloud && sbClient) {
      await sbClient.from('app_custom_themes').upsert({
        id: newTheme.id,
        owner_id: currentUser.id,
        owner_name: currentUser.displayName,
        name: newTheme.name,
        config: newTheme.config,
        is_shared: newTheme.isShared
      });
    } else {
      const all = readJson(LOCAL_THEMES_KEY, []);
      all.push(newTheme);
      writeJson(LOCAL_THEMES_KEY, all);
    }

    if (activeBoard && canEditActiveBoard) {
      persistActiveBoard(`สร้างและใช้ธีมใหม่ "${newTheme.emoji} ${newTheme.name}"`);
    }
    syncBodyTheme();
    addToast(`บันทึกธีม "${newTheme.emoji} ${newTheme.name}" เรียบร้อย ✨`);
  }

  async function deleteCustomTheme(themeId) {
    workspace.customThemes = (workspace.customThemes || []).filter((t) => t.id !== themeId);
    workspace.boards.forEach((b) => { if (b.themeId === themeId) b.themeId = 'liquid-aurora'; });
    if (currentUser?.isCloud && sbClient) {
      await sbClient.from('app_custom_themes').delete().eq('id', themeId);
    } else {
      const all = readJson(LOCAL_THEMES_KEY, []).filter((t) => t.id !== themeId);
      writeJson(LOCAL_THEMES_KEY, all);
    }
    syncBodyTheme();
    addToast('ลบธีมแล้ว');
  }

  function clearActiveBoardCards() {
    if (!activeBoard || !canEditActiveBoard) return;
    activeBoard.cards = [];
    persistActiveBoard('ล้าง Post-it ทั้งหมดในบอร์ด');
    addToast('ล้าง Post-it ทั้งหมดแล้ว 🗑️');
  }

  function importBoardData(parsed) {
    if (!activeBoard || !canEditActiveBoard || !Array.isArray(parsed?.columns) || !Array.isArray(parsed?.cards)) {
      throw new Error('ไฟล์ JSON ไม่ถูกต้อง');
    }
    activeBoard.columns = parsed.columns;
    activeBoard.cards = parsed.cards;
    if (parsed.title || parsed.boardTitle) activeBoard.title = parsed.title || parsed.boardTitle;
    persistActiveBoard('นำเข้าบอร์ดจากไฟล์ JSON');
    addToast('นำเข้าบอร์ดจาก JSON สำเร็จ 📂');
  }

  async function bootstrap() {
    // Capture ?join=CODE invite parameter if present
    const params = new URLSearchParams(window.location.search);
    const joinParam = params.get('join');
    if (joinParam && joinParam.trim()) {
      pendingInviteCode = joinParam.trim().toUpperCase();
    }

    initCloudClient();

    if (cloud.configured && sbClient) {
      try {
        const { data } = await sbClient.auth.getSession();
        if (data?.session?.user) {
          const user = await hydrateSupabaseProfile(data.session.user);
          await enterWorkspace(user);
          ready = true;
          return;
        }
      } catch {}
      syncBodyTheme();
      ready = true;
      return;
    }

    const savedUser = readJson(LOCAL_SESSION_KEY, null);
    if (savedUser?.id) {
      await enterWorkspace(savedUser);
    } else {
      syncBodyTheme();
    }
    ready = true;
  }

  return {
    get currentUser() { return currentUser; },
    get ready() { return ready; },
    get pendingInviteCode() { return pendingInviteCode; },
    get workspace() { return workspace; },
    get activeBoard() { return activeBoard; },
    get activeBoardMembers() { return activeBoardMembers; },
    get currentUserBoardRole() { return currentUserBoardRole; },
    get canEditActiveBoard() { return canEditActiveBoard; },
    get allThemes() { return allThemes; },
    get filters() { return filters; },
    get cloud() { return cloud; },
    get ui() { return ui; },
    get toasts() { return toasts; },
    get mobileSidebarOpen() { return mobileSidebarOpen; },
    set mobileSidebarOpen(v) { mobileSidebarOpen = v; },
    get visibleMemberCards() { return visibleMemberCards; },
    get boardCategories() { return boardCategories; },
    get doneColumnId() { return doneColumnId; },
    get progress() { return progress; },
    get hasActiveFilters() { return hasActiveFilters; },

    bootstrap,
    addToast,
    savePrefs,
    persistActiveBoard,
    syncBodyTheme,
    getThemeById,
    previewTheme: (cfg) => applyThemeConfig(cfg, 'preview'),
    getCardAssignees,
    resolveMember,
    getMemberTabCount,
    cardMatchesMemberTab,
    cardMatchesFilters,

    login,
    register,
    updateProfile,
    logout,

    selectBoard,
    createBoard,
    updateBoardMeta,
    deleteBoard,
    joinBoardByCode,
    changeMemberRole,
    removeMember,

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

    clearActiveBoardCards,
    importBoardData
  };
}

export const store = createAppStore();
