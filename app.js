(function () {
  "use strict";

  const WORKSPACE_KEY = "rrc_studio_workspace_v5";
  const LOCAL_USERS_KEY = "rrc_studio_users_v1";
  const LOCAL_SESSION_KEY = "rrc_studio_session_v1";
  const CLOUD_CFG_KEY = "rrc_studio_cloud_cfg_v1";
  const CLIENT_SESSION_ID = "cli-" + Math.random().toString(36).slice(2, 10);

  const NOTE_COLORS = [
    { id: "yellow", label: "เหลือง" },
    { id: "pink", label: "ชมพู" },
    { id: "mint", label: "เขียวมิ้นต์" },
    { id: "sky", label: "ฟ้า" },
    { id: "lavender", label: "ม่วงลาเวนเดอร์" },
    { id: "peach", label: "พีช" }
  ];

  const OWNER_META = {
    por: { label: "Por · UX/UI", short: "Por", icon: "🎨", cls: "owner-por" },
    syn: { label: "Syn · Backend/SQL", short: "Syn", icon: "⚙️", cls: "owner-syn" },
    moomin: { label: "Moomin · 3D/Model", short: "Moomin", icon: "🧊", cls: "owner-moomin" }
  };

  const ROLE_TABS = window.RRC_BOARDS_META || [];
  const BUILTIN_THEMES = window.RRC_BUILTIN_THEMES || [];
  const THEME_ENGINE = window.RRC_THEME_ENGINE;

  const QUICK_DEMO_ACCOUNTS = {
    por: { id: "local-por", email: "por@rrc.local", displayName: "Por", roleTag: "UX/UI", avatarEmoji: "🎨", avatarColor: "#ec4899" },
    syn: { id: "local-syn", email: "syn@rrc.local", displayName: "Syn", roleTag: "Backend/SQL", avatarEmoji: "⚙️", avatarColor: "#0ea5e9" },
    moomin: { id: "local-moomin", email: "moomin@rrc.local", displayName: "Moomin", roleTag: "3D/Model", avatarEmoji: "🧊", avatarColor: "#ea580c" }
  };

  // =========================================================================
  // Application State
  // =========================================================================
  let currentUser = null; // { id, email, displayName, roleTag, avatarEmoji, avatarColor, isCloud }
  let workspace = loadLocalWorkspace();
  let cloudCfg = loadCloudCfg();

  let sbClient = null;
  let sbChannel = null;
  let cloudState = {
    configured: false,
    connected: false,
    saving: false,
    onlineActors: [],
    lastError: ""
  };

  let filters = { query: "", category: "all", color: "all" };
  let draggedCardId = null;
  let openComposerColId = null;
  let composerSelectedColor = "yellow";

  let modalState = { cardId: null, view: "read", color: "yellow", pinned: false, checklist: [] };
  let themeBuilderState = { pattern: "dots", tone: "dark", originalThemeId: "studio" };
  let regSelectedRole = { roleTag: "UX/UI", avatarEmoji: "🎨", avatarColor: "#ec4899" };

  // =========================================================================
  // DOM References
  // =========================================================================
  const $ = (id) => document.getElementById(id);
  const els = {
    // Auth Screen
    authScreen: $("authScreen"),
    authCloudText: $("authCloudText"),
    authOpenCloudBtn: $("authOpenCloudBtn"),
    authErrorBox: $("authErrorBox"),
    loginForm: $("loginForm"),
    loginEmailInput: $("loginEmailInput"),
    loginPassInput: $("loginPassInput"),
    loginSubmitBtn: $("loginSubmitBtn"),
    quickDemoBox: $("quickDemoBox"),
    registerForm: $("registerForm"),
    regNameInput: $("regNameInput"),
    regRolePresets: $("regRolePresets"),
    regEmailInput: $("regEmailInput"),
    regPassInput: $("regPassInput"),
    regSubmitBtn: $("regSubmitBtn"),

    // App Shell & Sidebar
    appShell: $("appShell"),
    sidebarOverlay: $("sidebarOverlay"),
    appSidebar: $("appSidebar"),
    sidebarToggleBtn: $("sidebarToggleBtn"),
    sidebarCloseBtn: $("sidebarCloseBtn"),
    userAvatarEl: $("userAvatarEl"),
    userDisplayName: $("userDisplayName"),
    userRoleTag: $("userRoleTag"),
    userModeLabel: $("userModeLabel"),
    sidebarBoardList: $("sidebarBoardList"),
    sidebarQuickAddBoard: $("sidebarQuickAddBoard"),
    openCreateBoardBtn: $("openCreateBoardBtn"),
    openJoinBoardBtn: $("openJoinBoardBtn"),
    sidebarThemeStudioBtn: $("sidebarThemeStudioBtn"),
    sidebarMembersBtn: $("sidebarMembersBtn"),
    sidebarActivityBtn: $("sidebarActivityBtn"),
    sidebarCloudBtn: $("sidebarCloudBtn"),
    logoutBtn: $("logoutBtn"),

    // Topbar & Board Area
    activeBoardIconBtn: $("activeBoardIconBtn"),
    boardTitle: $("boardTitle"),
    boardSubtitle: $("boardSubtitle"),
    saveStatus: $("saveStatus"),
    presencePill: $("presencePill"),
    progressLabel: $("progressLabel"),
    progressText: $("progressText"),
    progressFill: $("progressFill"),
    topThemeStudioBtn: $("topThemeStudioBtn"),
    topShareBtn: $("topShareBtn"),
    openNewCardBtn: $("openNewCardBtn"),
    toolsDropdown: $("toolsDropdown"),
    toolsMenuBtn: $("toolsMenuBtn"),
    editCurrentBoardBtn: $("editCurrentBoardBtn"),
    openActivityBtn: $("openActivityBtn"),
    openSyncModalBtn: $("openSyncModalBtn"),
    exportJsonBtn: $("exportJsonBtn"),
    importJsonBtn: $("importJsonBtn"),
    importFileInput: $("importFileInput"),
    resetDefaultBtn: $("resetDefaultBtn"),
    clearBoardBtn: $("clearBoardBtn"),

    roleSwitcherBar: $("roleSwitcherBar"),
    boardTabs: $("boardTabs"),
    boardRoleBanner: $("boardRoleBanner"),
    searchInput: $("searchInput"),
    categoryFilters: $("categoryFilters"),
    colorFilters: $("colorFilters"),
    compactToggleBtn: $("compactToggleBtn"),
    clearFiltersBtn: $("clearFiltersBtn"),
    boardColumns: $("boardColumns"),

    // Card Modal
    cardModalBackdrop: $("cardModalBackdrop"),
    cardModal: $("cardModal"),
    modalHeading: $("modalHeading"),
    modalColorPicker: $("modalColorPicker"),
    modalModeToggleBtn: $("modalModeToggleBtn"),
    modalPinBtn: $("modalPinBtn"),
    modalDuplicateBtn: $("modalDuplicateBtn"),
    modalCloseBtn: $("modalCloseBtn"),
    cardDetailView: $("cardDetailView"),
    detailMetaStrip: $("detailMetaStrip"),
    detailTitle: $("detailTitle"),
    detailResourceRow: $("detailResourceRow"),
    detailRolesGrid: $("detailRolesGrid"),
    detailDescription: $("detailDescription"),
    detailSpecsGrid: $("detailSpecsGrid"),
    detailChecklistSummary: $("detailChecklistSummary"),
    detailChecklistFill: $("detailChecklistFill"),
    detailChecklistItems: $("detailChecklistItems"),
    detailQuickMoveSelect: $("detailQuickMoveSelect"),
    detailEditBtn: $("detailEditBtn"),
    detailCloseBtn: $("detailCloseBtn"),
    cardForm: $("cardForm"),
    modalCancelBtn: $("modalCancelBtn"),
    modalDeleteBtn: $("modalDeleteBtn"),
    cardIdInput: $("cardIdInput"),
    cardTitleInput: $("cardTitleInput"),
    cardOwnerCheckboxes: $("cardOwnerCheckboxes"),
    cardColumnSelect: $("cardColumnSelect"),
    cardCategoryInput: $("cardCategoryInput"),
    categoryDatalist: $("categoryDatalist"),
    cardResourceInput: $("cardResourceInput"),
    cardPrioritySelect: $("cardPrioritySelect"),
    cardDateInput: $("cardDateInput"),
    cardPorRoleInput: $("cardPorRoleInput"),
    cardSynRoleInput: $("cardSynRoleInput"),
    cardMoominRoleInput: $("cardMoominRoleInput"),
    cardCommandsInput: $("cardCommandsInput"),
    cardDatabaseInput: $("cardDatabaseInput"),
    cardPerfInput: $("cardPerfInput"),
    cardExportsInput: $("cardExportsInput"),
    cardDescInput: $("cardDescInput"),
    modalChecklistSummary: $("modalChecklistSummary"),
    modalChecklistFill: $("modalChecklistFill"),
    modalChecklistItems: $("modalChecklistItems"),
    newChecklistInput: $("newChecklistInput"),
    addChecklistBtn: $("addChecklistBtn"),

    // Board Create/Edit Modal
    boardModalBackdrop: $("boardModalBackdrop"),
    boardModalTitle: $("boardModalTitle"),
    boardModalClose: $("boardModalClose"),
    boardCancelBtn: $("boardCancelBtn"),
    boardForm: $("boardForm"),
    editBoardIdInput: $("editBoardIdInput"),
    newBoardTitleInput: $("newBoardTitleInput"),
    newBoardSubtitleInput: $("newBoardSubtitleInput"),
    boardEmojiPicker: $("boardEmojiPicker"),
    newBoardIconInput: $("newBoardIconInput"),
    boardTemplateField: $("boardTemplateField"),
    newBoardTemplateSelect: $("newBoardTemplateSelect"),
    newBoardThemeSelect: $("newBoardThemeSelect"),
    newBoardRoleTabsInput: $("newBoardRoleTabsInput"),
    deleteBoardBtn: $("deleteBoardBtn"),

    // Join Board Modal
    joinBoardBackdrop: $("joinBoardBackdrop"),
    joinBoardClose: $("joinBoardClose"),
    joinBoardCancel: $("joinBoardCancel"),
    joinBoardForm: $("joinBoardForm"),
    joinCodeInput: $("joinCodeInput"),

    // Members Modal
    membersModalBackdrop: $("membersModalBackdrop"),
    membersModalClose: $("membersModalClose"),
    shareInviteCodeText: $("shareInviteCodeText"),
    copyInviteCodeBtn: $("copyInviteCodeBtn"),
    membersList: $("membersList"),

    // Theme Studio Drawer
    themeStudioBackdrop: $("themeStudioBackdrop"),
    themeStudioClose: $("themeStudioClose"),
    themeSwatchGrid: $("themeSwatchGrid"),
    customThemeForm: $("customThemeForm"),
    ctIdInput: $("ctIdInput"),
    ctNameInput: $("ctNameInput"),
    ctEmojiInput: $("ctEmojiInput"),
    ctBg1Input: $("ctBg1Input"),
    ctBg2Input: $("ctBg2Input"),
    ctAccentInput: $("ctAccentInput"),
    ctColBgInput: $("ctColBgInput"),
    ctColAlphaInput: $("ctColAlphaInput"),
    ctAlphaVal: $("ctAlphaVal"),
    ctPatternPills: $("ctPatternPills"),
    ctTonePills: $("ctTonePills"),
    ctResetPreviewBtn: $("ctResetPreviewBtn"),

    // Column Modal
    columnModalBackdrop: $("columnModalBackdrop"),
    columnModalTitle: $("columnModalTitle"),
    columnModalClose: $("columnModalClose"),
    columnCancelBtn: $("columnCancelBtn"),
    columnForm: $("columnForm"),
    columnIdInput: $("columnIdInput"),
    columnTitleInput: $("columnTitleInput"),
    columnEmojiInput: $("columnEmojiInput"),
    columnAccentInput: $("columnAccentInput"),

    // Sync Cloud Modal
    syncModalBackdrop: $("syncModalBackdrop"),
    syncModalClose: $("syncModalClose"),
    syncCancelBtn: $("syncCancelBtn"),
    syncStatusBox: $("syncStatusBox"),
    syncForm: $("syncForm"),
    syncUrlInput: $("syncUrlInput"),
    syncKeyInput: $("syncKeyInput"),
    syncDisconnectBtn: $("syncDisconnectBtn"),

    // Activity Modal
    activityModalBackdrop: $("activityModalBackdrop"),
    activityModalClose: $("activityModalClose"),
    activityList: $("activityList"),

    toastContainer: $("toastContainer")
  };

  // =========================================================================
  // Utilities
  // =========================================================================
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function generateInviteCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "RRC-";
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function randomRotation() {
    return Math.round((Math.random() * 2.2 - 1.1) * 10) / 10;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDateShort(iso) {
    if (!iso) return "";
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;
    const months = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
    return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1] || parts[1]}`;
  }

  function formatRelativeTime(isoStr) {
    if (!isoStr) return "";
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoStr).getTime()) / 1000));
    if (diffSec < 15) return "เมื่อสักครู่";
    if (diffSec < 60) return `${diffSec} วิที่แล้ว`;
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins} นาทีที่แล้ว`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} ชม.ที่แล้ว`;
    return `${Math.floor(hrs / 24)} วันที่แล้ว`;
  }

  function hashPasswordLocal(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "h-" + (h >>> 0).toString(16);
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "all 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 2600);
  }

  // =========================================================================
  // Default Workspace & Persistence
  // =========================================================================
  function createDefaultMainBoard() {
    const def = deepClone(window.RRC_DEFAULT_BOARD);
    return {
      id: "rrc-main",
      title: def.boardTitle || "Reruncommu Dev Board",
      subtitle: def.boardSubtitle || "บอร์ด Post-it เจาะลึกครบ 13 หมวด",
      icon: "📌",
      inviteCode: "RRC-MAIN",
      themeId: "studio",
      useRoleTabs: true,
      ownerId: "local-por",
      version: 1,
      columns: def.columns,
      cards: def.cards,
      members: [
        { userId: "local-por", displayName: "Por", role: "owner", roleTag: "UX/UI", avatarEmoji: "🎨" },
        { userId: "local-syn", displayName: "Syn", role: "editor", roleTag: "Backend/SQL", avatarEmoji: "⚙️" },
        { userId: "local-moomin", displayName: "Moomin", role: "editor", roleTag: "3D/Model", avatarEmoji: "🧊" }
      ],
      activities: [
        { actor: "📌 System", action: "โหลดข้อมูลครบ 53 ระบบจาก 13 หมวด Workspace", created_at: new Date().toISOString() }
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
    } catch (e) {}

    return {
      activeBoardId: "rrc-main",
      activeRoleTab: "all",
      compactMode: false,
      sidebarCollapsed: false,
      customThemes: [],
      boards: [createDefaultMainBoard()]
    };
  }

  function saveLocalWorkspace() {
    try {
      localStorage.setItem(WORKSPACE_KEY, JSON.stringify(workspace));
    } catch (e) {}
  }

  function getActiveBoard() {
    let b = workspace.boards.find((x) => x.id === workspace.activeBoardId);
    if (!b && workspace.boards.length > 0) {
      b = workspace.boards[0];
      workspace.activeBoardId = b.id;
    }
    return b;
  }

  function loadCloudCfg() {
    try {
      const raw = localStorage.getItem(CLOUD_CFG_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { url: "", anonKey: "" };
  }

  function getEffectiveCloudConfig() {
    const fileCfg = window.RRC_SUPABASE_CONFIG || {};
    return {
      url: (cloudCfg.url || fileCfg.url || "").trim().replace(/\/+$/, ""),
      anonKey: (cloudCfg.anonKey || fileCfg.anonKey || "").trim()
    };
  }

  function isCloudConfigured() {
    const c = getEffectiveCloudConfig();
    return !!(c.url && c.anonKey);
  }

  // =========================================================================
  // Theme Management
  // =========================================================================
  function getAllThemes() {
    return [...BUILTIN_THEMES, ...(workspace.customThemes || [])];
  }

  function getThemeById(themeId) {
    return getAllThemes().find((t) => t.id === themeId) || BUILTIN_THEMES[0];
  }

  function applyActiveBoardTheme() {
    const board = getActiveBoard();
    const theme = getThemeById(board ? board.themeId : "studio");
    if (theme && THEME_ENGINE) {
      THEME_ENGINE.applyThemeConfig(theme.config, theme.id);
    }
  }

  function populateThemeSelect(selectEl, selectedId) {
    const all = getAllThemes();
    selectEl.innerHTML = all
      .map((t) => `<option value="${escapeHtml(t.id)}" ${t.id === selectedId ? "selected" : ""}>${escapeHtml(t.emoji || "🎨")} ${escapeHtml(t.name)}${t.builtin ? "" : " (กำหนดเอง)"}</option>`)
      .join("");
  }

  // =========================================================================
  // Authentication (Local Accounts + Supabase Auth)
  // =========================================================================
  function loadLocalUsers() {
    try {
      const raw = localStorage.getItem(LOCAL_USERS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [];
  }

  function saveLocalUsers(users) {
    try {
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
    } catch (e) {}
  }

  function setAuthError(msg) {
    if (!msg) {
      els.authErrorBox.classList.add("hidden");
      els.authErrorBox.textContent = "";
    } else {
      els.authErrorBox.textContent = msg;
      els.authErrorBox.classList.remove("hidden");
    }
  }

  function updateAuthCloudBanner() {
    if (isCloudConfigured()) {
      els.authCloudText.textContent = "🟢 เชื่อมต่อ Supabase Cloud แล้ว — สมัคร/ล็อกอินเพื่อซิงค์กับทีมแบบ Real-time";
      els.quickDemoBox.classList.add("hidden");
    } else {
      els.authCloudText.textContent = "💾 โหมดบัญชีในเครื่อง (Local) — หรือเชื่อมต่อ Supabase เพื่อซิงค์ข้ามเครื่อง";
      els.quickDemoBox.classList.remove("hidden");
    }
  }

  function showAuthScreen() {
    els.appShell.classList.add("hidden");
    els.authScreen.classList.remove("hidden");
    els.loginForm.reset();
    els.registerForm.reset();
    document.querySelectorAll("[data-auth-tab]").forEach((b) => b.classList.toggle("active", b.dataset.authTab === "login"));
    els.loginForm.classList.remove("hidden");
    els.registerForm.classList.add("hidden");
    updateAuthCloudBanner();
    setAuthError("");
    THEME_ENGINE.applyThemeConfig(BUILTIN_THEMES[0].config, "studio");
  }

  async function enterWorkspaceWithUser(user) {
    currentUser = user;
    els.authScreen.classList.add("hidden");
    els.appShell.classList.remove("hidden");

    // Ensure user appears in local main board members
    const active = getActiveBoard();
    if (active && !user.isCloud) {
      if (!Array.isArray(active.members)) active.members = [];
      if (!active.members.some((m) => m.userId === user.id)) {
        active.members.push({
          userId: user.id,
          displayName: user.displayName,
          role: "editor",
          roleTag: user.roleTag,
          avatarEmoji: user.avatarEmoji
        });
        saveLocalWorkspace();
      }
    }

    if (user.isCloud && sbClient) {
      await loadCloudWorkspaceForUser();
    }

    renderAll();
    updateSyncBadgeUI();
  }

  async function handleLocalQuickLogin(presetKey) {
    const preset = QUICK_DEMO_ACCOUNTS[presetKey];
    if (!preset) return;
    const sessionUser = { ...preset, isCloud: false };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionUser));
    await enterWorkspaceWithUser(sessionUser);
    showToast(`ยินดีต้อนรับ ${preset.avatarEmoji} ${preset.displayName}!`);
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setAuthError("");
    const emailOrUser = els.loginEmailInput.value.trim();
    const pass = els.loginPassInput.value;

    if (isCloudConfigured() && sbClient) {
      els.loginSubmitBtn.disabled = true;
      els.loginSubmitBtn.textContent = "กำลังเข้าสู่ระบบ...";
      try {
        const { data, error } = await sbClient.auth.signInWithPassword({ email: emailOrUser, password: pass });
        if (error) throw error;
        const user = await hydrateSupabaseProfile(data.user);
        await enterWorkspaceWithUser(user);
        showToast(`เข้าสู่ระบบ Cloud สำเร็จ! ยินดีต้อนรับ ${user.displayName} 🟢`);
      } catch (err) {
        setAuthError(err && err.message ? err.message : "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      } finally {
        els.loginSubmitBtn.disabled = false;
        els.loginSubmitBtn.textContent = "🔐 เข้าสู่ระบบ";
      }
      return;
    }

    // Local login
    const users = loadLocalUsers();
    const lower = emailOrUser.toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === lower || u.displayName.toLowerCase() === lower);
    if (!found || found.passHash !== hashPasswordLocal(pass)) {
      setAuthError("ไม่พบบัญชีหรือรหัสผ่านไม่ถูกต้อง (ลองสมัครสมาชิกใหม่ หรือใช้ปุ่มเข้าใช้งานด่วนด้านล่าง)");
      return;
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
    await enterWorkspaceWithUser(sessionUser);
    showToast(`เข้าสู่ระบบแล้ว — สวัสดี ${sessionUser.avatarEmoji} ${sessionUser.displayName}`);
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setAuthError("");
    const displayName = els.regNameInput.value.trim();
    const email = els.regEmailInput.value.trim();
    const pass = els.regPassInput.value;

    if (!displayName || !email || pass.length < 6) {
      setAuthError("กรุณากรอกข้อมูลให้ครบและตั้งรหัสผ่านอย่างน้อย 6 ตัวอักษร");
      return;
    }

    if (isCloudConfigured() && sbClient) {
      els.regSubmitBtn.disabled = true;
      els.regSubmitBtn.textContent = "กำลังสร้างบัญชี...";
      try {
        const { data, error } = await sbClient.auth.signUp({
          email,
          password: pass,
          options: {
            data: {
              display_name: displayName,
              role_tag: regSelectedRole.roleTag,
              avatar_emoji: regSelectedRole.avatarEmoji,
              avatar_color: regSelectedRole.avatarColor
            }
          }
        });
        if (error) throw error;
        if (!data.session) {
          setAuthError("สมัครสำเร็จ! กรุณายืนยันอีเมลในกล่องจดหมายของคุณ (หรือปิด Confirm Email ใน Supabase Auth แล้วล็อกอิน)");
          return;
        }
        await sbClient.from("profiles").upsert({
          id: data.user.id,
          display_name: displayName,
          role_tag: regSelectedRole.roleTag,
          avatar_emoji: regSelectedRole.avatarEmoji,
          avatar_color: regSelectedRole.avatarColor
        });
        const user = await hydrateSupabaseProfile(data.user);
        await enterWorkspaceWithUser(user);
        showToast(`สร้างบัญชี Cloud สำเร็จ! ยินดีต้อนรับ ${displayName} ✨`);
      } catch (err) {
        setAuthError(err && err.message ? err.message : "สมัครสมาชิกไม่สำเร็จ");
      } finally {
        els.regSubmitBtn.disabled = false;
        els.regSubmitBtn.textContent = "✨ สมัครสมาชิก & เริ่มใช้งาน";
      }
      return;
    }

    // Local registration
    const users = loadLocalUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      setAuthError("อีเมลนี้ถูกสมัครใช้งานไว้แล้ว กรุณาเข้าสู่ระบบ");
      return;
    }

    const newUser = {
      id: uid("usr"),
      email,
      displayName,
      roleTag: regSelectedRole.roleTag,
      avatarEmoji: regSelectedRole.avatarEmoji,
      avatarColor: regSelectedRole.avatarColor,
      passHash: hashPasswordLocal(pass)
    };
    users.push(newUser);
    saveLocalUsers(users);

    const sessionUser = {
      id: newUser.id,
      email: newUser.email,
      displayName: newUser.displayName,
      roleTag: newUser.roleTag,
      avatarEmoji: newUser.avatarEmoji,
      avatarColor: newUser.avatarColor,
      isCloud: false
    };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionUser));
    await enterWorkspaceWithUser(sessionUser);
    showToast(`สมัครสมาชิกสำเร็จ! ยินดีต้อนรับ ${newUser.avatarEmoji} ${newUser.displayName}`);
  }

  async function handleLogout() {
    if (sbChannel && sbClient) {
      try { await sbClient.removeChannel(sbChannel); } catch (e) {}
      sbChannel = null;
    }
    if (currentUser && currentUser.isCloud && sbClient) {
      try { await sbClient.auth.signOut(); } catch (e) {}
    }
    localStorage.removeItem(LOCAL_SESSION_KEY);
    currentUser = null;
    cloudState.connected = false;
    cloudState.onlineActors = [];
    showAuthScreen();
    showToast("ออกจากระบบเรียบร้อยแล้ว");
  }

  // =========================================================================
  // Supabase Cloud Integration (Auth + Multi-Board + Custom Themes + Realtime)
  // =========================================================================
  function initSupabaseClient() {
    const cfg = getEffectiveCloudConfig();
    cloudState.configured = !!(cfg.url && cfg.anonKey);
    cloudState.lastError = "";

    if (!cloudState.configured) {
      sbClient = null;
      return false;
    }

    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      cloudState.lastError = "ไม่สามารถโหลด Supabase SDK";
      return false;
    }

    sbClient = window.supabase.createClient(cfg.url, cfg.anonKey, {
      realtime: { params: { eventsPerSecond: 10 } }
    });
    return true;
  }

  async function hydrateSupabaseProfile(authUser) {
    const meta = authUser.user_metadata || {};
    let prof = null;
    try {
      const { data } = await sbClient.from("profiles").select("*").eq("id", authUser.id).maybeSingle();
      prof = data;
    } catch (e) {}

    return {
      id: authUser.id,
      email: authUser.email,
      displayName: (prof && prof.display_name) || meta.display_name || (authUser.email || "Member").split("@")[0],
      roleTag: (prof && prof.role_tag) || meta.role_tag || "Member",
      avatarEmoji: (prof && prof.avatar_emoji) || meta.avatar_emoji || "✨",
      avatarColor: (prof && prof.avatar_color) || meta.avatar_color || "#2563eb",
      isCloud: true
    };
  }

  async function loadCloudWorkspaceForUser() {
    if (!sbClient || !currentUser || !currentUser.isCloud) return;
    try {
      // Load boards user belongs to
      const { data: rows, error } = await sbClient.from("app_boards").select("*").order("created_at", { ascending: true });
      if (error) throw error;

      if (rows && rows.length > 0) {
        workspace.boards = rows.map(cloudRowToBoard);
        if (!workspace.boards.some((b) => b.id === workspace.activeBoardId)) {
          workspace.activeBoardId = workspace.boards[0].id;
        }
      } else {
        // First user on fresh Supabase project → seed Reruncommu Dev Board automatically!
        const defBoard = createDefaultMainBoard();
        defBoard.ownerId = currentUser.id;
        const res = await sbClient.rpc("create_app_board", {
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
        if (res.data && res.data.ok) {
          workspace.boards = [defBoard];
          workspace.activeBoardId = defBoard.id;
        }
      }

      // Load shared & personal custom themes
      const { data: themes } = await sbClient.from("app_custom_themes").select("*").order("created_at", { ascending: true });
      if (Array.isArray(themes)) {
        workspace.customThemes = themes.map((t) => ({
          id: t.id,
          name: t.name,
          emoji: (t.config && t.config.emoji) || "🎨",
          ownerId: t.owner_id,
          ownerName: t.owner_name,
          builtin: false,
          config: t.config
        }));
      }

      saveLocalWorkspace();
      await subscribeActiveCloudBoard();
    } catch (err) {
      cloudState.lastError = err && err.message ? err.message : "โหลดข้อมูล Cloud ไม่สำเร็จ";
      showToast("⚠️ " + cloudState.lastError);
    }
  }

  function cloudRowToBoard(row) {
    const d = row.data || {};
    return {
      id: row.id,
      title: row.title,
      subtitle: row.subtitle || "",
      icon: row.icon || "📌",
      inviteCode: row.invite_code || "RRC-TEAM",
      themeId: row.theme_id || "studio",
      useRoleTabs: !!row.use_role_tabs,
      ownerId: row.owner_id,
      version: Number(row.version || 1),
      columns: Array.isArray(d.columns) ? d.columns : [],
      cards: Array.isArray(d.cards) ? d.cards : [],
      members: [],
      activities: []
    };
  }

  async function subscribeActiveCloudBoard() {
    if (!sbClient || !currentUser || !currentUser.isCloud) return;
    const board = getActiveBoard();
    if (!board) return;

    if (sbChannel) {
      try { await sbClient.removeChannel(sbChannel); } catch (e) {}
      sbChannel = null;
    }

    // Load members & activities for active board
    try {
      const [mRes, aRes] = await Promise.all([
        sbClient.from("app_board_members").select("*").eq("board_id", board.id),
        sbClient.from("app_board_activity").select("*").eq("board_id", board.id).order("created_at", { ascending: false }).limit(50)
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
    } catch (e) {}

    sbChannel = sbClient.channel(`app-board-${board.id}`, {
      config: { presence: { key: CLIENT_SESSION_ID } }
    });

    sbChannel
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "app_boards", filter: `id=eq.${board.id}` },
        (payload) => {
          const next = payload.new;
          if (!next) return;
          const nextVer = Number(next.version || 0);
          if (nextVer <= (board.version || 0)) return;

          board.version = nextVer;
          board.title = next.title;
          board.subtitle = next.subtitle || "";
          board.icon = next.icon || "📌";
          board.themeId = next.theme_id || board.themeId;
          board.useRoleTabs = !!next.use_role_tabs;
          if (next.data) {
            board.columns = next.data.columns || board.columns;
            board.cards = next.data.cards || board.cards;
          }
          saveLocalWorkspace();
          renderAll();
          if (!els.cardModalBackdrop.classList.contains("hidden") && modalState.view === "read" && modalState.cardId) {
            const c = board.cards.find((x) => x.id === modalState.cardId);
            if (c) renderDetailReader(c);
          }
          showToast(`⚡ ${next.updated_by || "เพื่อนร่วมทีม"}: ${next.last_action || "อัปเดตบอร์ด"}`);
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "app_board_activity", filter: `board_id=eq.${board.id}` },
        (payload) => {
          if (payload.new) {
            board.activities = [payload.new, ...(board.activities || [])].slice(0, 60);
            renderActivityList();
          }
        }
      )
      .on("presence", { event: "sync" }, () => {
        const pState = sbChannel.presenceState();
        const names = [];
        Object.values(pState).forEach((entries) => {
          entries.forEach((en) => { if (en && en.actor) names.push(en.actor); });
        });
        cloudState.onlineActors = names;
        updateSyncBadgeUI();
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          cloudState.connected = true;
          cloudState.lastError = "";
          await sbChannel.track({
            actor: `${currentUser.avatarEmoji} ${currentUser.displayName}`,
            onlineAt: new Date().toISOString()
          });
          updateSyncBadgeUI();
        }
      });
  }

  let cloudPushChain = Promise.resolve();
  function saveActiveBoard(actionLabel, localOnly) {
    const board = getActiveBoard();
    if (!board) return;

    const actorName = currentUser ? `${currentUser.avatarEmoji} ${currentUser.displayName}` : "Member";

    if (!localOnly && actionLabel) {
      if (!Array.isArray(board.activities)) board.activities = [];
      board.activities.unshift({ actor: actorName, action: actionLabel, created_at: new Date().toISOString() });
      board.activities = board.activities.slice(0, 60);
    }

    saveLocalWorkspace();

    if (localOnly || !currentUser || !currentUser.isCloud || !sbClient) {
      updateSyncBadgeUI();
      return;
    }

    cloudPushChain = cloudPushChain.then(async () => {
      cloudState.saving = true;
      updateSyncBadgeUI();
      try {
        const { data, error } = await sbClient.rpc("save_app_board", {
          p_board_id: board.id,
          p_title: board.title,
          p_subtitle: board.subtitle || "",
          p_icon: board.icon || "📌",
          p_theme_id: board.themeId || "studio",
          p_use_role_tabs: !!board.useRoleTabs,
          p_data: { columns: board.columns, cards: board.cards },
          p_expected_version: board.version || 1,
          p_actor: actorName,
          p_action: actionLabel || "อัปเดตบอร์ด"
        });
        if (error) throw error;
        if (data && data.ok) {
          board.version = Number(data.version || board.version + 1);
          cloudState.lastError = "";
        } else if (data && data.error === "VERSION_CONFLICT" && data.board) {
          const fresh = cloudRowToBoard(data.board);
          Object.assign(board, fresh, { members: board.members, activities: board.activities });
          saveLocalWorkspace();
          renderAll();
          showToast(`⚠️ ${data.updated_by || "เพื่อนร่วมทีม"} เพิ่งอัปเดต โหลดเวอร์ชันล่าสุดให้แล้ว`);
        } else if (data && data.error === "FORBIDDEN") {
          showToast("🔒 บัญชีของคุณมีสิทธิ์ดูอย่างเดียวในบอร์ดนี้");
        }
      } catch (err) {
        cloudState.lastError = err && err.message ? err.message : "ซิงค์ไม่สำเร็จ";
        showToast("⚠️ บันทึกขึ้น Cloud ไม่สำเร็จ");
      } finally {
        cloudState.saving = false;
        updateSyncBadgeUI();
      }
    });
  }

  // =========================================================================
  // Board & Card Helpers
  // =========================================================================
  function getCardOwners(card) {
    if (Array.isArray(card.owners) && card.owners.length > 0) {
      const valid = card.owners.filter((o) => OWNER_META[o]);
      if (valid.length > 0) return valid;
    }
    if (card.owner === "coop") return ["por", "syn"];
    if (card.owner && OWNER_META[card.owner]) return [card.owner];
    return ["por", "syn"];
  }

  function renderOwnerBadgesHtml(owners, compact) {
    return owners
      .map((key) => {
        const m = OWNER_META[key];
        if (!m) return "";
        const text = compact && owners.length > 1 ? m.short : m.label;
        return `<span class="owner-badge ${m.cls}">${m.icon} ${escapeHtml(text)}</span>`;
      })
      .join("");
  }

  function cardBelongsToRoleTab(card, tabId, useRoleTabs) {
    if (!useRoleTabs || tabId === "all") return true;
    const owners = getCardOwners(card);
    if (tabId === "coop") return owners.length > 1;
    if (OWNER_META[tabId]) return owners.includes(tabId);
    return true;
  }

  function getVisibleRoleCards(tabId) {
    const board = getActiveBoard();
    if (!board) return [];
    const target = tabId !== undefined ? tabId : workspace.activeRoleTab;
    return board.cards.filter((c) => cardBelongsToRoleTab(c, target, board.useRoleTabs));
  }

  function getDoneColumnId(board) {
    const b = board || getActiveBoard();
    if (!b || !b.columns.length) return null;
    const explicit = b.columns.find((c) => c.id === "col-done" || /เสร็จ|done|ขึ้นเซิร์ฟ|พร้อม/i.test(c.title));
    return explicit ? explicit.id : b.columns[b.columns.length - 1].id;
  }

  function cardMatchesFilters(card) {
    const board = getActiveBoard();
    if (!cardBelongsToRoleTab(card, workspace.activeRoleTab, board.useRoleTabs)) return false;
    if (filters.category !== "all" && (card.category || "").trim() !== filters.category) return false;
    if (filters.color !== "all" && card.color !== filters.color) return false;
    if (filters.query.trim()) {
      const q = filters.query.trim().toLowerCase();
      const hay = [
        card.title, card.description, card.category, card.resource,
        card.porRole, card.synRole, card.moominRole, card.commands,
        card.database, card.perfSecurity, card.exports, ...getCardOwners(card),
        ...(card.checklist || []).map((i) => i.text)
      ].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function hasActiveFilters() {
    return filters.query.trim() !== "" || filters.category !== "all" || filters.color !== "all";
  }

  // =========================================================================
  // Rendering
  // =========================================================================
  function updateSyncBadgeUI() {
    const btn = els.saveStatus;
    btn.classList.remove("sync-live", "sync-readonly", "sync-offline", "sync-error");

    if (currentUser && currentUser.isCloud && cloudState.configured) {
      if (cloudState.lastError) {
        btn.classList.add("sync-error");
        btn.textContent = "⚠ ซิงค์ขัดข้อง";
      } else if (cloudState.saving) {
        btn.classList.add("sync-live");
        btn.textContent = "☁️ กำลังซิงค์...";
      } else if (cloudState.connected) {
        btn.classList.add("sync-live");
        btn.textContent = "🟢 ซิงค์สด (Cloud)";
      } else {
        btn.classList.add("sync-offline");
        btn.textContent = "⏳ กำลังเชื่อม Cloud...";
      }

      if (cloudState.connected && cloudState.onlineActors.length > 0) {
        const unique = Array.from(new Set(cloudState.onlineActors));
        els.presencePill.classList.remove("hidden");
        els.presencePill.textContent = `👥 ออนไลน์ ${unique.length}: ${unique.slice(0, 3).join(" · ")}${unique.length > 3 ? " ..." : ""}`;
      } else {
        els.presencePill.classList.add("hidden");
      }
    } else {
      btn.classList.add("sync-offline");
      btn.textContent = "💾 โหมด Local (ต่อ Cloud)";
      els.presencePill.classList.add("hidden");
    }
  }

  function renderSidebar() {
    if (currentUser) {
      els.userAvatarEl.textContent = currentUser.avatarEmoji || "✨";
      els.userAvatarEl.style.background = currentUser.avatarColor || "var(--accent-primary)";
      els.userDisplayName.textContent = currentUser.displayName;
      els.userRoleTag.textContent = currentUser.roleTag || "Member";
      els.userModeLabel.textContent = currentUser.isCloud ? "🟢 Supabase Cloud Sync" : "💾 Local Account";
    }

    const activeId = workspace.activeBoardId;
    els.sidebarBoardList.innerHTML = workspace.boards
      .map(
        (b) => `
        <button type="button" class="sidebar-board-item ${b.id === activeId ? "active" : ""}" data-select-board="${escapeHtml(b.id)}">
          <span class="sb-item-left">
            <span>${escapeHtml(b.icon || "📌")}</span>
            <span class="sb-item-title">${escapeHtml(b.title)}</span>
          </span>
          <span class="sb-item-count">${(b.cards || []).length}</span>
        </button>
      `
      )
      .join("");

    els.appShell.classList.toggle("sidebar-collapsed", !!workspace.sidebarCollapsed);
  }

  function renderRoleSwitcher() {
    const board = getActiveBoard();
    if (!board || !board.useRoleTabs) {
      els.roleSwitcherBar.classList.add("hidden");
      return;
    }

    els.roleSwitcherBar.classList.remove("hidden");
    const activeId = workspace.activeRoleTab || "all";
    const activeMeta = ROLE_TABS.find((t) => t.id === activeId) || ROLE_TABS[0];

    els.boardTabs.innerHTML = ROLE_TABS.map((b) => {
      const count = getVisibleRoleCards(b.id).length;
      const active = b.id === activeId ? "active" : "";
      return `
        <button
          type="button"
          class="board-tab ${active}"
          role="tab"
          aria-selected="${b.id === activeId}"
          data-board-switch="${escapeHtml(b.id)}"
          style="--tab-accent: ${escapeHtml(b.accent)}"
        >
          <span>${escapeHtml(b.icon)}</span>
          <span>${escapeHtml(b.shortName)}</span>
          <span class="board-tab-count">${count}</span>
        </button>
      `;
    }).join("");

    if (activeMeta) {
      els.boardRoleBanner.style.setProperty("--banner-accent", activeMeta.accent);
      els.boardRoleBanner.textContent = activeMeta.roleSummary || activeMeta.name;
    }
  }

  function renderHeader() {
    const board = getActiveBoard();
    if (!board) return;

    els.activeBoardIconBtn.textContent = board.icon || "📌";
    if (document.activeElement !== els.boardTitle) {
      els.boardTitle.textContent = board.title || "Untitled Board";
    }
    els.boardSubtitle.textContent = board.subtitle || `รหัสเชิญทีม: ${board.inviteCode || "RRC-TEAM"}`;

    const visibleCards = getVisibleRoleCards();
    const total = visibleCards.length;
    const doneColId = getDoneColumnId(board);
    const doneCount = doneColId ? visibleCards.filter((c) => c.columnId === doneColId).length : 0;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

    const activeMeta = board.useRoleTabs ? ROLE_TABS.find((t) => t.id === workspace.activeRoleTab) : null;
    els.progressLabel.textContent = activeMeta && activeMeta.id !== "all" ? activeMeta.shortName : "ความคืบหน้า";
    els.progressText.textContent = `เสร็จแล้ว ${doneCount}/${total} (${pct}%)`;
    els.progressFill.style.width = `${pct}%`;

    // Compact Mode button
    document.body.classList.toggle("compact-mode", !!workspace.compactMode);
    if (els.compactToggleBtn) {
      els.compactToggleBtn.classList.toggle("active", !!workspace.compactMode);
      els.compactToggleBtn.textContent = workspace.compactMode ? "📌 แบบเต็ม" : "📋 แบบย่อ";
    }
  }

  function renderFilters() {
    const visibleCards = getVisibleRoleCards();
    const catSet = new Set();
    visibleCards.forEach((c) => { if (c.category && c.category.trim()) catSet.add(c.category.trim()); });
    const categories = Array.from(catSet).sort((a, b) => a.localeCompare(b));

    if (filters.category !== "all" && !categories.includes(filters.category)) {
      filters.category = "all";
    }

    let catHtml = `<button class="filter-chip ${filters.category === "all" ? "active" : ""}" data-cat="all">ทั้งหมด</button>`;
    categories.forEach((cat) => {
      catHtml += `<button class="filter-chip ${filters.category === cat ? "active" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
    });
    els.categoryFilters.innerHTML = catHtml;

    els.colorFilters.innerHTML = NOTE_COLORS.map((col) => {
      const active = filters.color === col.id ? "active" : "";
      return `<button class="color-dot dot-${col.id} ${active}" data-color-filter="${col.id}" title="กรองสี${col.label}" aria-label="กรองสี${col.label}"></button>`;
    }).join("");

    els.clearFiltersBtn.classList.toggle("hidden", !hasActiveFilters());

    const defaultCats = ["ALL_StartUp", "ESX_Server_Core", "PZ_Dynamic_Core", "PZ_Menu", "PZ_System", "PZ_Cloth", "RRC_Zone", "RRC_Model", "RRC_Map", "Syntax_Combat", "Syntax_Phone", "Syntex_System", "Syntex_Vehicle_Core"];
    const merged = Array.from(new Set([...defaultCats, ...categories]));
    els.categoryDatalist.innerHTML = merged.map((c) => `<option value="${escapeHtml(c)}"></option>`).join("");
  }

  function renderCardHtml(card, doneColId, useRoleTabs) {
    const rot = typeof card.rotation === "number" ? card.rotation : 0;
    const tapeRot = (rot * -1.1).toFixed(1);
    const checklist = Array.isArray(card.checklist) ? card.checklist : [];
    const doneItems = checklist.filter((i) => i.done).length;
    const checkPct = checklist.length ? Math.round((doneItems / checklist.length) * 100) : 0;
    const allDone = checklist.length > 0 && doneItems === checklist.length;
    const isInDoneCol = card.columnId === doneColId;
    const owners = getCardOwners(card);

    let priorityHtml = "";
    if (card.priority === "high") priorityHtml = `<span class="priority-badge priority-high">🔥 ด่วน</span>`;
    else if (card.priority === "low") priorityHtml = `<span class="priority-badge priority-low">🌿 ชิล</span>`;

    let roleFocusHtml = "";
    if (useRoleTabs) {
      if (workspace.activeRoleTab === "por" && card.porRole && !/^ไม่มี/.test(card.porRole.trim())) {
        roleFocusHtml = `<div class="card-role-focus focus-por"><strong>🎨 ฝั่ง Por:</strong> ${escapeHtml(card.porRole)}</div>`;
      } else if (workspace.activeRoleTab === "syn" && card.synRole && !/^ไม่มี/.test(card.synRole.trim())) {
        roleFocusHtml = `<div class="card-role-focus focus-syn"><strong>⚙️ ฝั่ง Syn:</strong> ${escapeHtml(card.synRole)}</div>`;
      } else if (workspace.activeRoleTab === "moomin" && card.moominRole && !/^ไม่มี/.test(card.moominRole.trim())) {
        roleFocusHtml = `<div class="card-role-focus focus-moomin"><strong>🧊 ฝั่ง Moomin:</strong> ${escapeHtml(card.moominRole)}</div>`;
      }
    }

    return `
      <article class="postit-card note-${escapeHtml(card.color || "yellow")} ${card.pinned ? "pinned" : ""}" draggable="true" data-card-id="${escapeHtml(card.id)}" style="--rot: ${rot}deg; --tape-rot: ${tapeRot}deg;">
        <div class="card-top-row">
          <div class="card-badges">
            ${renderOwnerBadgesHtml(owners, true)}
            ${card.category ? `<span class="cat-badge">${escapeHtml(card.category)}</span>` : ""}
            ${priorityHtml}
          </div>
          <div class="card-hover-tools">
            <button type="button" class="mini-btn" data-action="pin" data-card-id="${escapeHtml(card.id)}" title="${card.pinned ? "ถอนหมุด" : "ปักหมุดไว้บนสุด"}">${card.pinned ? "📍" : "📌"}</button>
            <button type="button" class="mini-btn" data-action="edit" data-card-id="${escapeHtml(card.id)}" title="แก้ไขโน้ต">✏️</button>
            <button type="button" class="mini-btn" data-action="delete" data-card-id="${escapeHtml(card.id)}" title="ลบโน้ต">🗑️</button>
          </div>
        </div>
        <h3 class="card-title">${escapeHtml(card.title)}</h3>
        ${roleFocusHtml}
        ${card.description ? `<p class="card-desc">${escapeHtml(card.description)}</p>` : ""}
        ${card.resource ? `<div class="card-resource" title="${escapeHtml(card.resource)}">📁 ${escapeHtml(card.resource)}</div>` : ""}
        ${
          checklist.length > 0
            ? `<div class="card-checklist">
                <div class="card-checklist-row ${allDone ? "all-done" : ""}">
                  <span>☑ รายการย่อย</span><span>${doneItems}/${checklist.length}</span>
                </div>
                <div class="mini-progress-track"><div class="mini-progress-fill" style="width:${checkPct}%"></div></div>
              </div>`
            : ""
        }
        <div class="card-footer">
          <span class="assignee-chip"><span>📖 คลิกดูรายละเอียด</span></span>
          <div class="card-footer-right">
            ${!isInDoneCol && doneColId ? `<button type="button" class="quick-done-btn" data-action="quick-done" data-card-id="${escapeHtml(card.id)}" title="ย้ายไปเสร็จแล้ว">✓ เสร็จ</button>` : ""}
            <span>${escapeHtml(formatDateShort(card.updatedAt))}</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderBoard() {
    const board = getActiveBoard();
    if (!board) return;

    const doneColId = getDoneColumnId(board);
    const frag = document.createDocumentFragment();

    board.columns.forEach((col, colIndex) => {
      const colRoleCards = board.cards.filter((c) => c.columnId === col.id && cardBelongsToRoleTab(c, workspace.activeRoleTab, board.useRoleTabs));
      const colCards = colRoleCards.filter(cardMatchesFilters).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));

      const section = document.createElement("section");
      section.className = "board-column";
      section.dataset.columnId = col.id;
      const isComposerOpen = openComposerColId === col.id;

      section.innerHTML = `
        <div class="column-accent-bar" style="background: ${escapeHtml(col.accent || "#3b82f6")}"></div>
        <div class="column-header">
          <div class="column-title-wrap">
            <span class="column-emoji">${escapeHtml(col.emoji || "📌")}</span>
            <h2 class="column-title" data-action="edit-col" data-col-id="${escapeHtml(col.id)}" title="คลิกเพื่อแก้ชื่อคอลัมน์">${escapeHtml(col.title)}</h2>
            <span class="column-count">${hasActiveFilters() ? `${colCards.length}/${colRoleCards.length}` : colRoleCards.length}</span>
          </div>
          <div class="column-actions">
            ${colIndex > 0 ? `<button type="button" class="col-icon-btn" data-action="move-col-left" data-col-id="${escapeHtml(col.id)}" title="ย้ายซ้าย">◀</button>` : ""}
            ${colIndex < board.columns.length - 1 ? `<button type="button" class="col-icon-btn" data-action="move-col-right" data-col-id="${escapeHtml(col.id)}" title="ย้ายขวา">▶</button>` : ""}
            <button type="button" class="col-icon-btn" data-action="edit-col" data-col-id="${escapeHtml(col.id)}" title="แก้ไขคอลัมน์">✎</button>
            <button type="button" class="col-icon-btn" data-action="delete-col" data-col-id="${escapeHtml(col.id)}" title="ลบคอลัมน์">✕</button>
          </div>
        </div>
        <div class="column-cards" data-dropzone="${escapeHtml(col.id)}">
          ${
            colCards.length > 0
              ? colCards.map((card) => renderCardHtml(card, doneColId, board.useRoleTabs)).join("")
              : `<div class="column-empty">${hasActiveFilters() ? "ไม่พบ Post-it ที่ตรงกับตัวกรอง" : "ยังไม่มีงานในคอลัมน์นี้ — ลากมาวางหรือกดเพิ่มด้านล่าง"}</div>`
          }
        </div>
        <div class="column-footer">
          ${
            isComposerOpen
              ? `<div class="quick-composer note-${escapeHtml(composerSelectedColor)}" data-composer-col="${escapeHtml(col.id)}">
                  <textarea rows="2" placeholder="พิมพ์ชื่องาน แล้วกด Enter..." data-composer-input></textarea>
                  <div class="quick-composer-bar">
                    <div class="quick-colors">
                      ${NOTE_COLORS.map((c) => `<button type="button" class="color-dot dot-${c.id} ${composerSelectedColor === c.id ? "active" : ""}" data-composer-color="${c.id}"></button>`).join("")}
                    </div>
                    <div class="quick-actions">
                      <button type="button" class="btn btn-ink-ghost" data-composer-cancel>ยกเลิก</button>
                      <button type="button" class="btn btn-ink-primary" data-composer-submit>แปะ!</button>
                    </div>
                  </div>
                </div>`
              : `<button type="button" class="quick-add-trigger" data-action="open-composer" data-col-id="${escapeHtml(col.id)}"><span>＋</span> แปะ Post-it ในคอลัมน์นี้</button>`
          }
        </div>
      `;
      frag.appendChild(section);
    });

    const addColBtn = document.createElement("button");
    addColBtn.type = "button";
    addColBtn.className = "add-column-card";
    addColBtn.innerHTML = "<span>＋</span> เพิ่มคอลัมน์ใหม่";
    addColBtn.addEventListener("click", () => openColumnModal(null));
    frag.appendChild(addColBtn);

    els.boardColumns.innerHTML = "";
    els.boardColumns.appendChild(frag);

    if (openComposerColId) {
      const input = els.boardColumns.querySelector("[data-composer-input]");
      if (input) input.focus();
    }

    bindDragAndDrop();
  }

  function renderAll() {
    applyActiveBoardTheme();
    renderSidebar();
    renderHeader();
    renderRoleSwitcher();
    renderFilters();
    renderBoard();
    updateSyncBadgeUI();
  }

  // =========================================================================
  // Drag and Drop
  // =========================================================================
  function getDragAfterElement(container, y) {
    const cards = [...container.querySelectorAll(".postit-card:not(.dragging)")];
    return cards.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) return { offset, element: child };
        return closest;
      },
      { offset: Number.NEGATIVE_INFINITY, element: null }
    ).element;
  }

  function clearDropIndicators() {
    document.querySelectorAll(".drop-indicator").forEach((el) => el.remove());
    document.querySelectorAll(".board-column.drag-over").forEach((el) => el.classList.remove("drag-over"));
  }

  function bindDragAndDrop() {
    els.boardColumns.querySelectorAll(".postit-card").forEach((cardEl) => {
      cardEl.addEventListener("dragstart", (e) => {
        draggedCardId = cardEl.dataset.cardId;
        cardEl.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", draggedCardId);
      });
      cardEl.addEventListener("dragend", () => {
        cardEl.classList.remove("dragging");
        draggedCardId = null;
        clearDropIndicators();
      });
    });

    els.boardColumns.querySelectorAll("[data-dropzone]").forEach((zone) => {
      zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (!draggedCardId) return;
        const columnEl = zone.closest(".board-column");
        document.querySelectorAll(".board-column.drag-over").forEach((c) => { if (c !== columnEl) c.classList.remove("drag-over"); });
        columnEl.classList.add("drag-over");
        document.querySelectorAll(".drop-indicator").forEach((el) => el.remove());
        const indicator = document.createElement("div");
        indicator.className = "drop-indicator";
        const afterEl = getDragAfterElement(zone, e.clientY);
        if (afterEl) zone.insertBefore(indicator, afterEl);
        else zone.appendChild(indicator);
      });
      zone.addEventListener("dragleave", (e) => {
        if (!zone.contains(e.relatedTarget)) zone.closest(".board-column").classList.remove("drag-over");
      });
      zone.addEventListener("drop", (e) => {
        e.preventDefault();
        const cardId = draggedCardId || e.dataTransfer.getData("text/plain");
        const targetColId = zone.dataset.dropzone;
        const afterEl = getDragAfterElement(zone, e.clientY);
        const beforeCardId = afterEl ? afterEl.dataset.cardId : null;
        clearDropIndicators();
        if (cardId && targetColId) moveCard(cardId, targetColId, beforeCardId);
      });
    });
  }

  function moveCard(cardId, targetColId, beforeCardId) {
    const board = getActiveBoard();
    if (!board) return;
    const idx = board.cards.findIndex((c) => c.id === cardId);
    if (idx === -1) return;

    const [card] = board.cards.splice(idx, 1);
    const oldColId = card.columnId;
    card.columnId = targetColId;
    card.updatedAt = todayIso();

    if (beforeCardId && beforeCardId !== cardId) {
      const targetIdx = board.cards.findIndex((c) => c.id === beforeCardId);
      if (targetIdx !== -1) board.cards.splice(targetIdx, 0, card);
      else board.cards.push(card);
    } else {
      board.cards.push(card);
    }

    const targetCol = board.columns.find((c) => c.id === targetColId);
    const action = oldColId !== targetColId && targetCol ? `ย้าย "${card.title}" → ${targetCol.emoji} ${targetCol.title}` : `จัดลำดับ "${card.title}"`;
    saveActiveBoard(action);
    renderAll();
    if (oldColId !== targetColId && targetCol) showToast(`ย้ายไป "${targetCol.emoji} ${targetCol.title}" แล้ว`);
  }

  // =========================================================================
  // Card Modal (Reader + Editor)
  // =========================================================================
  function renderModalColorPicker() {
    els.modalColorPicker.innerHTML = NOTE_COLORS.map(
      (c) => `<button type="button" class="color-dot dot-${c.id} ${modalState.color === c.id ? "active" : ""}" data-modal-color="${c.id}" title="สี${c.label}"></button>`
    ).join("");
    NOTE_COLORS.forEach((c) => els.cardModal.classList.remove(`note-${c.id}`));
    els.cardModal.classList.add(`note-${modalState.color}`);
  }

  function populateColumnSelect(selectEl, selectedColId) {
    const board = getActiveBoard();
    if (!board) return;
    selectEl.innerHTML = board.columns
      .map((c) => `<option value="${escapeHtml(c.id)}" ${c.id === selectedColId ? "selected" : ""}>${escapeHtml(c.emoji)} ${escapeHtml(c.title)}</option>`)
      .join("");
  }

  function renderDetailReader(card) {
    const board = getActiveBoard();
    const owners = getCardOwners(card);
    const col = board.columns.find((c) => c.id === card.columnId);
    const priorityLabel =
      card.priority === "high"
        ? `<span class="priority-badge priority-high">🔥 ด่วนมาก</span>`
        : card.priority === "low"
        ? `<span class="priority-badge priority-low">🌿 ไม่รีบ</span>`
        : `<span class="cat-badge">⚡ ปกติ</span>`;

    els.detailMetaStrip.innerHTML = `
      ${renderOwnerBadgesHtml(owners, false)}
      ${card.category ? `<span class="cat-badge">${escapeHtml(card.category)}</span>` : ""}
      ${col ? `<span class="cat-badge">${escapeHtml(col.emoji)} ${escapeHtml(col.title)}</span>` : ""}
      ${priorityLabel}
      ${card.updatedAt ? `<span class="cat-badge">📅 ${escapeHtml(card.updatedAt)}</span>` : ""}
    `;
    els.detailTitle.textContent = card.title || "";
    els.detailResourceRow.innerHTML = card.resource ? `<span class="detail-resource-chip">📁 ${escapeHtml(card.resource)}</span>` : "";

    const roleBoxes = [
      { key: "por", cls: "role-por", title: "🎨 หน้าที่ฝั่ง Por (UX / UI & Visual)", text: card.porRole },
      { key: "syn", cls: "role-syn", title: "⚙️ หน้าที่ฝั่ง Syn (Backend / SQL / Perf)", text: card.synRole },
      { key: "moomin", cls: "role-moomin", title: "🧊 หน้าที่ฝั่ง Moomin (3D Asset & Model)", text: card.moominRole }
    ].filter((r) => (r.text && r.text.trim()) || owners.includes(r.key));

    if (roleBoxes.length > 0) {
      els.detailRolesGrid.classList.remove("hidden");
      els.detailRolesGrid.innerHTML = roleBoxes
        .map((r) => `<div class="role-box ${r.cls}"><div class="role-box-title">${r.title}</div><div class="role-box-text">${escapeHtml(r.text && r.text.trim() ? r.text : "—")}</div></div>`)
        .join("");
    } else {
      els.detailRolesGrid.classList.add("hidden");
    }

    els.detailDescription.textContent = card.description || "ยังไม่มีรายละเอียดเพิ่มเติม";

    const specs = [
      { label: "⌨️ คำสั่ง & ปุ่มลัด", value: card.commands, mono: true },
      { label: "🗄️ ฐานข้อมูล / แคช (SQL)", value: card.database, mono: true },
      { label: "⚡ Performance & Security", value: card.perfSecurity, mono: false },
      { label: "🔌 Exports & การเชื่อมโยง", value: card.exports, mono: true }
    ].filter((s) => s.value && s.value.trim());

    if (specs.length > 0) {
      els.detailSpecsGrid.classList.remove("hidden");
      els.detailSpecsGrid.innerHTML = specs
        .map((s) => `<div class="spec-card"><div class="spec-card-label">${s.label}</div><div class="spec-card-value ${s.mono ? "mono" : ""}">${escapeHtml(s.value)}</div></div>`)
        .join("");
    } else {
      els.detailSpecsGrid.classList.add("hidden");
    }

    const list = Array.isArray(card.checklist) ? card.checklist : [];
    const done = list.filter((i) => i.done).length;
    const pct = list.length ? Math.round((done / list.length) * 100) : 0;
    els.detailChecklistSummary.textContent = `${done} / ${list.length}`;
    els.detailChecklistFill.style.width = `${pct}%`;
    els.detailChecklistItems.innerHTML =
      list.length === 0
        ? `<li style="font-size:0.8rem; opacity:0.6; padding:4px 2px;">ยังไม่มีรายการย่อย</li>`
        : list.map((item, idx) => `<li class="checklist-item ${item.done ? "done" : ""}"><input type="checkbox" data-reader-ck="${idx}" ${item.done ? "checked" : ""} /><span>${escapeHtml(item.text)}</span></li>`).join("");

    populateColumnSelect(els.detailQuickMoveSelect, card.columnId);
  }

  function renderEditChecklist() {
    const list = modalState.checklist;
    const done = list.filter((i) => i.done).length;
    const pct = list.length ? Math.round((done / list.length) * 100) : 0;
    els.modalChecklistSummary.textContent = `${done} / ${list.length}`;
    els.modalChecklistFill.style.width = `${pct}%`;
    els.modalChecklistItems.innerHTML =
      list.length === 0
        ? `<li style="font-size:0.8rem; opacity:0.6; padding:4px 2px;">ยังไม่มีรายการย่อย — พิมพ์ด้านล่างเพื่อเพิ่ม</li>`
        : list
            .map(
              (item, idx) =>
                `<li class="checklist-item ${item.done ? "done" : ""}"><input type="checkbox" data-ck-toggle="${idx}" ${item.done ? "checked" : ""} /><span>${escapeHtml(item.text)}</span><button type="button" class="checklist-remove-btn" data-ck-remove="${idx}">✕</button></li>`
            )
            .join("");
  }

  function setOwnerCheckboxes(owners) {
    const set = new Set(owners);
    els.cardOwnerCheckboxes.querySelectorAll('input[type="checkbox"]').forEach((cb) => { cb.checked = set.has(cb.value); });
  }

  function getSelectedOwnersFromForm() {
    const out = [];
    els.cardOwnerCheckboxes.querySelectorAll('input[type="checkbox"]:checked').forEach((cb) => out.push(cb.value));
    return out.length > 0 ? out : ["por", "syn"];
  }

  function getDefaultOwners() {
    if (OWNER_META[workspace.activeRoleTab]) return [workspace.activeRoleTab];
    if (currentUser) {
      const n = currentUser.displayName.toLowerCase();
      if (n.includes("por")) return ["por"];
      if (n.includes("syn")) return ["syn"];
      if (n.includes("moomin")) return ["moomin"];
    }
    return ["por", "syn"];
  }

  function fillEditFormFromCard(card, defaultColId) {
    const board = getActiveBoard();
    if (card) {
      els.cardIdInput.value = card.id;
      els.cardTitleInput.value = card.title || "";
      setOwnerCheckboxes(getCardOwners(card));
      populateColumnSelect(els.cardColumnSelect, card.columnId);
      els.cardCategoryInput.value = card.category || "";
      els.cardResourceInput.value = card.resource || "";
      els.cardPrioritySelect.value = card.priority || "normal";
      els.cardDateInput.value = card.updatedAt || todayIso();
      els.cardPorRoleInput.value = card.porRole || "";
      els.cardSynRoleInput.value = card.synRole || "";
      els.cardMoominRoleInput.value = card.moominRole || "";
      els.cardCommandsInput.value = card.commands || "";
      els.cardDatabaseInput.value = card.database || "";
      els.cardPerfInput.value = card.perfSecurity || "";
      els.cardExportsInput.value = card.exports || "";
      els.cardDescInput.value = card.description || "";
      els.modalDeleteBtn.classList.remove("hidden");
    } else {
      const targetCol = defaultColId || (board && board.columns[0] && board.columns[0].id) || "";
      els.cardIdInput.value = "";
      els.cardTitleInput.value = "";
      setOwnerCheckboxes(getDefaultOwners());
      populateColumnSelect(els.cardColumnSelect, targetCol);
      els.cardCategoryInput.value = "";
      els.cardResourceInput.value = "";
      els.cardPrioritySelect.value = "normal";
      els.cardDateInput.value = todayIso();
      els.cardPorRoleInput.value = "";
      els.cardSynRoleInput.value = "";
      els.cardMoominRoleInput.value = "";
      els.cardCommandsInput.value = "";
      els.cardDatabaseInput.value = "";
      els.cardPerfInput.value = "";
      els.cardExportsInput.value = "";
      els.cardDescInput.value = "";
      els.modalDeleteBtn.classList.add("hidden");
    }
    els.newChecklistInput.value = "";
    renderEditChecklist();
  }

  function syncModalModeUI() {
    const isRead = modalState.view === "read";
    const isCreate = modalState.view === "create";
    els.cardDetailView.classList.toggle("hidden", !isRead);
    els.cardForm.classList.toggle("hidden", isRead);
    els.modalHeading.textContent = isCreate ? "แปะ Post-it ใหม่" : isRead ? "รายละเอียดระบบ" : "แก้ไข Post-it";
    els.modalModeToggleBtn.classList.toggle("hidden", isCreate);
    els.modalModeToggleBtn.textContent = isRead ? "✏️ แก้ไข" : "📖 ดูแบบอ่าน";
    els.modalDuplicateBtn.classList.toggle("hidden", isCreate);
    els.modalPinBtn.classList.toggle("active", modalState.pinned);
    renderModalColorPicker();
  }

  function openCardModal(cardId, mode, defaultColId) {
    const board = getActiveBoard();
    const existing = cardId && board ? board.cards.find((c) => c.id === cardId) : null;
    if (existing) {
      modalState = { cardId: existing.id, view: mode === "edit" ? "edit" : "read", color: existing.color || "yellow", pinned: !!existing.pinned, checklist: deepClone(existing.checklist || []) };
      renderDetailReader(existing);
      fillEditFormFromCard(existing);
    } else {
      modalState = { cardId: null, view: "create", color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)].id, pinned: false, checklist: [] };
      fillEditFormFromCard(null, defaultColId);
    }
    syncModalModeUI();
    els.cardModalBackdrop.classList.remove("hidden");
    els.cardModal.scrollTop = 0;
    if (modalState.view !== "read") setTimeout(() => els.cardTitleInput.focus(), 40);
  }

  function closeCardModal() {
    els.cardModalBackdrop.classList.add("hidden");
  }

  // =========================================================================
  // Multi-Board CRUD, Join & Members Modals
  // =========================================================================
  function openBoardModal(boardToEdit) {
    const editing = !!boardToEdit;
    els.boardModalTitle.textContent = editing ? "✎ ตั้งค่าบอร์ด" : "＋ สร้างบอร์ดใหม่";
    els.editBoardIdInput.value = editing ? boardToEdit.id : "";
    els.newBoardTitleInput.value = editing ? boardToEdit.title : "";
    els.newBoardSubtitleInput.value = editing ? boardToEdit.subtitle || "" : "";
    const icon = editing ? boardToEdit.icon || "📌" : "🚀";
    els.newBoardIconInput.value = icon;
    els.boardEmojiPicker.querySelectorAll(".emoji-opt").forEach((b) => b.classList.toggle("active", b.dataset.emoji === icon));
    els.boardTemplateField.classList.toggle("hidden", editing);
    populateThemeSelect(els.newBoardThemeSelect, editing ? boardToEdit.themeId : "studio");
    els.newBoardRoleTabsInput.checked = editing ? !!boardToEdit.useRoleTabs : true;
    els.deleteBoardBtn.classList.toggle("hidden", !editing || workspace.boards.length <= 1);
    els.boardModalBackdrop.classList.remove("hidden");
    setTimeout(() => els.newBoardTitleInput.focus(), 40);
  }

  function closeBoardModal() {
    els.boardModalBackdrop.classList.add("hidden");
  }

  async function selectBoardById(boardId) {
    if (!workspace.boards.some((b) => b.id === boardId)) return;
    workspace.activeBoardId = boardId;
    workspace.activeRoleTab = "all";
    filters = { query: "", category: "all", color: "all" };
    els.searchInput.value = "";
    openComposerColId = null;
    saveLocalWorkspace();
    closeMobileSidebar();
    if (currentUser && currentUser.isCloud) {
      await subscribeActiveCloudBoard();
    }
    renderAll();
  }

  function openMembersModal() {
    const board = getActiveBoard();
    if (!board) return;
    els.shareInviteCodeText.textContent = board.inviteCode || "RRC-TEAM";
    const members = Array.isArray(board.members) && board.members.length
      ? board.members
      : currentUser
      ? [{ userId: currentUser.id, displayName: currentUser.displayName, role: "owner", roleTag: currentUser.roleTag, avatarEmoji: currentUser.avatarEmoji }]
      : [];

    els.membersList.innerHTML = members
      .map(
        (m) => `
        <div class="member-row">
          <div class="member-left">
            <span style="font-size:1.15rem">${escapeHtml(m.avatarEmoji || "✨")}</span>
            <div>
              <strong>${escapeHtml(m.displayName)}</strong>
              <div style="font-size:0.74rem; opacity:0.7">${escapeHtml(m.roleTag || "Member")}</div>
            </div>
          </div>
          <span class="member-badge">${m.role === "owner" ? "👑 Owner" : m.role === "viewer" ? "👁️ Viewer" : "✏️ Editor"}</span>
        </div>
      `
      )
      .join("");

    els.membersModalBackdrop.classList.remove("hidden");
  }

  // =========================================================================
  // Theme Studio Side Drawer (Live Preview!)
  // =========================================================================
  function getBuilderConfigFromInputs() {
    return {
      emoji: els.ctEmojiInput.value.trim() || "🎨",
      bg1: els.ctBg1Input.value,
      bg2: els.ctBg2Input.value,
      pattern: themeBuilderState.pattern,
      columnBg: els.ctColBgInput.value,
      columnAlpha: Number(els.ctColAlphaInput.value) / 100,
      accent: els.ctAccentInput.value,
      tone: themeBuilderState.tone
    };
  }

  function previewBuilderThemeLive() {
    els.ctAlphaVal.textContent = els.ctColAlphaInput.value + "%";
    THEME_ENGINE.applyThemeConfig(getBuilderConfigFromInputs(), "preview");
  }

  function renderThemeSwatches() {
    const board = getActiveBoard();
    const activeThemeId = board ? board.themeId : "studio";
    const all = getAllThemes();

    els.themeSwatchGrid.innerHTML = all
      .map((t) => {
        const cfg = t.config;
        const grad = `linear-gradient(135deg, ${cfg.bg1} 0%, ${cfg.bg2 || cfg.bg1} 100%)`;
        return `
          <div class="theme-swatch-card ${t.id === activeThemeId ? "active" : ""}" data-apply-theme="${escapeHtml(t.id)}" role="button" tabindex="0">
            <div class="theme-swatch-preview" style="background: ${grad}">
              <span class="theme-swatch-accent" style="background: ${cfg.accent}"></span>
            </div>
            <div class="theme-swatch-name">
              <span>${escapeHtml(t.emoji || "🎨")} ${escapeHtml(t.name)}</span>
              ${!t.builtin ? `<button type="button" class="theme-delete-btn" data-delete-theme="${escapeHtml(t.id)}" title="ลบธีมนี้">✕</button>` : ""}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function openThemeStudio() {
    const board = getActiveBoard();
    themeBuilderState.originalThemeId = board ? board.themeId : "studio";
    const current = getThemeById(themeBuilderState.originalThemeId);

    els.ctIdInput.value = "";
    els.ctNameInput.value = "";
    els.ctEmojiInput.value = "🎨";
    els.ctBg1Input.value = current.config.bg1;
    els.ctBg2Input.value = current.config.bg2 || current.config.bg1;
    els.ctAccentInput.value = current.config.accent;
    els.ctColBgInput.value = current.config.columnBg;
    els.ctColAlphaInput.value = Math.round((current.config.columnAlpha || 0.78) * 100);
    els.ctAlphaVal.textContent = els.ctColAlphaInput.value + "%";
    themeBuilderState.pattern = current.config.pattern || "dots";
    themeBuilderState.tone = current.config.tone || "light";

    els.ctPatternPills.querySelectorAll(".pat-pill").forEach((b) => b.classList.toggle("active", b.dataset.pat === themeBuilderState.pattern));
    els.ctTonePills.querySelectorAll(".pat-pill").forEach((b) => b.classList.toggle("active", b.dataset.tone === themeBuilderState.tone));

    renderThemeSwatches();
    els.themeStudioBackdrop.classList.remove("hidden");
  }

  function closeThemeStudio() {
    els.themeStudioBackdrop.classList.add("hidden");
    applyActiveBoardTheme();
  }

  // =========================================================================
  // Column Modal, Activity Feed & Cloud Modal
  // =========================================================================
  function openColumnModal(colId) {
    const board = getActiveBoard();
    const existing = colId && board ? board.columns.find((c) => c.id === colId) : null;
    if (existing) {
      els.columnModalTitle.textContent = "แก้ไขคอลัมน์";
      els.columnIdInput.value = existing.id;
      els.columnTitleInput.value = existing.title;
      els.columnEmojiInput.value = existing.emoji || "📌";
      els.columnAccentInput.value = existing.accent || "#3b82f6";
    } else {
      els.columnModalTitle.textContent = "เพิ่มคอลัมน์ใหม่";
      els.columnIdInput.value = "";
      els.columnTitleInput.value = "";
      els.columnEmojiInput.value = "📌";
      els.columnAccentInput.value = "#ec4899";
    }
    els.columnModalBackdrop.classList.remove("hidden");
    setTimeout(() => els.columnTitleInput.focus(), 40);
  }

  function renderActivityList() {
    const board = getActiveBoard();
    const list = board && Array.isArray(board.activities) ? board.activities : [];
    if (!list.length) {
      els.activityList.innerHTML = `<div class="activity-empty">ยังไม่มีประวัติการแก้ไขในบอร์ดนี้</div>`;
      return;
    }
    els.activityList.innerHTML = list
      .map(
        (item) => `
        <div class="activity-item">
          <div class="activity-top">
            <span class="activity-actor">${escapeHtml(item.actor || "Team")}</span>
            <span class="activity-time">${escapeHtml(formatRelativeTime(item.created_at))}</span>
          </div>
          <div class="activity-action">${escapeHtml(item.action || "")}</div>
        </div>
      `
      )
      .join("");
  }

  function openSyncModal() {
    const cfg = getEffectiveCloudConfig();
    els.syncUrlInput.value = cfg.url;
    els.syncKeyInput.value = cfg.anonKey;
    els.syncStatusBox.classList.remove("ok", "warn");

    if (cfg.url && cfg.anonKey) {
      els.syncStatusBox.classList.add("ok");
      els.syncStatusBox.innerHTML = `<strong>เชื่อมต่อ Supabase Cloud อยู่แล้ว</strong><br/>URL: <code>${escapeHtml(cfg.url)}</code>`;
      els.syncDisconnectBtn.classList.remove("hidden");
    } else {
      els.syncStatusBox.classList.add("warn");
      els.syncStatusBox.innerHTML = `<strong>กำลังทำงานในโหมด Local</strong><br/>วาง Project URL และ Anon Key จาก Supabase เพื่อเปิดระบบ Login/Register &amp; ซิงค์ทีม Real-time ข้ามเครื่อง`;
      els.syncDisconnectBtn.classList.add("hidden");
    }
    els.syncModalBackdrop.classList.remove("hidden");
  }

  function closeMobileSidebar() {
    els.appShell.classList.remove("sidebar-mobile-open");
    els.sidebarOverlay.classList.add("hidden");
  }

  // =========================================================================
  // Quick Composer
  // =========================================================================
  function submitQuickComposer(colId) {
    const board = getActiveBoard();
    const input = els.boardColumns.querySelector(`[data-composer-col="${colId}"] [data-composer-input]`);
    if (!input || !board) return;
    const title = input.value.trim();
    if (!title) {
      openComposerColId = null;
      renderBoard();
      return;
    }
    const owners = getDefaultOwners();
    board.cards.push({
      id: uid("card"),
      columnId: colId,
      owners,
      title,
      description: "",
      porRole: "",
      synRole: "",
      moominRole: "",
      commands: "",
      database: "",
      perfSecurity: "",
      exports: "",
      color: composerSelectedColor,
      category: "",
      resource: "",
      priority: "normal",
      pinned: false,
      rotation: randomRotation(),
      checklist: [],
      updatedAt: todayIso()
    });
    openComposerColId = null;
    saveActiveBoard(`แปะ Post-it ใหม่: "${title}"`);
    renderAll();
    showToast("แปะ Post-it ใหม่เรียบร้อย 📌");
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================
  function bindEvents() {
    // Auth Tabs
    document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.authTab;
        document.querySelectorAll("[data-auth-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        els.loginForm.classList.toggle("hidden", tab !== "login");
        els.registerForm.classList.toggle("hidden", tab !== "register");
        setAuthError("");
      });
    });

    els.regRolePresets.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-role-preset]");
      if (!btn) return;
      const [roleTag, avatarEmoji, avatarColor] = btn.dataset.rolePreset.split("|");
      regSelectedRole = { roleTag, avatarEmoji, avatarColor };
      els.regRolePresets.querySelectorAll(".role-preset").forEach((b) => b.classList.toggle("active", b === btn));
    });

    els.loginForm.addEventListener("submit", handleLoginSubmit);
    els.registerForm.addEventListener("submit", handleRegisterSubmit);
    els.quickDemoBox.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-quick-login]");
      if (btn) handleLocalQuickLogin(btn.dataset.quickLogin);
    });
    els.authOpenCloudBtn.addEventListener("click", openSyncModal);

    // Sidebar Toggle & Actions
    els.sidebarToggleBtn.addEventListener("click", () => {
      if (window.innerWidth <= 960) {
        const open = els.appShell.classList.toggle("sidebar-mobile-open");
        els.sidebarOverlay.classList.toggle("hidden", !open);
      } else {
        workspace.sidebarCollapsed = !workspace.sidebarCollapsed;
        saveLocalWorkspace();
        els.appShell.classList.toggle("sidebar-collapsed", workspace.sidebarCollapsed);
      }
    });
    els.sidebarCloseBtn.addEventListener("click", () => {
      if (window.innerWidth <= 960) closeMobileSidebar();
      else {
        workspace.sidebarCollapsed = true;
        saveLocalWorkspace();
        els.appShell.classList.add("sidebar-collapsed");
      }
    });
    els.sidebarOverlay.addEventListener("click", closeMobileSidebar);

    els.sidebarBoardList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-select-board]");
      if (btn) selectBoardById(btn.dataset.selectBoard);
    });

    els.sidebarQuickAddBoard.addEventListener("click", () => openBoardModal(null));
    els.openCreateBoardBtn.addEventListener("click", () => openBoardModal(null));
    els.openJoinBoardBtn.addEventListener("click", () => {
      els.joinCodeInput.value = "";
      els.joinBoardBackdrop.classList.remove("hidden");
      setTimeout(() => els.joinCodeInput.focus(), 40);
    });
    els.sidebarThemeStudioBtn.addEventListener("click", () => { closeMobileSidebar(); openThemeStudio(); });
    els.topThemeStudioBtn.addEventListener("click", openThemeStudio);
    els.sidebarMembersBtn.addEventListener("click", () => { closeMobileSidebar(); openMembersModal(); });
    els.topShareBtn.addEventListener("click", openMembersModal);
    els.sidebarActivityBtn.addEventListener("click", () => { closeMobileSidebar(); renderActivityList(); els.activityModalBackdrop.classList.remove("hidden"); });
    els.sidebarCloudBtn.addEventListener("click", () => { closeMobileSidebar(); openSyncModal(); });
    els.logoutBtn.addEventListener("click", handleLogout);

    // Topbar Board Controls
    els.activeBoardIconBtn.addEventListener("click", () => openBoardModal(getActiveBoard()));
    els.editCurrentBoardBtn.addEventListener("click", () => { els.toolsDropdown.classList.remove("open"); openBoardModal(getActiveBoard()); });
    els.saveStatus.addEventListener("click", openSyncModal);
    els.openSyncModalBtn.addEventListener("click", () => { els.toolsDropdown.classList.remove("open"); openSyncModal(); });
    els.openActivityBtn.addEventListener("click", () => { els.toolsDropdown.classList.remove("open"); renderActivityList(); els.activityModalBackdrop.classList.remove("hidden"); });
    els.openNewCardBtn.addEventListener("click", () => openCardModal(null, "create"));

    els.boardTitle.addEventListener("blur", () => {
      const board = getActiveBoard();
      if (!board) return;
      const next = els.boardTitle.textContent.trim() || "Untitled Board";
      els.boardTitle.textContent = next;
      if (board.title !== next) {
        board.title = next;
        saveActiveBoard(`เปลี่ยนชื่อบอร์ดเป็น "${next}"`);
        renderSidebar();
      }
    });
    els.boardTitle.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); els.boardTitle.blur(); } });

    // Dropdown Menu
    els.toolsMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = els.toolsDropdown.classList.toggle("open");
      els.toolsMenuBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (e) => {
      if (!els.toolsDropdown.contains(e.target)) {
        els.toolsDropdown.classList.remove("open");
        els.toolsMenuBtn.setAttribute("aria-expanded", "false");
      }
    });

    // Export / Import / Reset / Clear
    els.exportJsonBtn.addEventListener("click", () => {
      els.toolsDropdown.classList.remove("open");
      const board = getActiveBoard();
      if (!board) return;
      const blob = new Blob([JSON.stringify(board, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${board.id}-${todayIso()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("ส่งออกบอร์ดเป็น JSON แล้ว 💾");
    });

    els.importJsonBtn.addEventListener("click", () => {
      els.toolsDropdown.classList.remove("open");
      els.importFileInput.value = "";
      els.importFileInput.click();
    });

    els.importFileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !Array.isArray(parsed.columns) || !Array.isArray(parsed.cards)) throw new Error("Invalid");
          const board = getActiveBoard();
          board.columns = parsed.columns;
          board.cards = parsed.cards;
          if (parsed.title || parsed.boardTitle) board.title = parsed.title || parsed.boardTitle;
          saveActiveBoard("นำเข้าข้อมูลบอร์ดจากไฟล์ JSON");
          renderAll();
          showToast("นำเข้าบอร์ดจาก JSON สำเร็จ 📂");
        } catch (err) {
          alert("ไฟล์ JSON ไม่ถูกต้อง");
        }
      };
      reader.readAsText(file);
    });

    els.resetDefaultBtn.addEventListener("click", () => {
      els.toolsDropdown.classList.remove("open");
      if (!confirm("รีเซ็ตบอร์ดปัจจุบันกลับเป็นรายการระบบ Reruncommu 53 ระบบเริ่มต้นใช่ไหม?")) return;
      const board = getActiveBoard();
      const def = createDefaultMainBoard();
      board.columns = def.columns;
      board.cards = def.cards;
      board.useRoleTabs = true;
      saveActiveBoard("รีเซ็ตบอร์ดเป็นข้อมูลเริ่มต้นจาก Workspace");
      renderAll();
      showToast("รีเซ็ตข้อมูลเริ่มต้นแล้ว 🔄");
    });

    els.clearBoardBtn.addEventListener("click", () => {
      els.toolsDropdown.classList.remove("open");
      if (!confirm("ลบ Post-it ทั้งหมดในบอร์ดนี้ใช่ไหม?")) return;
      const board = getActiveBoard();
      board.cards = [];
      saveActiveBoard("ล้าง Post-it ทั้งหมดในบอร์ด");
      renderAll();
      showToast("ล้าง Post-it ทั้งหมดแล้ว 🗑️");
    });

    // Role Switcher & Filters
    els.boardTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-board-switch]");
      if (!btn) return;
      workspace.activeRoleTab = btn.dataset.boardSwitch;
      openComposerColId = null;
      saveLocalWorkspace();
      renderAll();
    });

    els.searchInput.addEventListener("input", () => { filters.query = els.searchInput.value; renderFilters(); renderBoard(); });
    els.categoryFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      filters.category = btn.dataset.cat;
      renderFilters();
      renderBoard();
    });
    els.colorFilters.addEventListener("click", (e) => {
      const dot = e.target.closest("[data-color-filter]");
      if (!dot) return;
      filters.color = filters.color === dot.dataset.colorFilter ? "all" : dot.dataset.colorFilter;
      renderFilters();
      renderBoard();
    });
    els.clearFiltersBtn.addEventListener("click", () => {
      filters = { query: "", category: "all", color: "all" };
      els.searchInput.value = "";
      renderFilters();
      renderBoard();
    });
    els.compactToggleBtn.addEventListener("click", () => {
      workspace.compactMode = !workspace.compactMode;
      saveLocalWorkspace();
      renderHeader();
    });

    // Board Columns Delegated Clicks
    els.boardColumns.addEventListener("click", (e) => {
      const board = getActiveBoard();
      if (!board) return;

      const compColor = e.target.closest("[data-composer-color]");
      if (compColor) {
        composerSelectedColor = compColor.dataset.composerColor;
        const comp = compColor.closest(".quick-composer");
        if (comp) {
          NOTE_COLORS.forEach((c) => comp.classList.remove(`note-${c.id}`));
          comp.classList.add(`note-${composerSelectedColor}`);
          comp.querySelectorAll("[data-composer-color]").forEach((b) => b.classList.toggle("active", b.dataset.composerColor === composerSelectedColor));
        }
        return;
      }
      if (e.target.closest("[data-composer-cancel]")) { openComposerColId = null; renderBoard(); return; }
      const compSubmit = e.target.closest("[data-composer-submit]");
      if (compSubmit) { submitQuickComposer(compSubmit.closest("[data-composer-col]").dataset.composerCol); return; }

      const actionEl = e.target.closest("[data-action]");
      if (actionEl) {
        e.stopPropagation();
        const { action, cardId, colId } = actionEl.dataset;
        if (action === "open-composer") {
          openComposerColId = colId;
          composerSelectedColor = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)].id;
          renderBoard();
          return;
        }
        if (action === "edit" && cardId) { openCardModal(cardId, "edit"); return; }
        if (action === "pin" && cardId) {
          const c = board.cards.find((x) => x.id === cardId);
          if (c) { c.pinned = !c.pinned; saveActiveBoard(`${c.pinned ? "ปักหมุด" : "ถอนหมุด"} "${c.title}"`); renderAll(); }
          return;
        }
        if (action === "delete" && cardId) {
          const c = board.cards.find((x) => x.id === cardId);
          if (c && confirm(`ลบ Post-it "${c.title}" ใช่ไหม?`)) {
            board.cards = board.cards.filter((x) => x.id !== cardId);
            saveActiveBoard(`ลบ Post-it "${c.title}"`);
            renderAll();
            showToast("ลบ Post-it แล้ว");
          }
          return;
        }
        if (action === "quick-done" && cardId) {
          const doneColId = getDoneColumnId(board);
          if (doneColId) moveCard(cardId, doneColId, null);
          return;
        }
        if (action === "edit-col" && colId) { openColumnModal(colId); return; }
        if (action === "move-col-left" && colId) {
          const idx = board.columns.findIndex((c) => c.id === colId);
          if (idx > 0) { [board.columns[idx - 1], board.columns[idx]] = [board.columns[idx], board.columns[idx - 1]]; saveActiveBoard("สลับตำแหน่งคอลัมน์"); renderAll(); }
          return;
        }
        if (action === "move-col-right" && colId) {
          const idx = board.columns.findIndex((c) => c.id === colId);
          if (idx >= 0 && idx < board.columns.length - 1) { [board.columns[idx], board.columns[idx + 1]] = [board.columns[idx + 1], board.columns[idx]]; saveActiveBoard("สลับตำแหน่งคอลัมน์"); renderAll(); }
          return;
        }
        if (action === "delete-col" && colId) {
          if (board.columns.length <= 1) { alert("ต้องมีอย่างน้อย 1 คอลัมน์บนบอร์ด"); return; }
          const col = board.columns.find((c) => c.id === colId);
          if (!confirm(`ลบคอลัมน์ "${col.title}" ใช่ไหม? (การ์ดข้างในจะถูกย้ายไปคอลัมน์แรก)`)) return;
          board.columns = board.columns.filter((c) => c.id !== colId);
          const fallback = board.columns[0].id;
          board.cards.forEach((c) => { if (c.columnId === colId) c.columnId = fallback; });
          saveActiveBoard(`ลบคอลัมน์ "${col.title}"`);
          renderAll();
          return;
        }
      }

      const cardEl = e.target.closest(".postit-card");
      if (cardEl && cardEl.dataset.cardId) openCardModal(cardEl.dataset.cardId, "read");
    });

    els.boardColumns.addEventListener("keydown", (e) => {
      if (e.target.matches("[data-composer-input]")) {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submitQuickComposer(e.target.closest("[data-composer-col]").dataset.composerCol); }
        else if (e.key === "Escape") { openComposerColId = null; renderBoard(); }
      }
    });

    // Card Modal Events
    els.modalColorPicker.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-modal-color]");
      if (!btn) return;
      modalState.color = btn.dataset.modalColor;
      renderModalColorPicker();
      if (modalState.view === "read" && modalState.cardId) {
        const c = getActiveBoard().cards.find((x) => x.id === modalState.cardId);
        if (c) { c.color = modalState.color; saveActiveBoard(`เปลี่ยนสี "${c.title}"`); renderAll(); }
      }
    });

    els.modalPinBtn.addEventListener("click", () => {
      modalState.pinned = !modalState.pinned;
      els.modalPinBtn.classList.toggle("active", modalState.pinned);
      if (modalState.view === "read" && modalState.cardId) {
        const c = getActiveBoard().cards.find((x) => x.id === modalState.cardId);
        if (c) { c.pinned = modalState.pinned; saveActiveBoard(`${c.pinned ? "ปักหมุด" : "ถอนหมุด"} "${c.title}"`); renderAll(); }
      }
    });

    function toggleCardModalView() {
      const c = getActiveBoard().cards.find((x) => x.id === modalState.cardId);
      if (!c) return;
      if (modalState.view === "read") {
        modalState.view = "edit";
        modalState.checklist = deepClone(c.checklist || []);
        fillEditFormFromCard(c);
      } else {
        modalState.view = "read";
        renderDetailReader(c);
      }
      syncModalModeUI();
      els.cardModal.scrollTop = 0;
    }

    els.modalModeToggleBtn.addEventListener("click", toggleCardModalView);
    els.detailEditBtn.addEventListener("click", () => { if (modalState.view === "read") toggleCardModalView(); });
    els.detailCloseBtn.addEventListener("click", closeCardModal);
    els.modalCloseBtn.addEventListener("click", closeCardModal);
    els.modalCancelBtn.addEventListener("click", () => { if (modalState.cardId && modalState.view === "edit") toggleCardModalView(); else closeCardModal(); });
    els.cardModalBackdrop.addEventListener("click", (e) => { if (e.target === els.cardModalBackdrop) closeCardModal(); });

    els.detailChecklistItems.addEventListener("change", (e) => {
      if (!e.target.matches("[data-reader-ck]") || !modalState.cardId) return;
      const c = getActiveBoard().cards.find((x) => x.id === modalState.cardId);
      const idx = Number(e.target.dataset.readerCk);
      if (c && c.checklist && c.checklist[idx]) {
        c.checklist[idx].done = e.target.checked;
        c.updatedAt = todayIso();
        saveActiveBoard(`${e.target.checked ? "ติ๊กเสร็จ" : "ยกเลิกติ๊ก"} "${c.checklist[idx].text}"`);
        renderDetailReader(c);
        renderAll();
      }
    });

    els.detailQuickMoveSelect.addEventListener("change", () => {
      if (!modalState.cardId) return;
      moveCard(modalState.cardId, els.detailQuickMoveSelect.value, null);
      const c = getActiveBoard().cards.find((x) => x.id === modalState.cardId);
      if (c) renderDetailReader(c);
    });

    els.modalDuplicateBtn.addEventListener("click", () => {
      const board = getActiveBoard();
      const orig = board.cards.find((x) => x.id === (modalState.cardId || els.cardIdInput.value));
      if (!orig) return;
      const copy = deepClone(orig);
      copy.id = uid("card");
      copy.title = orig.title + " (สำเนา)";
      copy.pinned = false;
      copy.rotation = randomRotation();
      copy.updatedAt = todayIso();
      board.cards.push(copy);
      saveActiveBoard(`ทำสำเนา "${orig.title}"`);
      renderAll();
      closeCardModal();
      showToast("ทำสำเนา Post-it แล้ว 📋");
    });

    els.addChecklistBtn.addEventListener("click", () => {
      const t = els.newChecklistInput.value.trim();
      if (!t) return;
      modalState.checklist.push({ id: uid("ck"), text: t, done: false });
      els.newChecklistInput.value = "";
      renderEditChecklist();
      els.newChecklistInput.focus();
    });
    els.newChecklistInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); els.addChecklistBtn.click(); } });
    els.modalChecklistItems.addEventListener("change", (e) => {
      if (e.target.matches("[data-ck-toggle]")) {
        const idx = Number(e.target.dataset.ckToggle);
        if (modalState.checklist[idx]) { modalState.checklist[idx].done = e.target.checked; renderEditChecklist(); }
      }
    });
    els.modalChecklistItems.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-ck-remove]");
      if (rm) { modalState.checklist.splice(Number(rm.dataset.ckRemove), 1); renderEditChecklist(); }
    });

    els.cardForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const board = getActiveBoard();
      const title = els.cardTitleInput.value.trim();
      if (!title || !board) return;

      const payload = {
        owners: getSelectedOwnersFromForm(),
        columnId: els.cardColumnSelect.value,
        title,
        description: els.cardDescInput.value.trim(),
        porRole: els.cardPorRoleInput.value.trim(),
        synRole: els.cardSynRoleInput.value.trim(),
        moominRole: els.cardMoominRoleInput.value.trim(),
        commands: els.cardCommandsInput.value.trim(),
        database: els.cardDatabaseInput.value.trim(),
        perfSecurity: els.cardPerfInput.value.trim(),
        exports: els.cardExportsInput.value.trim(),
        color: modalState.color,
        category: els.cardCategoryInput.value.trim(),
        resource: els.cardResourceInput.value.trim(),
        priority: els.cardPrioritySelect.value,
        pinned: modalState.pinned,
        checklist: deepClone(modalState.checklist),
        updatedAt: els.cardDateInput.value || todayIso()
      };

      const existingId = els.cardIdInput.value;
      if (existingId) {
        const card = board.cards.find((c) => c.id === existingId);
        if (card) Object.assign(card, payload);
        saveActiveBoard(`แก้ไข "${title}"`);
        renderAll();
        modalState.view = "read";
        if (card) renderDetailReader(card);
        syncModalModeUI();
        showToast("บันทึกการแก้ไขแล้ว 💾");
      } else {
        board.cards.push({ id: uid("card"), rotation: randomRotation(), ...payload });
        saveActiveBoard(`แปะ Post-it ใหม่: "${title}"`);
        renderAll();
        closeCardModal();
        showToast("แปะ Post-it ใหม่เรียบร้อย 📌");
      }
    });

    els.modalDeleteBtn.addEventListener("click", () => {
      const board = getActiveBoard();
      const id = els.cardIdInput.value;
      const target = board.cards.find((c) => c.id === id);
      if (!id || !confirm("ต้องการลบ Post-it นี้ใช่ไหม?")) return;
      board.cards = board.cards.filter((c) => c.id !== id);
      saveActiveBoard(`ลบ Post-it "${target ? target.title : id}"`);
      renderAll();
      closeCardModal();
      showToast("ลบ Post-it แล้ว 🗑️");
    });

    // Create / Edit Board Modal Events
    els.boardEmojiPicker.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-emoji]");
      if (!btn) return;
      els.newBoardIconInput.value = btn.dataset.emoji;
      els.boardEmojiPicker.querySelectorAll(".emoji-opt").forEach((b) => b.classList.toggle("active", b === btn));
    });

    els.boardForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = els.newBoardTitleInput.value.trim();
      if (!title) return;
      const subtitle = els.newBoardSubtitleInput.value.trim();
      const icon = els.newBoardIconInput.value || "📌";
      const themeId = els.newBoardThemeSelect.value || "studio";
      const useRoleTabs = els.newBoardRoleTabsInput.checked;
      const editId = els.editBoardIdInput.value;

      if (editId) {
        const board = workspace.boards.find((b) => b.id === editId);
        if (board) {
          board.title = title;
          board.subtitle = subtitle;
          board.icon = icon;
          board.themeId = themeId;
          board.useRoleTabs = useRoleTabs;
          saveActiveBoard(`อัปเดตตั้งค่าบอร์ด "${title}"`);
          renderAll();
          showToast(`บันทึกบอร์ด "${title}" แล้ว`);
        }
        closeBoardModal();
        return;
      }

      // Create brand new board
      const tplKey = els.newBoardTemplateSelect.value || "kanban";
      const tpl = (window.RRC_BOARD_TEMPLATES && window.RRC_BOARD_TEMPLATES[tplKey]) || window.RRC_BOARD_TEMPLATES.kanban;
      const newBoard = {
        id: uid("brd"),
        title,
        subtitle,
        icon,
        inviteCode: generateInviteCode(),
        themeId,
        useRoleTabs,
        ownerId: currentUser ? currentUser.id : "local",
        version: 1,
        columns: deepClone(tpl.columns),
        cards: [],
        members: currentUser
          ? [{ userId: currentUser.id, displayName: currentUser.displayName, role: "owner", roleTag: currentUser.roleTag, avatarEmoji: currentUser.avatarEmoji }]
          : [],
        activities: [{ actor: currentUser ? `${currentUser.avatarEmoji} ${currentUser.displayName}` : "Team", action: `สร้างบอร์ด "${title}"`, created_at: new Date().toISOString() }]
      };

      if (currentUser && currentUser.isCloud && sbClient) {
        const { data, error } = await sbClient.rpc("create_app_board", {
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
        if (error || !(data && data.ok)) {
          showToast("⚠️ สร้างบอร์ดบน Cloud ไม่สำเร็จ");
          return;
        }
      }

      workspace.boards.push(newBoard);
      closeBoardModal();
      await selectBoardById(newBoard.id);
      showToast(`สร้างบอร์ด "${icon} ${title}" แล้ว! (รหัสเชิญ: ${newBoard.inviteCode})`);
    });

    els.deleteBoardBtn.addEventListener("click", async () => {
      const id = els.editBoardIdInput.value;
      if (!id || workspace.boards.length <= 1) return;
      const target = workspace.boards.find((b) => b.id === id);
      if (!confirm(`ต้องการลบบอร์ด "${target.title}" และการ์ดทั้งหมดในบอร์ดนี้ถาวรใช่ไหม?`)) return;

      if (currentUser && currentUser.isCloud && sbClient) {
        await sbClient.from("app_boards").delete().eq("id", id);
      }
      workspace.boards = workspace.boards.filter((b) => b.id !== id);
      closeBoardModal();
      await selectBoardById(workspace.boards[0].id);
      showToast(`ลบบอร์ด "${target.title}" แล้ว`);
    });

    els.boardModalClose.addEventListener("click", closeBoardModal);
    els.boardCancelBtn.addEventListener("click", closeBoardModal);
    els.boardModalBackdrop.addEventListener("click", (e) => { if (e.target === els.boardModalBackdrop) closeBoardModal(); });

    // Join Board by Invite Code
    els.joinBoardForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const code = els.joinCodeInput.value.trim().toUpperCase();
      if (!code) return;

      if (currentUser && currentUser.isCloud && sbClient) {
        const { data, error } = await sbClient.rpc("join_board_by_code", {
          p_invite_code: code,
          p_display_name: currentUser.displayName,
          p_avatar_emoji: currentUser.avatarEmoji,
          p_role_tag: currentUser.roleTag
        });
        if (error || !(data && data.ok)) {
          alert("ไม่พบบอร์ดที่ตรงกับรหัสเชิญนี้ กรุณาตรวจสอบรหัสอีกครั้ง");
          return;
        }
        await loadCloudWorkspaceForUser();
        els.joinBoardBackdrop.classList.add("hidden");
        await selectBoardById(data.board_id);
        showToast(`เข้าร่วมบอร์ด "${data.title}" เรียบร้อย! 🎉`);
        return;
      }

      // Local lookup
      const found = workspace.boards.find((b) => (b.inviteCode || "").toUpperCase() === code);
      if (!found) {
        alert("ไม่พบบอร์ดรหัสนี้ในเครื่อง (หากต้องการเข้าบอร์ดเพื่อนข้ามเครื่อง กรุณาเชื่อม Supabase Cloud)");
        return;
      }
      els.joinBoardBackdrop.classList.add("hidden");
      await selectBoardById(found.id);
      showToast(`เปิดบอร์ด "${found.title}" แล้ว`);
    });
    els.joinBoardClose.addEventListener("click", () => els.joinBoardBackdrop.classList.add("hidden"));
    els.joinBoardCancel.addEventListener("click", () => els.joinBoardBackdrop.classList.add("hidden"));
    els.joinBoardBackdrop.addEventListener("click", (e) => { if (e.target === els.joinBoardBackdrop) els.joinBoardBackdrop.classList.add("hidden"); });

    // Members & Share Modal
    els.membersModalClose.addEventListener("click", () => els.membersModalBackdrop.classList.add("hidden"));
    els.membersModalBackdrop.addEventListener("click", (e) => { if (e.target === els.membersModalBackdrop) els.membersModalBackdrop.classList.add("hidden"); });
    els.copyInviteCodeBtn.addEventListener("click", async () => {
      const code = els.shareInviteCodeText.textContent;
      try { await navigator.clipboard.writeText(code); } catch (e) {}
      showToast(`คัดลอกรหัสเชิญ "${code}" แล้ว 📋`);
    });

    // Theme Studio Drawer Events (Live Preview!)
    els.themeStudioClose.addEventListener("click", closeThemeStudio);
    els.themeStudioBackdrop.addEventListener("click", (e) => { if (e.target === els.themeStudioBackdrop) closeThemeStudio(); });

    els.themeSwatchGrid.addEventListener("click", async (e) => {
      const delBtn = e.target.closest("[data-delete-theme]");
      if (delBtn) {
        e.stopPropagation();
        const tid = delBtn.dataset.deleteTheme;
        if (!confirm("ลบธีมที่สร้างเองนี้ใช่ไหม?")) return;
        workspace.customThemes = (workspace.customThemes || []).filter((t) => t.id !== tid);
        workspace.boards.forEach((b) => { if (b.themeId === tid) b.themeId = "studio"; });
        if (currentUser && currentUser.isCloud && sbClient) {
          await sbClient.from("app_custom_themes").delete().eq("id", tid);
        }
        saveLocalWorkspace();
        applyActiveBoardTheme();
        renderThemeSwatches();
        showToast("ลบธีมแล้ว");
        return;
      }

      const card = e.target.closest("[data-apply-theme]");
      if (!card) return;
      const tid = card.dataset.applyTheme;
      const board = getActiveBoard();
      if (board) {
        board.themeId = tid;
        themeBuilderState.originalThemeId = tid;
        saveActiveBoard(`เปลี่ยนธีมบอร์ดเป็น "${getThemeById(tid).name}"`);
        applyActiveBoardTheme();
        renderThemeSwatches();
        showToast(`ใช้ธีม "${getThemeById(tid).name}" แล้ว 🎨`);
      }
    });

    [els.ctBg1Input, els.ctBg2Input, els.ctAccentInput, els.ctColBgInput, els.ctColAlphaInput].forEach((inp) => {
      inp.addEventListener("input", previewBuilderThemeLive);
    });

    els.ctPatternPills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pat]");
      if (!btn) return;
      themeBuilderState.pattern = btn.dataset.pat;
      els.ctPatternPills.querySelectorAll(".pat-pill").forEach((b) => b.classList.toggle("active", b === btn));
      previewBuilderThemeLive();
    });

    els.ctTonePills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tone]");
      if (!btn) return;
      themeBuilderState.tone = btn.dataset.tone;
      els.ctTonePills.querySelectorAll(".pat-pill").forEach((b) => b.classList.toggle("active", b === btn));
      previewBuilderThemeLive();
    });

    els.ctResetPreviewBtn.addEventListener("click", () => {
      applyActiveBoardTheme();
      showToast("คืนค่าพรีวิวธีมเดิมแล้ว");
    });

    els.customThemeForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = els.ctNameInput.value.trim();
      if (!name) return;
      const cfg = getBuilderConfigFromInputs();
      const newTheme = {
        id: uid("theme"),
        name,
        emoji: cfg.emoji,
        ownerId: currentUser ? currentUser.id : "local",
        ownerName: currentUser ? currentUser.displayName : "Team",
        builtin: false,
        config: cfg
      };

      workspace.customThemes = [...(workspace.customThemes || []), newTheme];
      const board = getActiveBoard();
      if (board) {
        board.themeId = newTheme.id;
        themeBuilderState.originalThemeId = newTheme.id;
      }

      if (currentUser && currentUser.isCloud && sbClient) {
        await sbClient.from("app_custom_themes").upsert({
          id: newTheme.id,
          owner_id: currentUser.id,
          owner_name: currentUser.displayName,
          name: newTheme.name,
          config: newTheme.config,
          is_shared: true
        });
      }

      saveActiveBoard(`สร้างและใช้ธีมใหม่ "${newTheme.emoji} ${newTheme.name}"`);
      applyActiveBoardTheme();
      renderThemeSwatches();
      els.ctNameInput.value = "";
      showToast(`บันทึกธีม "${newTheme.emoji} ${newTheme.name}" เรียบร้อย! ✨`);
    });

    // Column Modal
    els.columnForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const board = getActiveBoard();
      const title = els.columnTitleInput.value.trim();
      if (!title || !board) return;
      const emoji = els.columnEmojiInput.value.trim() || "📌";
      const accent = els.columnAccentInput.value || "#3b82f6";
      const id = els.columnIdInput.value;

      if (id) {
        const col = board.columns.find((c) => c.id === id);
        if (col) { col.title = title; col.emoji = emoji; col.accent = accent; }
        saveActiveBoard(`แก้ไขคอลัมน์ "${emoji} ${title}"`);
      } else {
        board.columns.push({ id: uid("col"), title, emoji, accent });
        saveActiveBoard(`เพิ่มคอลัมน์ "${emoji} ${title}"`);
      }
      renderAll();
      els.columnModalBackdrop.classList.add("hidden");
    });
    els.columnModalClose.addEventListener("click", () => els.columnModalBackdrop.classList.add("hidden"));
    els.columnCancelBtn.addEventListener("click", () => els.columnModalBackdrop.classList.add("hidden"));
    els.columnModalBackdrop.addEventListener("click", (e) => { if (e.target === els.columnModalBackdrop) els.columnModalBackdrop.classList.add("hidden"); });

    // Supabase Cloud Settings Modal
    els.syncForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      cloudCfg.url = els.syncUrlInput.value.trim().replace(/\/+$/, "");
      cloudCfg.anonKey = els.syncKeyInput.value.trim();
      localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cloudCfg));
      initSupabaseClient();
      els.syncModalBackdrop.classList.add("hidden");
      updateAuthCloudBanner();
      if (isCloudConfigured()) {
        showToast("บันทึกค่า Supabase แล้ว — กรุณาเข้าสู่ระบบบัญชี Cloud 🟢");
        if (currentUser && !currentUser.isCloud) {
          await handleLogout();
        }
      } else {
        showToast("สลับกลับเป็นโหมด Local แล้ว");
      }
    });

    els.syncDisconnectBtn.addEventListener("click", async () => {
      cloudCfg = { url: "", anonKey: "" };
      localStorage.removeItem(CLOUD_CFG_KEY);
      initSupabaseClient();
      els.syncModalBackdrop.classList.add("hidden");
      updateAuthCloudBanner();
      showToast("ตัดการเชื่อมต่อ Supabase Cloud แล้ว");
      if (currentUser && currentUser.isCloud) await handleLogout();
    });

    els.syncModalClose.addEventListener("click", () => els.syncModalBackdrop.classList.add("hidden"));
    els.syncCancelBtn.addEventListener("click", () => els.syncModalBackdrop.classList.add("hidden"));
    els.syncModalBackdrop.addEventListener("click", (e) => { if (e.target === els.syncModalBackdrop) els.syncModalBackdrop.classList.add("hidden"); });

    // Activity Modal
    els.activityModalClose.addEventListener("click", () => els.activityModalBackdrop.classList.add("hidden"));
    els.activityModalBackdrop.addEventListener("click", (e) => { if (e.target === els.activityModalBackdrop) els.activityModalBackdrop.classList.add("hidden"); });

    // Global Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCardModal();
        closeBoardModal();
        closeThemeStudio();
        els.joinBoardBackdrop.classList.add("hidden");
        els.membersModalBackdrop.classList.add("hidden");
        els.columnModalBackdrop.classList.add("hidden");
        els.syncModalBackdrop.classList.add("hidden");
        els.activityModalBackdrop.classList.add("hidden");
        els.toolsDropdown.classList.remove("open");
      }
    });
  }

  // =========================================================================
  // App Bootstrap
  // =========================================================================
  async function bootstrap() {
    bindEvents();
    initSupabaseClient();

    // 1) Check Supabase Auth Session if Cloud configured
    if (isCloudConfigured() && sbClient) {
      try {
        const { data } = await sbClient.auth.getSession();
        if (data && data.session && data.session.user) {
          const user = await hydrateSupabaseProfile(data.session.user);
          await enterWorkspaceWithUser(user);
          return;
        }
      } catch (e) {}
      showAuthScreen();
      return;
    }

    // 2) Check Local Session
    try {
      const raw = localStorage.getItem(LOCAL_SESSION_KEY);
      if (raw) {
        const savedUser = JSON.parse(raw);
        if (savedUser && savedUser.id) {
          await enterWorkspaceWithUser(savedUser);
          return;
        }
      }
    } catch (e) {}

    showAuthScreen();
  }

  bootstrap();
})();
