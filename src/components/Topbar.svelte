<script>
  import { store, NOTE_COLORS, todayIso } from '../lib/store.svelte.js';

  let menuOpen = $state(false);
  let fileInput = $state(null);

  const activeMemberMeta = $derived.by(() => {
    if (!store.activeBoard?.useMemberTabs) return null;
    const tab = store.workspace.activeMemberTab;
    if (tab === 'all') return null;
    if (tab === 'unassigned') return { displayName: 'ยังไม่ระบุผู้รับผิดชอบ', roleTag: '', avatarEmoji: '❔' };
    return store.resolveMember(tab);
  });

  function toggleSidebar() {
    if (window.innerWidth <= 960) {
      store.mobileSidebarOpen = !store.mobileSidebarOpen;
    } else {
      store.workspace.sidebarCollapsed = !store.workspace.sidebarCollapsed;
      store.savePrefs();
    }
  }

  function handleTitleBlur(e) {
    const board = store.activeBoard;
    if (!board || !store.canEditActiveBoard) return;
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

{#if store.activeBoard}
  <!-- Floating Liquid Glass Toolbar -->
  <header class="topbar liquid-glass">
    <div class="topbar-left">
      <button
        type="button"
        class="btn btn-glass btn-icon-sq"
        title="เปิด/พับแถบบอร์ด"
        aria-label="เปิดหรือพับแถบบอร์ด"
        onclick={toggleSidebar}
      >
        ☰
      </button>

      {#if store.canEditActiveBoard}
        <button
          type="button"
          class="board-icon-badge"
          title="ตั้งค่าบอร์ดนี้"
          aria-label="ตั้งค่าบอร์ดนี้"
          onclick={() => (store.ui.boardModal = { open: true, editBoardId: store.activeBoard?.id })}
        >
          {store.activeBoard.icon || '📌'}
        </button>
      {:else}
        <div class="board-icon-badge" aria-hidden="true">{store.activeBoard.icon || '📌'}</div>
      {/if}

      <div class="brand-text">
        <div class="brand-title-row">
          {#if store.canEditActiveBoard}
            <h1
              class="board-title"
              contenteditable="true"
              spellcheck="false"
              title="คลิกเพื่อแก้ชื่อบอร์ด"
              onblur={handleTitleBlur}
              onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }}
            >
              {store.activeBoard.title || 'Untitled Board'}
            </h1>
          {:else}
            <h1 class="board-title">{store.activeBoard.title || 'Untitled Board'}</h1>
          {/if}

          {#if store.currentUser?.isCloud && store.cloud.configured}
            <button
              type="button"
              class="sync-pill sync-pill-btn"
              class:sync-live={store.cloud.connected && !store.cloud.lastError && !store.cloud.pendingSync}
              class:sync-pending={store.cloud.pendingSync}
              class:sync-error={Boolean(store.cloud.lastError) && !store.cloud.pendingSync}
              title="คลิกเพื่อซิงค์บอร์ดผ่าน REST API ทันที (อัตโนมัติทุก 4 วิ)"
              onclick={() => store.syncNow()}
            >
              {#if store.cloud.saving || store.cloud.syncing}
                ☁️ กำลังซิงค์...
              {:else if store.cloud.pendingSync}
                🟠 รอซิงค์ (ลองใหม่)
              {:else if store.cloud.lastError}
                ⚠ ซิงค์ขัดข้อง (ลองใหม่)
              {:else if store.cloud.connected}
                🟢 REST Sync
              {:else}
                ⏳ กำลังเชื่อม...
              {/if}
            </button>
          {:else}
            <span class="sync-pill">💾 โหมด Local</span>
          {/if}

          {#if !store.canEditActiveBoard}
            <span class="viewer-pill">👁️ ดูอย่างเดียว</span>
          {/if}
        </div>
        <p class="board-subtitle">
          {store.activeBoard.subtitle || `รหัสเชิญทีม: ${store.activeBoard.inviteCode || '—'}`}
        </p>
      </div>
    </div>

    <div class="topbar-center">
      <div class="progress-widget">
        <div class="progress-meta">
          <span class="progress-label">
            {activeMemberMeta ? `${activeMemberMeta.avatarEmoji || ''} ${activeMemberMeta.displayName}` : 'ความคืบหน้า'}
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

      {#if store.canEditActiveBoard}
        <button
          type="button"
          class="btn btn-primary"
          onclick={() => (store.ui.cardModal = { open: true, cardId: null, mode: 'create', defaultColId: null })}
        >
          <span>＋</span> แปะ Post-it
        </button>
      {/if}

      <div class="dropdown">
        <button
          type="button"
          class="btn btn-glass btn-icon-sq"
          title="จัดการบอร์ด"
          aria-label="จัดการบอร์ด"
          onclick={(e) => { e.stopPropagation(); menuOpen = !menuOpen; }}
        >
          ⚙️
        </button>

        {#if menuOpen}
          <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
          <div class="dropdown-menu liquid-glass-strong" onclick={(e) => e.stopPropagation()}>
            {#if store.canEditActiveBoard}
              <button
                type="button"
                class="dropdown-item"
                onclick={() => { menuOpen = false; store.ui.boardModal = { open: true, editBoardId: store.activeBoard?.id }; }}
              >
                ✎ ตั้งค่าบอร์ดนี้ (ชื่อ/ไอคอน/ธีม)
              </button>
            {/if}
            <button
              type="button"
              class="dropdown-item"
              onclick={() => { menuOpen = false; store.ui.activityModalOpen = true; }}
            >
              📜 ประวัติการอัปเดตบอร์ด
            </button>
            <div class="dropdown-divider"></div>
            <button type="button" class="dropdown-item" onclick={exportJson}>💾 ส่งออกบอร์ดเป็น JSON</button>
            {#if store.canEditActiveBoard}
              <button
                type="button"
                class="dropdown-item"
                onclick={() => { menuOpen = false; fileInput.value = ''; fileInput.click(); }}
              >
                📂 นำเข้าบอร์ดจาก JSON
              </button>
              <div class="dropdown-divider"></div>
              <button
                type="button"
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
            {/if}
          </div>
        {/if}
      </div>
      <input bind:this={fileInput} type="file" accept="application/json" hidden onchange={onFileSelected} />
    </div>
  </header>

  <!-- Dynamic Member Filter Capsule Bar -->
  {#if store.activeBoard.useMemberTabs && store.activeBoardMembers.length > 0}
    <nav class="board-switcher-bar liquid-glass" aria-label="กรองตามสมาชิกในบอร์ด">
      <div class="board-tabs" role="tablist">
        <button
          type="button"
          class="board-tab"
          class:active={store.workspace.activeMemberTab === 'all'}
          style="--tab-accent: var(--accent-primary)"
          onclick={() => { store.workspace.activeMemberTab = 'all'; }}
        >
          <span>🌐</span>
          <span>ทั้งหมด</span>
          <span class="board-tab-count">{store.getMemberTabCount('all')}</span>
        </button>

        {#each store.activeBoardMembers as m (m.userId)}
          <button
            type="button"
            class="board-tab"
            class:active={store.workspace.activeMemberTab === m.userId}
            style="--tab-accent: {m.avatarColor || 'var(--accent-primary)'}"
            onclick={() => { store.workspace.activeMemberTab = m.userId; }}
          >
            <span>{m.avatarEmoji || '✨'}</span>
            <span>{m.displayName}</span>
            <span class="board-tab-count">{store.getMemberTabCount(m.userId)}</span>
          </button>
        {/each}

        {#if store.getMemberTabCount('unassigned') > 0}
          <button
            type="button"
            class="board-tab"
            class:active={store.workspace.activeMemberTab === 'unassigned'}
            style="--tab-accent: #64748b"
            onclick={() => { store.workspace.activeMemberTab = 'unassigned'; }}
          >
            <span>❔</span>
            <span>ยังไม่ระบุคน</span>
            <span class="board-tab-count">{store.getMemberTabCount('unassigned')}</span>
          </button>
        {/if}
      </div>

      {#if activeMemberMeta?.roleTag}
        <div class="board-role-banner" style="--banner-accent: {activeMemberMeta.avatarColor || 'var(--accent-primary)'}">
          {activeMemberMeta.avatarEmoji} {activeMemberMeta.displayName} · {activeMemberMeta.roleTag}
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
        placeholder="ค้นหาชื่องาน, แท็ก, อ้างอิง, ผู้รับผิดชอบ..."
        autocomplete="off"
      />
    </div>

    {#if store.boardCategories.length > 0}
      <div class="filter-group">
        <span class="filter-label">แท็ก:</span>
        <div class="chip-list">
          <button
            type="button"
            class="filter-chip"
            class:active={store.filters.category === 'all'}
            onclick={() => (store.filters.category = 'all')}
          >
            ทั้งหมด
          </button>
          {#each store.boardCategories as cat}
            <button
              type="button"
              class="filter-chip"
              class:active={store.filters.category === cat}
              onclick={() => (store.filters.category = cat)}
            >
              {cat}
            </button>
          {/each}
        </div>
      </div>
    {/if}

    <div class="filter-group">
      <span class="filter-label">สีโน้ต:</span>
      <div class="color-dot-list">
        {#each NOTE_COLORS as c}
          <button
            type="button"
            class="color-dot dot-{c.id}"
            class:active={store.filters.color === c.id}
            title="กรองสี{c.label}"
            aria-label="กรองสี{c.label}"
            onclick={() => (store.filters.color = store.filters.color === c.id ? 'all' : c.id)}
          ></button>
        {/each}
      </div>
    </div>

    <button
      type="button"
      class="btn btn-glass btn-compact"
      class:active={store.workspace.compactMode}
      onclick={() => { store.workspace.compactMode = !store.workspace.compactMode; store.savePrefs(); }}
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
{/if}
