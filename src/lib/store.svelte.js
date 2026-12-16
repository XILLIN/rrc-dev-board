import { BOARD_TEMPLATES, AVATAR_PRESETS, ROLE_PRESETS, isInstructorRole, getAvatarInitials } from './defaultData.js';
import { BUILTIN_THEMES, applyThemeConfig } from './themes.js';
import { isSupabaseConfigured, supabaseRest } from './supabase.js';
import { extractBoardSnapshot, mergeBoardConflict } from './merge.js';

const LOCAL_BOARDS_KEY = 'glassboard_local_boards_v1';
const LOCAL_THEMES_KEY = 'glassboard_local_themes_v1';
const LOCAL_PREFS_KEY = 'glassboard_user_prefs_v1';
const LOCAL_USERS_KEY = 'glassboard_users_v1';
const LOCAL_SESSION_KEY = 'glassboard_session_v1';
const PENDING_JOIN_KEY = 'glassboard_pending_join_v1';
const REST_SYNC_INTERVAL_MS = 4000;

export { BOARD_TEMPLATES, AVATAR_PRESETS, ROLE_PRESETS, isInstructorRole, getAvatarInitials };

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
  let authRecoveryMode = $state(false);
  let authNotice = $state('');

  const savedPrefs = readJson(LOCAL_PREFS_KEY, {});
  let workspace = $state({
    activeBoardId: savedPrefs.activeBoardId || null,
    activeMemberTab: 'all',
    compactMode: Boolean(savedPrefs.compactMode),
    projectorMode: false,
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
    syncing: false,
    pendingSync: false,
    lastSyncAt: '',
    lastError: ''
  });

  let ui = $state({
    cardModal: { open: false, cardId: null, mode: 'read', defaultColId: null },
    boardModal: { open: false, editBoardId: null },
    joinModalOpen: false,
    membersModalOpen: false,
    codeOverlayOpen: false,
    themeStudioOpen: false,
    columnModal: { open: false, colId: null },
    activityModalOpen: false,
    profileModalOpen: false,
    confirmDialog: { open: false, title: '', message: '', confirmLabel: 'ยืนยัน', cancelLabel: 'ยกเลิก', danger: false }
  });

  let confirmResolver = null;

  function requestConfirm({ title, message = '', confirmLabel = 'ยืนยัน', cancelLabel = 'ยกเลิก', danger = false }) {
    return new Promise((resolve) => {
      confirmResolver = resolve;
      ui.confirmDialog = { open: true, title, message, confirmLabel, cancelLabel, danger };
    });
  }

  function resolveConfirm(answer) {
    ui.confirmDialog.open = false;
    if (confirmResolver) {
      const fn = confirmResolver;
      confirmResolver = null;
      fn(Boolean(answer));
    }
  }

  let syncTimer = null;
  let syncTick = 0;
  let pollInFlight = false;
  let focusListenersBound = false;
  let cloudPushChain = Promise.resolve();
  const syncedSnapshots = new Map();
  const pendingWrites = new Map();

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

  const isCurrentUserInstructor = $derived(
    currentUserBoardRole === 'owner' || isInstructorRole(currentUser?.roleTag)
  );

  const nonOwnerMembers = $derived(activeBoardMembers.filter((m) => m.role !== 'owner'));
  const allNonOwnersLocked = $derived(
    nonOwnerMembers.length > 0 && nonOwnerMembers.every((m) => m.role === 'viewer')
  );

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
    const explicit = activeBoard.columns.find((c) => c.id === 'col-done' || /เสร็จ|done|ปล่อย|ส่งมอบ|ผ่าน|สรุป|ตอบแล้ว/i.test(c.title));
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
        card.title, card.description, card.feedback, card.category, card.reference, assigneeNames,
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
  // Supabase Pure REST API + Smart Auto-Sync Polling (4s + Focus)
  // =========================================================================
  function initCloudClient() {
    cloud.configured = isSupabaseConfigured();
    cloud.lastError = '';
    return cloud.configured;
  }

  function mapMemberRows(rows) {
    return (Array.isArray(rows) ? rows : []).map((m) => ({
      userId: m.user_id,
      displayName: m.display_name,
      role: m.role,
      roleTag: m.role_tag,
      avatarEmoji: m.avatar_emoji || '✨',
      avatarColor: m.avatar_color || '#007aff'
    }));
  }

  async function hydrateSupabaseProfile(authUser) {
    const meta = authUser.user_metadata || {};
    let prof = null;
    try {
      prof = await supabaseRest.rest.selectSingle('profiles', {
        select: '*',
        id: `eq.${authUser.id}`
      });
    } catch {}

    const resolved = {
      id: authUser.id,
      email: authUser.email,
      displayName:
        prof?.display_name ||
        meta.display_name ||
        meta.full_name ||
        meta.name ||
        (authUser.email || 'User').split('@')[0],
      roleTag: prof?.role_tag || meta.role_tag || 'Member',
      avatarEmoji: prof?.avatar_emoji || meta.avatar_emoji || '✨',
      avatarColor: prof?.avatar_color || meta.avatar_color || '#007aff',
      avatarUrl: meta.avatar_url || meta.picture || '',
      isCloud: true
    };

    // Ensure profile row exists in public.profiles (e.g. after email-confirmed first login)
    if (!prof) {
      try {
        await supabaseRest.rest.upsert(
          'profiles',
          {
            id: resolved.id,
            display_name: resolved.displayName,
            role_tag: resolved.roleTag,
            avatar_emoji: resolved.avatarEmoji,
            avatar_color: resolved.avatarColor
          },
          'id'
        );
      } catch {}
    }

    return resolved;
  }

  async function loadBoardRelations(board) {
    if (!board || !currentUser?.isCloud) return;
    try {
      const [mRows, aRows] = await Promise.all([
        supabaseRest.rest.select('app_board_members', {
          select: '*',
          board_id: `eq.${board.id}`,
          order: 'joined_at.asc'
        }),
        supabaseRest.rest.select('app_board_activity', {
          select: '*',
          board_id: `eq.${board.id}`,
          order: 'created_at.desc',
          limit: 50
        })
      ]);
      board.members = mapMemberRows(mRows);
      board.activities = Array.isArray(aRows) ? aRows : [];
    } catch {}
  }

  function onWindowRefocus() {
    if (!document.hidden && currentUser?.isCloud && activeBoard) {
      if (pendingWrites.has(activeBoard.id)) {
        flushPendingSync(activeBoard);
      } else {
        pollActiveBoard({ includeRelations: true });
      }
    }
  }

  function stopActiveBoardSync() {
    if (syncTimer) {
      clearInterval(syncTimer);
      syncTimer = null;
    }
    if (focusListenersBound && typeof window !== 'undefined') {
      document.removeEventListener('visibilitychange', onWindowRefocus);
      window.removeEventListener('focus', onWindowRefocus);
      window.removeEventListener('online', onWindowRefocus);
      focusListenersBound = false;
    }
  }

  async function pushBoardWithMerge(board, actor, actionLabel) {
    let mergedWith = '';
    for (let attempt = 0; attempt < 3; attempt++) {
      const data = await supabaseRest.rest.rpc('save_app_board', {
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

      if (data?.ok) {
        board.version = Number(data.version || board.version + 1);
        syncedSnapshots.set(board.id, extractBoardSnapshot(board));
        pendingWrites.delete(board.id);
        cloud.pendingSync = pendingWrites.size > 0;
        cloud.lastError = '';
        cloud.connected = true;
        cloud.lastSyncAt = new Date().toISOString();
        if (mergedWith) {
          addToast(`ผสานการแก้ไขร่วมกับ ${mergedWith} อัตโนมัติแล้ว`);
        }
        return true;
      }

      if (data?.error === 'VERSION_CONFLICT' && data.board) {
        const fresh = cloudRowToBoard(data.board);
        const base = syncedSnapshots.get(board.id) || extractBoardSnapshot(fresh);
        const { merged, differsFromRemote } = mergeBoardConflict(base, board, fresh);

        board.version = fresh.version;
        board.title = merged.title;
        board.subtitle = merged.subtitle;
        board.icon = merged.icon;
        board.themeId = merged.themeId;
        board.useMemberTabs = merged.useMemberTabs;
        board.columns = merged.columns;
        board.cards = merged.cards;
        syncedSnapshots.set(board.id, extractBoardSnapshot(fresh));
        syncBodyTheme();
        mergedWith = data.updated_by || 'เพื่อนร่วมทีม';

        if (!differsFromRemote) {
          pendingWrites.delete(board.id);
          cloud.pendingSync = pendingWrites.size > 0;
          cloud.lastError = '';
          cloud.connected = true;
          addToast(`ซิงค์เวอร์ชันล่าสุดจาก ${mergedWith} แล้ว`);
          return true;
        }
        // Retry save_app_board with merged board state against fresh.version
        continue;
      }

      if (data?.error === 'FORBIDDEN') {
        pendingWrites.delete(board.id);
        cloud.pendingSync = pendingWrites.size > 0;
        addToast('บัญชีของคุณมีสิทธิ์ดูอย่างเดียวในบอร์ดนี้');
        return false;
      }

      break;
    }
    return false;
  }

  function flushPendingSync(board) {
    if (!board || !pendingWrites.has(board.id) || !currentUser?.isCloud || !cloud.configured) return;
    const pending = pendingWrites.get(board.id);
    cloudPushChain = cloudPushChain.then(async () => {
      if (!pendingWrites.has(board.id)) return;
      cloud.saving = true;
      try {
        const ok = await pushBoardWithMerge(board, pending.actor, pending.actionLabel);
        if (ok) addToast('ซิงค์ข้อมูลที่ค้างไว้ขึ้น Cloud เรียบร้อย');
      } catch (err) {
        cloud.lastError = err?.message || 'ซิงค์ไม่สำเร็จ';
      } finally {
        cloud.saving = false;
      }
    });
  }

  async function pollActiveBoard({ force = false, includeRelations = false, showUpToDateToast = false } = {}) {
    if (!currentUser?.isCloud || !cloud.configured || !activeBoard) return;
    if (cloud.saving || pollInFlight) return;

    const board = activeBoard;
    // Never overwrite unsaved offline edits during poll; try flushing them via 3-way merge instead
    if (pendingWrites.has(board.id)) {
      flushPendingSync(board);
      return;
    }

    pollInFlight = true;
    if (force) cloud.syncing = true;

    try {
      const meta = await supabaseRest.rest.selectSingle('app_boards', {
        select: 'version,updated_by,last_action',
        id: `eq.${board.id}`
      });

      // Board was deleted or membership revoked
      if (!meta) {
        await loadCloudWorkspace();
        return;
      }

      const remoteVer = Number(meta.version || 0);
      const localVer = Number(board.version || 0);

      if (remoteVer > localVer || force) {
        const [freshRow, mRows, aRows] = await Promise.all([
          supabaseRest.rest.selectSingle('app_boards', {
            select: '*',
            id: `eq.${board.id}`
          }),
          supabaseRest.rest.select('app_board_members', {
            select: '*',
            board_id: `eq.${board.id}`,
            order: 'joined_at.asc'
          }),
          supabaseRest.rest.select('app_board_activity', {
            select: '*',
            board_id: `eq.${board.id}`,
            order: 'created_at.desc',
            limit: 50
          })
        ]);

        if (freshRow && Number(freshRow.version || 0) > localVer) {
          board.version = Number(freshRow.version);
          board.title = freshRow.title;
          board.subtitle = freshRow.subtitle || '';
          board.icon = freshRow.icon || '📌';
          board.themeId = freshRow.theme_id || board.themeId;
          board.useMemberTabs = freshRow.use_role_tabs !== false;
          if (freshRow.data) {
            board.columns = freshRow.data.columns || board.columns;
            board.cards = freshRow.data.cards || board.cards;
          }
          syncedSnapshots.set(board.id, extractBoardSnapshot(board));
          syncBodyTheme();
          addToast(`${freshRow.updated_by || 'เพื่อนร่วมทีม'}: ${freshRow.last_action || 'อัปเดตบอร์ด'}`);
        } else if (showUpToDateToast) {
          addToast('ข้อมูลบอร์ดเป็นเวอร์ชันล่าสุดแล้ว');
        }

        board.members = mapMemberRows(mRows);
        board.activities = Array.isArray(aRows) ? aRows : [];
      } else if (includeRelations) {
        const mRows = await supabaseRest.rest.select('app_board_members', {
          select: '*',
          board_id: `eq.${board.id}`,
          order: 'joined_at.asc'
        });
        board.members = mapMemberRows(mRows);
      }

      cloud.connected = true;
      cloud.lastError = '';
      cloud.lastSyncAt = new Date().toISOString();
    } catch (err) {
      cloud.lastError = err?.message || 'เชื่อมต่อ REST API ไม่สำเร็จ';
    } finally {
      pollInFlight = false;
      cloud.syncing = false;
    }
  }

  async function startActiveBoardSync() {
    stopActiveBoardSync();
    if (!currentUser?.isCloud || !cloud.configured || !activeBoard) {
      cloud.connected = false;
      return;
    }

    await loadBoardRelations(activeBoard);
    cloud.connected = true;
    cloud.lastError = '';
    cloud.lastSyncAt = new Date().toISOString();
    syncTick = 0;

    syncTimer = setInterval(() => {
      if (document.hidden || cloud.saving) return;
      syncTick += 1;
      pollActiveBoard({ includeRelations: syncTick % 3 === 0 });
    }, REST_SYNC_INTERVAL_MS);

    if (typeof window !== 'undefined') {
      document.addEventListener('visibilitychange', onWindowRefocus);
      window.addEventListener('focus', onWindowRefocus);
      window.addEventListener('online', onWindowRefocus);
      focusListenersBound = true;
    }
  }

  async function syncNow() {
    if (!currentUser?.isCloud || !activeBoard) return;
    if (pendingWrites.has(activeBoard.id)) {
      flushPendingSync(activeBoard);
      return;
    }
    await pollActiveBoard({ force: true, includeRelations: true, showUpToDateToast: true });
  }

  async function loadCloudWorkspace() {
    if (!cloud.configured || !currentUser?.isCloud) return;
    try {
      const [rows, themes] = await Promise.all([
        supabaseRest.rest.select('app_boards', { select: '*', order: 'created_at.asc' }),
        supabaseRest.rest.select('app_custom_themes', { select: '*', order: 'created_at.asc' }).catch(() => [])
      ]);

      workspace.boards = Array.isArray(rows) ? rows.map(cloudRowToBoard) : [];
      syncedSnapshots.clear();
      workspace.boards.forEach((b) => syncedSnapshots.set(b.id, extractBoardSnapshot(b)));

      if (workspace.boards.length > 0) {
        if (!workspace.boards.some((b) => b.id === workspace.activeBoardId)) {
          workspace.activeBoardId = workspace.boards[0].id;
        }
      } else {
        workspace.activeBoardId = null;
      }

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
      if (activeBoard) await startActiveBoardSync();
      else stopActiveBoardSync();
    } catch (err) {
      cloud.lastError = err?.message || 'โหลดข้อมูลไม่สำเร็จ';
      addToast('โหลดข้อมูลไม่สำเร็จ: ' + cloud.lastError);
    }
  }

  function persistActiveBoard(actionLabel = '', localOnly = false) {
    const board = activeBoard;
    if (!board) return;
    if (!canEditActiveBoard && !localOnly) {
      addToast('คุณมีสิทธิ์ดูอย่างเดียวในบอร์ดนี้');
      return;
    }

    const actor = currentUser ? currentUser.displayName : 'User';

    if (!localOnly && actionLabel) {
      if (!Array.isArray(board.activities)) board.activities = [];
      board.activities = [{ actor, action: actionLabel, created_at: new Date().toISOString() }, ...board.activities].slice(0, 60);
    }

    if (!currentUser?.isCloud || !cloud.configured) {
      saveBoardToLocalStore(board);
      return;
    }

    if (localOnly) return;

    cloudPushChain = cloudPushChain.then(async () => {
      cloud.saving = true;
      try {
        await pushBoardWithMerge(board, actor, actionLabel);
      } catch (err) {
        pendingWrites.set(board.id, { actor, actionLabel });
        cloud.pendingSync = true;
        cloud.lastError = err?.message || 'ซิงค์ไม่สำเร็จ';
        addToast('ออฟไลน์หรือซิงค์ไม่สำเร็จ — เก็บไว้รอซิงค์อัตโนมัติเมื่อต่อเน็ต');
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
    if (user.isCloud && cloud.configured) {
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

  function loginWithOAuth(provider = 'google') {
    if (!cloud.configured) {
      throw new Error('OAuth ต้องใช้งานในโหมด Supabase Cloud');
    }
    if (pendingInviteCode) {
      try {
        sessionStorage.setItem(PENDING_JOIN_KEY, pendingInviteCode);
      } catch {}
    }
    supabaseRest.auth.signInWithOAuth(provider);
  }

  async function login(email, password) {
    if (cloud.configured) {
      const { user: authUser } = await supabaseRest.auth.signInWithPassword(email, password);
      const user = await hydrateSupabaseProfile(authUser);
      await enterWorkspace(user);
      addToast(`ยินดีต้อนรับกลับ ${user.displayName}`);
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
    addToast(`ยินดีต้อนรับกลับ ${sessionUser.displayName}`);
  }

  async function register({ displayName, email, password, roleTag, avatarEmoji, avatarColor }) {
    if (cloud.configured) {
      const { user: authUser, session } = await supabaseRest.auth.signUp({
        email,
        password,
        data: { display_name: displayName, role_tag: roleTag, avatar_emoji: avatarEmoji, avatar_color: avatarColor }
      });
      if (!session) {
        return { needsEmailConfirmation: true, email };
      }
      await supabaseRest.rest.upsert(
        'profiles',
        {
          id: authUser.id,
          display_name: displayName,
          role_tag: roleTag,
          avatar_emoji: avatarEmoji,
          avatar_color: avatarColor
        },
        'id'
      );
      const user = await hydrateSupabaseProfile(authUser);
      await enterWorkspace(user);
      addToast(`สร้างบัญชีสำเร็จ ยินดีต้อนรับ ${displayName}`);
      return { needsEmailConfirmation: false, email };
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
    return { needsEmailConfirmation: false, email };
  }

  async function resendConfirmationEmail(email) {
    if (!cloud.configured) return;
    await supabaseRest.auth.resendConfirmation(email);
    addToast('ส่งอีเมลยืนยันใหม่เรียบร้อยแล้ว');
  }

  async function requestPasswordReset(email) {
    if (!cloud.configured) {
      throw new Error('โหมด Local ไม่รองรับการส่งอีเมลรีเซ็ตรหัสผ่าน');
    }
    await supabaseRest.auth.resetPasswordForEmail(email);
  }

  async function completePasswordReset(newPassword) {
    if (!cloud.configured) return;
    await supabaseRest.auth.updateUser({ password: newPassword });
    authRecoveryMode = false;
    const session = await supabaseRest.auth.getSession();
    if (session?.user) {
      const user = await hydrateSupabaseProfile(session.user);
      await enterWorkspace(user);
    }
    addToast('ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว');
  }

  async function cancelPasswordReset() {
    authRecoveryMode = false;
    await supabaseRest.auth.signOut();
  }

  async function updateProfile({ displayName, roleTag, avatarEmoji, avatarColor }) {
    if (!currentUser) return;
    currentUser.displayName = displayName;
    currentUser.roleTag = roleTag;
    currentUser.avatarEmoji = avatarEmoji;
    currentUser.avatarColor = avatarColor;

    if (currentUser.isCloud && cloud.configured) {
      const profileSyncPromise = supabaseRest.rest
        .rpc('update_my_profile', {
          p_display_name: displayName,
          p_role_tag: roleTag,
          p_avatar_emoji: avatarEmoji,
          p_avatar_color: avatarColor
        })
        .catch(() =>
          // Graceful fallback if update_my_profile RPC hasn't been migrated yet
          supabaseRest.rest.upsert(
            'profiles',
            {
              id: currentUser.id,
              display_name: displayName,
              role_tag: roleTag,
              avatar_emoji: avatarEmoji,
              avatar_color: avatarColor
            },
            'id'
          )
        );

      await Promise.all([
        profileSyncPromise,
        supabaseRest.auth.updateUser({
          data: {
            display_name: displayName,
            role_tag: roleTag,
            avatar_emoji: avatarEmoji,
            avatar_color: avatarColor
          }
        })
      ]);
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

    addToast('อัปเดตโปรไฟล์เรียบร้อย');
  }

  async function logout() {
    stopActiveBoardSync();
    if (currentUser?.isCloud && cloud.configured) {
      await supabaseRest.auth.signOut();
    }
    localStorage.removeItem(LOCAL_SESSION_KEY);
    currentUser = null;
    workspace.boards = [];
    workspace.activeBoardId = null;
    workspace.customThemes = [];
    syncedSnapshots.clear();
    pendingWrites.clear();
    cloud.connected = false;
    cloud.pendingSync = false;
    cloud.lastSyncAt = '';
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
    if (currentUser?.isCloud) await startActiveBoardSync();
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

    if (currentUser.isCloud && cloud.configured) {
      try {
        const data = await supabaseRest.rest.rpc('create_app_board', {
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
        if (!data?.ok) {
          addToast('⚠️ สร้างบอร์ดไม่สำเร็จ: ' + (data?.error || ''));
          return;
        }
      } catch (err) {
        addToast('⚠️ สร้างบอร์ดไม่สำเร็จ: ' + (err?.message || ''));
        return;
      }
    } else {
      saveBoardToLocalStore(newBoard);
    }

    workspace.boards = [...workspace.boards, newBoard];
    syncedSnapshots.set(newBoard.id, extractBoardSnapshot(newBoard));
    await selectBoard(newBoard.id);
    addToast(`สร้างบอร์ด "${newBoard.title}" แล้ว (รหัสเข้าห้อง: ${newBoard.inviteCode})`);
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
    if (currentUser?.isCloud && cloud.configured) {
      await supabaseRest.rest.delete('app_boards', { id: `eq.${boardId}` });
    } else {
      removeBoardFromLocalStore(boardId);
    }
    workspace.boards = workspace.boards.filter((b) => b.id !== boardId);
    if (workspace.boards.length > 0) {
      await selectBoard(workspace.boards[0].id);
    } else {
      stopActiveBoardSync();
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

    if (currentUser.isCloud && cloud.configured) {
      const data = await supabaseRest.rest.rpc('join_board_by_code', {
        p_invite_code: clean,
        p_display_name: currentUser.displayName,
        p_avatar_emoji: currentUser.avatarEmoji,
        p_role_tag: currentUser.roleTag,
        p_avatar_color: currentUser.avatarColor
      });
      if (!data?.ok) throw new Error('ไม่พบบอร์ดที่ตรงกับรหัสเชิญนี้');
      await loadCloudWorkspace();
      await selectBoard(data.board_id);
      addToast(`เข้าร่วมบอร์ด "${data.title}" เรียบร้อย`);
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
    addToast(`เข้าร่วมบอร์ด "${found.title}" เรียบร้อย`);
  }

  async function changeMemberRole(targetUserId, newRole) {
    const board = activeBoard;
    if (!board || currentUserBoardRole !== 'owner') return;
    if (currentUser?.isCloud && cloud.configured) {
      try {
        const data = await supabaseRest.rest.rpc('update_board_member_role', {
          p_board_id: board.id,
          p_target_user_id: targetUserId,
          p_new_role: newRole
        });
        if (!data?.ok) {
          addToast('⚠️ เปลี่ยนสิทธิ์สมาชิกไม่สำเร็จ');
          return;
        }
      } catch {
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

    if (currentUser?.isCloud && cloud.configured) {
      await supabaseRest.rest.delete('app_board_members', {
        board_id: `eq.${board.id}`,
        user_id: `eq.${targetUserId}`
      });
    }
    board.members = (board.members || []).filter((m) => m.userId !== targetUserId);
    if (!currentUser?.isCloud) saveBoardToLocalStore(board);

    if (isSelf) {
      workspace.boards = workspace.boards.filter((b) => b.id !== board.id);
      workspace.activeBoardId = workspace.boards[0]?.id || null;
      ui.membersModalOpen = false;
      savePrefs();
      if (activeBoard && currentUser?.isCloud) await startActiveBoardSync();
      else stopActiveBoardSync();
      syncBodyTheme();
      addToast(`ออกจากบอร์ด "${board.title}" แล้ว`);
    } else {
      addToast('ลบสมาชิกออกจากบอร์ดแล้ว');
    }
  }

  async function setAllNonOwnerRole(newRole) {
    const board = activeBoard;
    if (!board || currentUserBoardRole !== 'owner') return;
    const targets = (board.members || []).filter((m) => m.role !== 'owner' && m.role !== newRole);
    if (targets.length === 0) {
      addToast(newRole === 'viewer' ? 'สมาชิกทุกคนอยู่ในโหมดดูอย่างเดียวแล้ว' : 'สมาชิกทุกคนสามารถแก้ไขได้แล้ว');
      return;
    }
    for (const m of targets) {
      if (currentUser?.isCloud && cloud.configured) {
        try {
          await supabaseRest.rest.rpc('update_board_member_role', {
            p_board_id: board.id,
            p_target_user_id: m.userId,
            p_new_role: newRole
          });
        } catch {}
      }
      m.role = newRole;
    }
    if (!currentUser?.isCloud) saveBoardToLocalStore(board);
    addToast(
      newRole === 'viewer'
        ? 'ล็อกบอร์ดชั่วคราวแล้ว — นักศึกษาอยู่ในโหมดดูอย่างเดียว'
        : 'ปลดล็อกบอร์ดแล้ว — นักศึกษาแก้ไขและแปะโน้ตได้'
    );
  }

  function toggleProjectorMode() {
    workspace.projectorMode = !workspace.projectorMode;
    if (workspace.projectorMode) {
      workspace.sidebarCollapsed = true;
      mobileSidebarOpen = false;
    }
    savePrefs();
  }

  function toggleCardVote(cardId) {
    if (!activeBoard || !currentUser || !canEditActiveBoard) return;
    const card = activeBoard.cards.find((c) => c.id === cardId);
    if (!card) return;
    if (!Array.isArray(card.votes)) card.votes = [];
    const uidSelf = currentUser.id;
    const exists = card.votes.includes(uidSelf);
    if (exists) {
      card.votes = card.votes.filter((id) => id !== uidSelf);
    } else {
      card.votes = [...card.votes, uidSelf];
    }
    persistActiveBoard(`${exists ? 'ยกเลิกถูกใจ' : 'ถูกใจ'} "${card.title}"`);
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
    const act = oldColId !== targetColId && targetCol ? `ย้าย "${card.title}" → ${targetCol.title}` : `จัดลำดับ "${card.title}"`;
    persistActiveBoard(act);
    if (oldColId !== targetColId && targetCol) addToast(`ย้ายไป "${targetCol.title}" แล้ว`);
  }

  function addCard(payload) {
    if (!activeBoard || !canEditActiveBoard) return;
    activeBoard.cards.push({
      id: uid('card'),
      rotation: randomRotation(),
      createdBy: currentUser?.displayName || 'User',
      createdByRole: currentUser?.roleTag || '',
      votes: [],
      feedback: '',
      ...payload
    });
    persistActiveBoard(`แปะโน้ตใหม่: "${payload.title}"`);
    addToast('แปะโน้ตใหม่เรียบร้อย');
  }

  function updateCard(cardId, payload) {
    if (!activeBoard || !canEditActiveBoard) return;
    const card = activeBoard.cards.find((c) => c.id === cardId);
    if (!card) return;
    Object.assign(card, payload);
    persistActiveBoard(`แก้ไข "${card.title}"`);
    addToast('บันทึกการแก้ไขแล้ว');
  }

  function deleteCard(cardId) {
    if (!activeBoard || !canEditActiveBoard) return;
    const target = activeBoard.cards.find((c) => c.id === cardId);
    if (!target) return;
    activeBoard.cards = activeBoard.cards.filter((c) => c.id !== cardId);
    persistActiveBoard(`ลบโน้ต "${target.title}"`);
    addToast('ลบโน้ตแล้ว');
  }

  function duplicateCard(cardId) {
    if (!activeBoard || !canEditActiveBoard) return;
    const orig = activeBoard.cards.find((c) => c.id === cardId);
    if (!orig) return;
    const copy = deepClone(orig);
    copy.id = uid('card');
    copy.title = orig.title + ' (สำเนา)';
    copy.pinned = false;
    copy.votes = [];
    copy.rotation = randomRotation();
    copy.updatedAt = todayIso();
    activeBoard.cards.push(copy);
    persistActiveBoard(`ทำสำเนา "${orig.title}"`);
    addToast('ทำสำเนาโน้ตแล้ว');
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
    addToast(`ใช้ธีม "${getThemeById(themeId).name}" แล้ว`);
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

    if (currentUser.isCloud && cloud.configured) {
      await supabaseRest.rest.upsert(
        'app_custom_themes',
        {
          id: newTheme.id,
          owner_id: currentUser.id,
          owner_name: currentUser.displayName,
          name: newTheme.name,
          config: newTheme.config,
          is_shared: newTheme.isShared
        },
        'id'
      );
    } else {
      const all = readJson(LOCAL_THEMES_KEY, []);
      all.push(newTheme);
      writeJson(LOCAL_THEMES_KEY, all);
    }

    if (activeBoard && canEditActiveBoard) {
      persistActiveBoard(`สร้างและใช้ธีมใหม่ "${newTheme.emoji} ${newTheme.name}"`);
    }
    syncBodyTheme();
    addToast(`บันทึกธีม "${newTheme.name}" เรียบร้อย`);
  }

  async function deleteCustomTheme(themeId) {
    workspace.customThemes = (workspace.customThemes || []).filter((t) => t.id !== themeId);
    workspace.boards.forEach((b) => { if (b.themeId === themeId) b.themeId = 'liquid-aurora'; });
    if (currentUser?.isCloud && cloud.configured) {
      await supabaseRest.rest.delete('app_custom_themes', { id: `eq.${themeId}` });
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
    addToast('ล้างโน้ตทั้งหมดแล้ว');
  }

  function importBoardData(parsed) {
    if (!activeBoard || !canEditActiveBoard || !Array.isArray(parsed?.columns) || !Array.isArray(parsed?.cards)) {
      throw new Error('ไฟล์ JSON ไม่ถูกต้อง');
    }
    activeBoard.columns = parsed.columns;
    activeBoard.cards = parsed.cards;
    if (parsed.title || parsed.boardTitle) activeBoard.title = parsed.title || parsed.boardTitle;
    persistActiveBoard('นำเข้าบอร์ดจากไฟล์ JSON');
    addToast('นำเข้าบอร์ดจาก JSON สำเร็จ');
  }

  async function bootstrap() {
    // Capture ?join=CODE invite parameter (or restore after OAuth redirect)
    const params = new URLSearchParams(window.location.search);
    const joinParam = params.get('join');
    if (joinParam && joinParam.trim()) {
      pendingInviteCode = joinParam.trim().toUpperCase();
    } else {
      try {
        const savedJoin = sessionStorage.getItem(PENDING_JOIN_KEY);
        if (savedJoin) {
          pendingInviteCode = savedJoin.trim().toUpperCase();
          sessionStorage.removeItem(PENDING_JOIN_KEY);
        }
      } catch {}
    }

    initCloudClient();

    if (cloud.configured) {
      // Clear any leftover local session from before cloud env was configured
      localStorage.removeItem(LOCAL_SESSION_KEY);

      const cb = supabaseRest.auth.consumeUrlCallback();
      if (cb?.error) {
        authNotice = cb.error;
      } else if (cb?.type === 'recovery' && cb.session) {
        authRecoveryMode = true;
        syncBodyTheme();
        ready = true;
        return;
      }

      try {
        const session = await supabaseRest.auth.getSession();
        if (session?.user) {
          const user = await hydrateSupabaseProfile(session.user);
          await enterWorkspace(user);
          if (cb?.type === 'signup') {
            addToast(`ยืนยันอีเมลสำเร็จ! ยินดีต้อนรับ ${user.avatarEmoji} ${user.displayName} 🎉`);
          }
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
    get authRecoveryMode() { return authRecoveryMode; },
    get authNotice() { return authNotice; },
    clearAuthNotice: () => { authNotice = ''; },
    get workspace() { return workspace; },
    get activeBoard() { return activeBoard; },
    get activeBoardMembers() { return activeBoardMembers; },
    get currentUserBoardRole() { return currentUserBoardRole; },
    get canEditActiveBoard() { return canEditActiveBoard; },
    get isCurrentUserInstructor() { return isCurrentUserInstructor; },
    get nonOwnerMembers() { return nonOwnerMembers; },
    get allNonOwnersLocked() { return allNonOwnersLocked; },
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
    syncNow,
    addToast,
    requestConfirm,
    resolveConfirm,
    toggleProjectorMode,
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
    loginWithOAuth,
    register,
    resendConfirmationEmail,
    requestPasswordReset,
    completePasswordReset,
    cancelPasswordReset,
    updateProfile,
    logout,

    selectBoard,
    createBoard,
    updateBoardMeta,
    deleteBoard,
    joinBoardByCode,
    changeMemberRole,
    setAllNonOwnerRole,
    removeMember,

    moveCard,
    toggleCardVote,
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
