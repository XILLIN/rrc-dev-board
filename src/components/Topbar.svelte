<script>
  import { store, NOTE_COLORS, ROLE_TABS, todayIso } from '../lib/store.svelte.js';

  let menuOpen = $state(false);
  let fileInput = $state(null);

  const activeRoleMeta = $derived(
    store.activeBoard?.useRoleTabs
      ? ROLE_TABS.find((t) => t.id === store.workspace.activeRoleTab) || ROLE_TABS[0]
      : null
  );

  function toggleSidebar() {
    if (window.innerWidth <= 960) {
      store.mobileSidebarOpen = !store.mobileSidebarOpen;
    } else {
      store.workspace.sidebarCollapsed = !store.workspace.sidebarCollapsed;
      store.saveLocal();
    }
  }

  function handleTitleBlur(e) {
    const board = store.activeBoard;
    if (!board) return;
    const next = e.currentTarget.textContent.trim() || 'Untitled Board';
    e.currentTarget.textContent = next;
    if (board.title !== next) {
      board.title = next;
      store.persistActiveBoard(`เปลี่ยนชื่อบอร์ดเป็น "${next}"`);
    }
  }

  function exportJson() {
    menuOpen = false;
    const board = store.activeBoard;
    if (!board) return;
    const blob = new Blob([JSON.stringify(board, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${board.id}-${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    store.addToast('ส่งออกบอร์ดเป็น JSON แล้ว 💾');
  }

  function onFileSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        store.importBoardData(JSON.parse(String(reader.result)));
      } catch (err) {
        alert(err?.message || 'ไฟล์ JSON ไม่ถูกต้อง');
      }
    };
    reader.readAsText(file);
  }
</script>

<svelte:window onclick={() => (menuOpen = false)} />

<!-- Floating Liquid Glass Toolbar -->
<header class="topbar liquid-glass">
  <div class="topbar-left">
    <button type="button" class="btn btn-glass btn-icon-sq" title="เปิด/พับแถบบอร์ด" onclick={toggleSidebar}>☰</button>
    <button
      type="button"
      class="board-icon-badge"
      title="ตั้งค่าบอร์ดนี้"
      onclick={() => (store.ui.boardModal = { open: true, editBoardId: store.activeBoard?.id })}
    >
      {store.activeBoard?.icon || '📌'}
    </button>

    <div class="brand-text">
      <div class="brand-title-row">
        <h1
          class="board-title"
          contenteditable="true"
          spellcheck="false"
          title="คลิกเพื่อแก้ชื่อบอร์ด"
          onblur={handleTitleBlur}
          onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }}
        >
          {store.activeBoard?.title || 'Untitled Board'}
        </h1>

        <button
          type="button"
          class="sync-pill"
          class:sync-live={store.currentUser?.isCloud && store.cloud.connected && !store.cloud.lastError}
          class:sync-error={Boolean(store.cloud.lastError)}
          onclick={() => (store.ui.cloudModalOpen = true)}
          title="สถานะการซิงค์ Cloud (คลิกเพื่อตั้งค่า)"
        >
          {#if store.currentUser?.isCloud && store.cloud.configured}
            {#if store.cloud.lastError}
              ⚠ ซิงค์ขัดข้อง
            {:else if store.cloud.saving}
              ☁️ กำลังซิงค์...
            {:else if store.cloud.connected}
              🟢 ซิงค์สด
            {:else}
              ⏳ กำลังเชื่อม...
            {/if}
          {:else}
            💾 Local (ต่อ Cloud)
          {/if}
        </button>

        {#if store.currentUser?.isCloud && store.cloud.connected && store.cloud.onlineActors.length > 0}
          <span class="presence-pill">
            👥 {store.cloud.onlineActors.length}: {store.cloud.onlineActors.slice(0, 3).join(' · ')}
          </span>
        {/if}
      </div>
      <p class="board-subtitle">
        {store.activeBoard?.subtitle || `รหัสเชิญทีม: ${store.activeBoard?.inviteCode || 'RRC-TEAM'}`}
      </p>
    </div>
  </div>

  <div class="topbar-center">
    <div class="progress-widget">
      <div class="progress-meta">
        <span class="progress-label">
          {activeRoleMeta && activeRoleMeta.id !== 'all' ? activeRoleMeta.shortName : 'ความคืบหน้า'}
        </span>
        <strong class="progress-value">
          เสร็จแล้ว {store.progress.done}/{store.progress.total} ({store.progress.pct}%)
        </strong>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: {store.progress.pct}%"></div>
      </div>
    </div>
  </div>

  <div class="topbar-right">
    <button type="button" class="btn btn-glass" onclick={() => (store.ui.themeStudioOpen = true)}>🎨 ธีม</button>
    <button type="button" class="btn btn-glass" onclick={() => (store.ui.membersModalOpen = true)}>👥 แชร์</button>
    <button
      type="button"
      class="btn btn-primary"
      onclick={() => (store.ui.cardModal = { open: true, cardId: null, mode: 'create', defaultColId: null })}
    >
      <span>＋</span> แปะ Post-it
    </button>

    <div class="dropdown">
      <button
        type="button"
        class="btn btn-glass btn-icon-sq"
        title="จัดการบอร์ด"
        onclick={(e) => { e.stopPropagation(); menuOpen = !menuOpen; }}
      >
        ⚙️
      </button>

      {#if menuOpen}
        <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
        <div class="dropdown-menu liquid-glass-strong" onclick={(e) => e.stopPropagation()}>
          <button class="dropdown-item" onclick={() => { menuOpen = false; store.ui.boardModal = { open: true, editBoardId: store.activeBoard?.id }; }}>
            ✎ ตั้งค่าบอร์ดนี้ (ชื่อ/ไอคอน/ธีม)
          </button>
          <button class="dropdown-item" onclick={() => { menuOpen = false; store.ui.activityModalOpen = true; }}>
            📜 ประวัติการอัปเดตบอร์ด
          </button>
          <button class="dropdown-item" onclick={() => { menuOpen = false; store.ui.cloudModalOpen = true; }}>
            ☁️ ตั้งค่า Supabase Cloud (.env)
          </button>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item" onclick={exportJson}>💾 ส่งออกบอร์ดเป็น JSON</button>
          <button class="dropdown-item" onclick={() => { menuOpen = false; fileInput.value = ''; fileInput.click(); }}>
            📂 นำเข้าบอร์ดจาก JSON
          </button>
          <div class="dropdown-divider"></div>
          <button
            class="dropdown-item"
            onclick={() => {
              menuOpen = false;
              if (confirm('รีเซ็ตบอร์ดปัจจุบันกลับเป็นข้อมูล 53 ระบบเริ่มต้นของ Reruncommu ใช่ไหม?')) {
                store.resetActiveBoardToDefault();
              }
            }}
          >
            🔄 รีเซ็ตบอร์ด RRC เป็นค่าเริ่มต้น
          </button>
          <button
            class="dropdown-item danger"
            onclick={() => {
              menuOpen = false;
              if (confirm('ลบ Post-it ทั้งหมดในบอร์ดนี้ใช่ไหม?')) {
                store.clearActiveBoardCards();
              }
            }}
          >
            🗑️ ล้าง Post-it ทั้งหมดในบอร์ดนี้
          </button>
        </div>
      {/if}
    </div>
    <input bind:this={fileInput} type="file" accept="application/json" hidden onchange={onFileSelected} />
  </div>
</header>

<!-- Role Capsule Switcher (Por / Syn / Moomin / Team) -->
{#if store.activeBoard?.useRoleTabs}
  <nav class="board-switcher-bar liquid-glass" aria-label="มุมมองแยกตามหน้าที่">
    <div class="board-tabs" role="tablist">
      {#each ROLE_TABS as tab (tab.id)}
        <button
          type="button"
          class="board-tab"
          class:active={store.workspace.activeRoleTab === tab.id}
          style="--tab-accent: {tab.accent}"
          onclick={() => { store.workspace.activeRoleTab = tab.id; store.saveLocal(); }}
        >
          <span>{tab.icon}</span>
          <span>{tab.shortName}</span>
          <span class="board-tab-count">{store.getRoleTabCount(tab.id)}</span>
        </button>
      {/each}
    </div>

    {#if activeRoleMeta}
      <div class="board-role-banner" style="--banner-accent: {activeRoleMeta.accent}">
        {activeRoleMeta.roleSummary || activeRoleMeta.name}
      </div>
    {/if}
  </nav>
{/if}

<!-- Filter & Search Pill Bar -->
<section class="filterbar liquid-glass" aria-label="ค้นหาและกรอง Post-it">
  <div class="search-box">
    <span class="search-icon" aria-hidden="true">🔍</span>
    <input
      type="search"
      bind:value={store.filters.query}
      placeholder="ค้นหาชื่อระบบ, โฟลเดอร์, คำสั่ง, SQL, Export, หน้าที่..."
      autocomplete="off"
    />
  </div>

  <div class="filter-group">
    <span class="filter-label">หมวดหมู่:</span>
    <div class="chip-list">
      <button
        class="filter-chip"
        class:active={store.filters.category === 'all'}
        onclick={() => (store.filters.category = 'all')}
      >
        ทั้งหมด
      </button>
      {#each store.boardCategories as cat}
        <button
          class="filter-chip"
          class:active={store.filters.category === cat}
          onclick={() => (store.filters.category = cat)}
        >
          {cat}
        </button>
      {/each}
    </div>
  </div>

  <div class="filter-group">
    <span class="filter-label">สีโน้ต:</span>
    <div class="color-dot-list">
      {#each NOTE_COLORS as c}
        <button
          type="button"
          class="color-dot dot-{c.id}"
          class:active={store.filters.color === c.id}
          title="กรองสี{c.label}"
          onclick={() => (store.filters.color = store.filters.color === c.id ? 'all' : c.id)}
        ></button>
      {/each}
    </div>
  </div>

  <button
    type="button"
    class="btn btn-glass btn-compact"
    class:active={store.workspace.compactMode}
    onclick={() => { store.workspace.compactMode = !store.workspace.compactMode; store.saveLocal(); }}
  >
    {store.workspace.compactMode ? '📌 แบบเต็ม' : '📋 แบบย่อ'}
  </button>

  {#if store.hasActiveFilters}
    <button
      type="button"
      class="btn btn-subtle"
      onclick={() => { store.filters.query = ''; store.filters.category = 'all'; store.filters.color = 'all'; }}
    >
      ล้างตัวกรอง ✕
    </button>
  {/if}
</section>
