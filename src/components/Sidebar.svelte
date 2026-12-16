<script>
  import { store, isInstructorRole, getAvatarInitials } from '../lib/store.svelte.js';
  import { pwa } from '../lib/pwa.svelte.js';
  import Icon from './Icon.svelte';

  function closeSidebar() {
    if (window.innerWidth <= 960) {
      store.mobileSidebarOpen = false;
    } else {
      store.workspace.sidebarCollapsed = true;
      store.savePrefs();
    }
  }
</script>

<aside class="app-sidebar liquid-glass" aria-label="เมนูบอร์ดและเครื่องมือ">
  <div class="sidebar-top">
    <div class="sidebar-brand">
      <div class="brand-mark brand-mark-sm" aria-hidden="true">
        <Icon name="layers" size={16} strokeWidth={2} />
      </div>
      <div class="sidebar-brand-text">
        <strong>GlassBoard</strong>
        <small>Classroom &amp; Workspace</small>
      </div>
    </div>
    <button
      type="button"
      class="col-icon-btn"
      title="พับแถบด้านข้าง"
      aria-label="พับแถบด้านข้าง"
      onclick={closeSidebar}
    >
      <Icon name="chevronLeft" size={17} />
    </button>
  </div>

  {#if store.currentUser}
    {@const userIsInst = isInstructorRole(store.currentUser.roleTag)}
    <button
      type="button"
      class="sidebar-user"
      title="คลิกเพื่อแก้ไขโปรไฟล์และบทบาทของคุณ"
      onclick={() => { store.mobileSidebarOpen = false; store.ui.profileModalOpen = true; }}
    >
      <div class="user-avatar" style="background: {store.currentUser.avatarColor || 'var(--accent-primary)'}">
        {#if store.currentUser.avatarUrl}
          <img src={store.currentUser.avatarUrl} alt={store.currentUser.displayName} referrerpolicy="no-referrer" />
        {:else}
          {getAvatarInitials(store.currentUser.displayName)}
        {/if}
      </div>
      <div class="user-info">
        <div class="user-name-row">
          <strong>{store.currentUser.displayName}</strong>
          {#if userIsInst}
            <span class="role-badge-instructor">
              <Icon name="graduationCap" size={11} />
              <span>{store.currentUser.roleTag}</span>
            </span>
          {:else}
            <span class="user-role-pill">{store.currentUser.roleTag || 'นักศึกษา'}</span>
          {/if}
        </div>
        <span class="user-mode-label">
          <span class="status-dot" class:live={store.currentUser.isCloud}></span>
          <span>{store.currentUser.isCloud ? 'ซิงค์ Cloud อัตโนมัติ' : 'บันทึกบนเครื่อง (Local)'}</span>
        </span>
      </div>
      <span class="user-edit-hint" aria-hidden="true">
        <Icon name="edit" size={14} />
      </span>
    </button>
  {/if}

  <div class="sidebar-section">
    <div class="sidebar-section-header">
      <span class="tabular-nums">ห้องเรียน &amp; บอร์ด ({store.workspace.boards.length})</span>
      <button
        type="button"
        class="col-icon-btn"
        title="สร้างห้องเรียนหรือบอร์ดใหม่"
        aria-label="สร้างห้องเรียนหรือบอร์ดใหม่"
        onclick={() => { store.mobileSidebarOpen = false; store.ui.boardModal = { open: true, editBoardId: null }; }}
      >
        <Icon name="plus" size={16} />
      </button>
    </div>

    {#if store.workspace.boards.length === 0}
      <div class="sidebar-empty-hint">ยังไม่มีบอร์ด — กดสร้างห้องเรียนใหม่หรือเข้าร่วมด้วยรหัสเชิญ</div>
    {:else}
      <div class="sidebar-board-list">
        {#each store.workspace.boards as b (b.id)}
          <button
            type="button"
            class="sidebar-board-item"
            class:active={b.id === store.workspace.activeBoardId}
            onclick={() => store.selectBoard(b.id)}
          >
            <span class="sb-item-left">
              <span class="sb-item-dot" aria-hidden="true"></span>
              <span class="sb-item-title">{b.title}</span>
            </span>
            <span class="sb-item-count">{(b.cards || []).length}</span>
          </button>
        {/each}
      </div>
    {/if}

    <div class="sidebar-board-actions">
      <button
        type="button"
        class="sidebar-action-btn primary"
        onclick={() => { store.mobileSidebarOpen = false; store.ui.boardModal = { open: true, editBoardId: null }; }}
      >
        <Icon name="plus" size={15} />
        <span>สร้างห้องเรียน / บอร์ดใหม่</span>
      </button>
      <button
        type="button"
        class="sidebar-action-btn"
        onclick={() => { store.mobileSidebarOpen = false; store.ui.joinModalOpen = true; }}
      >
        <Icon name="key" size={15} />
        <span>เข้าร่วมด้วยรหัสห้อง</span>
      </button>
    </div>
  </div>

  <div class="sidebar-section">
    <div class="sidebar-section-header">
      <span>เครื่องมือห้องเรียน &amp; ธีม</span>
    </div>
    {#if store.activeBoard}
      <button
        type="button"
        class="sidebar-nav-btn"
        onclick={() => { store.mobileSidebarOpen = false; store.ui.codeOverlayOpen = true; }}
      >
        <Icon name="qrCode" size={16} />
        <span>ฉายรหัส &amp; QR เข้าห้อง</span>
      </button>
      <button
        type="button"
        class="sidebar-nav-btn"
        onclick={() => { store.mobileSidebarOpen = false; store.ui.summaryModalOpen = true; }}
      >
        <Icon name="barChart" size={16} />
        <span>สรุปการมีส่วนร่วม &amp; Export</span>
      </button>
      <button
        type="button"
        class="sidebar-nav-btn"
        onclick={() => { store.mobileSidebarOpen = false; store.ui.membersModalOpen = true; }}
      >
        <Icon name="users" size={16} />
        <span>สมาชิก &amp; สิทธิ์ห้องเรียน</span>
      </button>
      <button
        type="button"
        class="sidebar-nav-btn"
        onclick={() => { store.mobileSidebarOpen = false; store.ui.activityModalOpen = true; }}
      >
        <Icon name="history" size={16} />
        <span>ประวัติการอัปเดต</span>
      </button>
    {/if}
    <button
      type="button"
      class="sidebar-nav-btn"
      onclick={() => { store.mobileSidebarOpen = false; store.ui.themeStudioOpen = true; }}
    >
      <Icon name="palette" size={16} />
      <span>Theme Studio</span>
    </button>
    {#if pwa.showInstallButton}
      <button
        type="button"
        class="sidebar-nav-btn"
        onclick={() => { store.mobileSidebarOpen = false; pwa.triggerInstall(); }}
      >
        <Icon name="smartphone" size={16} />
        <span>ติดตั้งเป็นแอพ (iOS / Android)</span>
      </button>
    {/if}
  </div>

  <div class="sidebar-footer">
    <button type="button" class="sidebar-logout-btn" onclick={() => store.logout()}>
      <Icon name="logout" size={15} />
      <span>ออกจากระบบ</span>
    </button>
  </div>
</aside>
