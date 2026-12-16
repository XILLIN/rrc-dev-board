<script>
  import { store, NOTE_COLORS, todayIso, isInstructorRole } from '../lib/store.svelte.js';
  import Icon from './Icon.svelte';

  let menuOpen = $state(false);
  let fileInput = $state(null);

  const activeMemberMeta = $derived.by(() => {
    if (!store.activeBoard?.useMemberTabs) return null;
    const tab = store.workspace.activeMemberTab;
    if (tab === 'all') return null;
    if (tab === 'unassigned') return { displayName: 'ยังไม่ระบุผู้รับผิดชอบ', roleTag: '' };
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
    store.addToast('ส่งออกบอร์ดเป็นไฟล์ JSON แล้ว');
  }

  function onFileSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        store.importBoardData(JSON.parse(String(reader.result)));
      } catch (err) {
        store.addToast(err?.message || 'ไฟล์ JSON ไม่ถูกต้อง');
      }
    };
    reader.readAsText(file);
  }

  async function onClearAllCards() {
    menuOpen = false;
    const ok = await store.requestConfirm({
      title: 'ล้างโน้ตทั้งหมดในบอร์ดนี้?',
      message: 'โน้ตทุกใบในคอลัมน์ทั้งหมดจะถูกลบออกอย่างถาวรและไม่สามารถกู้คืนได้',
      confirmLabel: 'ล้างโน้ตทั้งหมด',
      danger: true
    });
    if (ok) store.clearActiveBoardCards();
  }
</script>

<svelte:window onclick={() => (menuOpen = false)} />

{#if store.activeBoard}
  <!-- Tier 1: Primary Floating Liquid Glass Toolbar -->
  <header class="topbar liquid-glass">
    <div class="topbar-left">
      <button
        type="button"
        class="btn btn-glass btn-icon-sq"
        title="เปิดหรือพับแถบด้านข้าง"
        aria-label="เปิดหรือพับแถบด้านข้าง"
        onclick={toggleSidebar}
      >
        <Icon name="sidebar" size={17} />
      </button>

      <div class="brand-text">
        <div class="brand-title-row">
          {#if store.canEditActiveBoard}
            <h1
              class="board-title"
              contenteditable="true"
              spellcheck="false"
              title="คลิกเพื่อแก้ไขชื่อบอร์ด"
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
              title="คลิกเพื่อซิงค์บอร์ดล่าสุดทันที (อัตโนมัติทุก 4 วินาที)"
              onclick={() => store.syncNow()}
            >
              <span
                class="status-dot"
                class:live={store.cloud.connected && !store.cloud.lastError && !store.cloud.pendingSync}
                class:warn={store.cloud.pendingSync || store.cloud.saving || store.cloud.syncing}
                class:err={Boolean(store.cloud.lastError) && !store.cloud.pendingSync}
              ></span>
              <span>
                {#if store.cloud.saving || store.cloud.syncing}
                  กำลังซิงค์...
                {:else if store.cloud.pendingSync}
                  รอซิงค์
                {:else if store.cloud.lastError}
                  ลองซิงค์ใหม่
                {:else if store.cloud.connected}
                  ซิงค์สด
                {:else}
                  กำลังเชื่อม
                {/if}
              </span>
            </button>
          {:else}
            <span class="sync-pill">
              <span class="status-dot"></span>
              <span>Local</span>
            </span>
          {/if}

          {#if !store.canEditActiveBoard}
            <span class="viewer-pill">
              <Icon name="lock" size={12} />
              <span>ดูอย่างเดียว</span>
            </span>
          {/if}
        </div>
        <p class="board-subtitle">
          {store.activeBoard.subtitle || `รหัสห้องเรียน ${store.activeBoard.inviteCode || '—'}`}
        </p>
      </div>
    </div>

    <div class="topbar-center">
      {#if store.workspace.projectorMode && store.activeBoard.inviteCode}
        <button
          type="button"
          class="room-code-pill"
          title="คลิกเพื่อฉายรหัสเข้าห้องเต็มจอ"
          onclick={() => (store.ui.codeOverlayOpen = true)}
        >
          <Icon name="key" size={14} />
          <span>รหัสเข้าห้อง</span>
          <strong>{store.activeBoard.inviteCode}</strong>
          <Icon name="maximize" size={13} />
        </button>
      {:else}
        <div class="progress-widget" aria-label="ความคืบหน้าของบอร์ด">
          <div class="progress-meta">
            <span class="progress-label">
              {activeMemberMeta ? activeMemberMeta.displayName : 'ความคืบหน้า'}
            </span>
            <strong class="progress-value">
              {store.progress.done}/{store.progress.total} ({store.progress.pct}%)
            </strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: {store.progress.pct}%"></div>
          </div>
        </div>
      {/if}
    </div>

    <div class="topbar-right">
      <button
        type="button"
        class="btn btn-glass"
        class:active={store.workspace.projectorMode}
        title="โหมดฉายจอห้องเรียน ขยายตัวอักษรให้อ่านชัดทั้งห้อง (คีย์ลัด P)"
        onclick={() => store.toggleProjectorMode()}
      >
        <Icon name="presentation" size={15} />
        <span class="btn-label-desktop">{store.workspace.projectorMode ? 'ออกจากฉายจอ' : 'ฉายจอ'}</span>
      </button>

      <button
        type="button"
        class="btn btn-glass"
        title="รหัสเข้าห้องและจัดการสมาชิก"
        onclick={() => (store.ui.membersModalOpen = true)}
      >
        <Icon name="users" size={15} />
        <span class="btn-label-desktop">ห้องเรียน</span>
        <span class="btn-badge-count">{store.activeBoardMembers.length}</span>
      </button>

      <button
        type="button"
        class="btn btn-glass btn-icon-sq"
        title="Theme Studio"
        aria-label="เปิด Theme Studio"
        onclick={() => (store.ui.themeStudioOpen = true)}
      >
        <Icon name="palette" size={16} />
      </button>

      {#if store.canEditActiveBoard}
        <button
          type="button"
          class="btn btn-primary"
          title="แปะโน้ตใหม่ (คีย์ลัด N)"
          onclick={() => (store.ui.cardModal = { open: true, cardId: null, mode: 'create', defaultColId: null })}
        >
          <Icon name="plus" size={15} strokeWidth={2.2} />
          <span>แปะโน้ต</span>
        </button>
      {/if}

      <div class="dropdown">
        <button
          type="button"
          class="btn btn-glass btn-icon-sq"
          title="ตัวเลือกเพิ่มเติม"
          aria-label="ตัวเลือกเพิ่มเติม"
          aria-expanded={menuOpen}
          onclick={(e) => { e.stopPropagation(); menuOpen = !menuOpen; }}
        >
          <Icon name="moreHorizontal" size={17} />
        </button>

        {#if menuOpen}
          <div class="dropdown-menu liquid-glass-strong" role="menu" tabindex="-1" onkeydown={(e) => { if (e.key === 'Escape') menuOpen = false; }} onclick={(e) => e.stopPropagation()}>
            <button
              type="button"
              class="dropdown-item"
              onclick={() => { menuOpen = false; store.ui.codeOverlayOpen = true; }}
            >
              <Icon name="maximize" size={15} />
              <span>ฉายรหัสเข้าห้องเต็มจอ</span>
            </button>
            {#if store.canEditActiveBoard}
              <button
                type="button"
                class="dropdown-item"
                onclick={() => { menuOpen = false; store.ui.boardModal = { open: true, editBoardId: store.activeBoard?.id }; }}
              >
                <Icon name="settings" size={15} />
                <span>ตั้งค่าบอร์ดนี้</span>
              </button>
            {/if}
            <button
              type="button"
              class="dropdown-item"
              onclick={() => { menuOpen = false; store.ui.activityModalOpen = true; }}
            >
              <Icon name="history" size={15} />
              <span>ประวัติการอัปเดตบอร์ด</span>
            </button>
            <div class="dropdown-divider"></div>
            <button type="button" class="dropdown-item" onclick={exportJson}>
              <Icon name="download" size={15} />
              <span>ส่งออกบอร์ดเป็น JSON</span>
            </button>
            {#if store.canEditActiveBoard}
              <button
                type="button"
                class="dropdown-item"
                onclick={() => { menuOpen = false; fileInput.value = ''; fileInput.click(); }}
              >
                <Icon name="upload" size={15} />
                <span>นำเข้าบอร์ดจาก JSON</span>
              </button>
              <div class="dropdown-divider"></div>
              <button type="button" class="dropdown-item danger" onclick={onClearAllCards}>
                <Icon name="trash" size={15} />
                <span>ล้างโน้ตทั้งหมดในบอร์ดนี้</span>
              </button>
            {/if}
          </div>
        {/if}
      </div>
      <input bind:this={fileInput} type="file" accept="application/json" hidden onchange={onFileSelected} />
    </div>
  </header>

  <!-- Tier 2: Compact Unified Workspace Utility Rail -->
  <section class="workspace-rail liquid-glass" aria-label="กรองสมาชิก ค้นหา และมุมมองบอร์ด">
    <div class="rail-left">
      {#if store.activeBoard.useMemberTabs && store.activeBoardMembers.length > 0}
        <div class="board-tabs" role="tablist" aria-label="กรองตามผู้รับผิดชอบ">
          <button
            type="button"
            role="tab"
            aria-selected={store.workspace.activeMemberTab === 'all'}
            class="board-tab"
            class:active={store.workspace.activeMemberTab === 'all'}
            style="--tab-accent: var(--accent-primary)"
            onclick={() => { store.workspace.activeMemberTab = 'all'; }}
          >
            <span>ทั้งหมด</span>
            <span class="board-tab-count">{store.getMemberTabCount('all')}</span>
          </button>

          {#each store.activeBoardMembers as m (m.userId)}
            {@const memberIsInst = m.role === 'owner' || isInstructorRole(m.roleTag)}
            <button
              type="button"
              role="tab"
              aria-selected={store.workspace.activeMemberTab === m.userId}
              class="board-tab"
              class:active={store.workspace.activeMemberTab === m.userId}
              style="--tab-accent: {m.avatarColor || 'var(--accent-primary)'}"
              title="{m.displayName}{m.roleTag ? ` · ${m.roleTag}` : ''}"
              onclick={() => { store.workspace.activeMemberTab = m.userId; }}
            >
              {#if memberIsInst}
                <Icon name="graduationCap" size={13} />
              {:else}
                <span class="tab-avatar-dot" aria-hidden="true"></span>
              {/if}
              <span>{m.displayName}</span>
              <span class="board-tab-count">{store.getMemberTabCount(m.userId)}</span>
            </button>
          {/each}

          {#if store.getMemberTabCount('unassigned') > 0}
            <button
              type="button"
              role="tab"
              aria-selected={store.workspace.activeMemberTab === 'unassigned'}
              class="board-tab"
              class:active={store.workspace.activeMemberTab === 'unassigned'}
              style="--tab-accent: #475569"
              onclick={() => { store.workspace.activeMemberTab = 'unassigned'; }}
            >
              <span>ยังไม่ระบุ</span>
              <span class="board-tab-count">{store.getMemberTabCount('unassigned')}</span>
            </button>
          {/if}
        </div>
      {/if}
    </div>

    <div class="rail-right">
      <div class="search-box">
        <span class="search-icon" aria-hidden="true">
          <Icon name="search" size={14} />
        </span>
        <input
          id="boardSearchInput"
          type="search"
          bind:value={store.filters.query}
          placeholder="ค้นหาโน้ต, แท็ก, ชื่อ... (/)"
          autocomplete="off"
        />
      </div>

      {#if store.boardCategories.length > 0}
        <select
          class="filter-select"
          aria-label="กรองตามหมวดหมู่"
          bind:value={store.filters.category}
        >
          <option value="all">ทุกหมวดหมู่</option>
          {#each store.boardCategories as cat}
            <option value={cat}>{cat}</option>
          {/each}
        </select>
      {/if}

      <div class="color-dot-list" role="group" aria-label="กรองตามสีโน้ต">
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

      <span class="rail-divider" aria-hidden="true"></span>

      <button
        type="button"
        class="btn btn-glass btn-compact"
        class:active={store.workspace.compactMode}
        title={store.workspace.compactMode ? 'สลับเป็นมุมมองเต็ม' : 'สลับเป็นมุมมองย่อ'}
        onclick={() => { store.workspace.compactMode = !store.workspace.compactMode; store.savePrefs(); }}
      >
        <Icon name={store.workspace.compactMode ? 'layoutFull' : 'layoutCompact'} size={14} />
        <span>{store.workspace.compactMode ? 'แบบเต็ม' : 'แบบย่อ'}</span>
      </button>

      {#if store.hasActiveFilters}
        <button
          type="button"
          class="btn btn-subtle"
          onclick={() => { store.filters.query = ''; store.filters.category = 'all'; store.filters.color = 'all'; }}
        >
          <Icon name="x" size={13} />
          <span>ล้างตัวกรอง</span>
        </button>
      {/if}
    </div>
  </section>
{/if}
