<script>
  import { store } from '../lib/store.svelte.js';

  function closeSidebar() {
    if (window.innerWidth <= 960) {
      store.mobileSidebarOpen = false;
    } else {
      store.workspace.sidebarCollapsed = true;
      store.saveLocal();
    }
  }
</script>

<aside class="app-sidebar liquid-glass" aria-label="เมนูบอร์ดและเครื่องมือ">
  <div class="sidebar-top">
    <div class="sidebar-brand">
      <div class="brand-note brand-note-sm" aria-hidden="true">
        <span class="brand-tape"></span>
        <span>📌</span>
      </div>
      <div class="sidebar-brand-text">
        <strong>RRC Studio</strong>
        <small>Liquid Glass · Svelte 5</small>
      </div>
    </div>
    <button type="button" class="col-icon-btn" title="พับแถบด้านข้าง" onclick={closeSidebar}>◀</button>
  </div>

  {#if store.currentUser}
    <div class="sidebar-user">
      <div class="user-avatar" style="background: {store.currentUser.avatarColor || 'var(--accent-primary)'}">
        {store.currentUser.avatarEmoji || '✨'}
      </div>
      <div class="user-info">
        <div class="user-name-row">
          <strong>{store.currentUser.displayName}</strong>
          <span class="user-role-pill">{store.currentUser.roleTag || 'Member'}</span>
        </div>
        <span class="user-mode-label">
          {store.currentUser.isCloud ? '🟢 Supabase Cloud' : '💾 Local Account'}
        </span>
      </div>
    </div>
  {/if}

  <div class="sidebar-section">
    <div class="sidebar-section-header">
      <span>บอร์ดทั้งหมด ({store.workspace.boards.length})</span>
      <button type="button" class="col-icon-btn" title="สร้างบอร์ดใหม่" onclick={() => (store.ui.boardModal = { open: true, editBoardId: null })}>＋</button>
    </div>

    <div class="sidebar-board-list">
      {#each store.workspace.boards as b (b.id)}
        <button
          type="button"
          class="sidebar-board-item"
          class:active={b.id === store.workspace.activeBoardId}
          onclick={() => store.selectBoard(b.id)}
        >
          <span class="sb-item-left">
            <span>{b.icon || '📌'}</span>
            <span class="sb-item-title">{b.title}</span>
          </span>
          <span class="sb-item-count">{(b.cards || []).length}</span>
        </button>
      {/each}
    </div>

    <div class="sidebar-board-actions">
      <button type="button" class="sidebar-action-btn primary" onclick={() => (store.ui.boardModal = { open: true, editBoardId: null })}>
        ＋ สร้างบอร์ดใหม่
      </button>
      <button type="button" class="sidebar-action-btn" onclick={() => (store.ui.joinModalOpen = true)}>
        🔑 เข้าบอร์ดด้วยรหัสเชิญ
      </button>
    </div>
  </div>

  <div class="sidebar-section">
    <div class="sidebar-section-header">
      <span>ตกแต่ง &amp; ทีม</span>
    </div>
    <button type="button" class="sidebar-nav-btn" onclick={() => { store.mobileSidebarOpen = false; store.ui.themeStudioOpen = true; }}>
      <span>🎨</span> Theme Studio (สร้างธีมเอง)
    </button>
    <button type="button" class="sidebar-nav-btn" onclick={() => { store.mobileSidebarOpen = false; store.ui.membersModalOpen = true; }}>
      <span>👥</span> สมาชิก &amp; แชร์บอร์ด
    </button>
    <button type="button" class="sidebar-nav-btn" onclick={() => { store.mobileSidebarOpen = false; store.ui.activityModalOpen = true; }}>
      <span>📜</span> ประวัติอัปเดตบอร์ด
    </button>
    <button type="button" class="sidebar-nav-btn" onclick={() => { store.mobileSidebarOpen = false; store.ui.cloudModalOpen = true; }}>
      <span>☁️</span> ตั้งค่า Supabase (.env)
    </button>
  </div>

  <div class="sidebar-footer">
    <button type="button" class="sidebar-logout-btn" onclick={() => store.logout()}>🚪 ออกจากระบบ</button>
  </div>
</aside>
