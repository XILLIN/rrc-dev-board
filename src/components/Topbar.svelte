<script>
  import {
    store,
    NOTE_COLORS,
    REVIEW_STAMPS,
    PULSE_OPTIONS,
    todayIso,
    isInstructorRole,
    formatTimerClock
  } from '../lib/store.svelte.js';
  import Icon from './Icon.svelte';

  let menuOpen = $state(false);
  let toolkitOpen = $state(false);
  let fileInput = $state(null);

  // Classroom Timer form state inside Toolkit
  let timerMinutes = $state(5);
  let timerLabel = $state('ระดมสมองในห้องเรียน');
  let timerAutoLock = $state(false);
  let pulseQuestionInput = $state('เข้าใจเนื้อหาตอนนี้แค่ไหน?');

  const timerPresets = [2, 5, 10, 15];

  const activeMemberMeta = $derived.by(() => {
    if (!store.activeBoard?.useMemberTabs) return null;
    const tab = store.workspace.activeMemberTab;
    if (tab === 'all') return null;
    if (tab === 'unassigned') return { displayName: 'ยังไม่ระบุผู้รับผิดชอบ', roleTag: '' };
    const found = store.resolveMember(tab);
    if (!found) return null;
    return { ...found, displayName: store.formatMemberDisplayName(found) };
  });

  const showTimerPill = $derived(
    Boolean(store.activeClassroom.timer.running) ||
      (store.activeClassroom.timer.remainingSec > 0 && store.activeClassroom.timer.endsAt === null && store.activeClassroom.timer.remainingSec !== store.activeClassroom.timer.durationSec)
  );

  const timerUrgent = $derived(store.activeClassroom.timer.running && store.timerSecondsLeft <= 60 && store.timerSecondsLeft > 0);
  const timerEnded = $derived(store.activeClassroom.timer.running && store.timerSecondsLeft === 0);

  const isLargeClass = $derived(store.activeBoardMembers.length > 6);
  const hasAnyReviewStatus = $derived(
    (store.activeBoard?.cards || []).some((c) => Boolean(c.reviewStatus))
  );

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
    if (!board || !store.canManageColumns) return;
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

  function onStartTimer() {
    store.startClassroomTimer({
      durationSec: Math.max(1, Number(timerMinutes) || 5) * 60,
      label: timerLabel.trim() || 'กิจกรรมในห้องเรียน',
      autoLock: timerAutoLock
    });
  }

  function clearAllFilters() {
    store.filters.query = '';
    store.filters.category = 'all';
    store.filters.color = 'all';
    store.filters.group = 'all';
    store.filters.review = 'all';
  }
</script>

<svelte:window onclick={() => { menuOpen = false; toolkitOpen = false; }} />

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
          {#if store.canManageColumns}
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
          {:else if store.activeClassroom.studentSafeMode}
            <span class="mode-pill" title="โหมดปลอดภัย: นักศึกษาแก้ไขและลบได้เฉพาะโน้ตของตัวเอง">
              <Icon name="shieldCheck" size={12} />
              <span>โหมดปลอดภัย</span>
            </span>
          {/if}

          {#if store.activeClassroom.anonymousMode}
            <span class="mode-pill" title="โหมดไม่ระบุชื่อ: ซ่อนชื่อนักศึกษาบนหน้ากระดาน">
              <Icon name="userX" size={12} />
              <span>ไม่ระบุชื่อ</span>
            </span>
          {/if}
        </div>
        <p class="board-subtitle">
          {store.activeBoard.subtitle || `รหัสห้องเรียน ${store.activeBoard.inviteCode || '—'}`}
        </p>
      </div>
    </div>

    <div class="topbar-center">
      {#if showTimerPill}
        <button
          type="button"
          class="live-timer-pill"
          class:urgent={timerUrgent}
          class:ended={timerEnded}
          title={store.isCurrentUserInstructor ? 'คลิกเพื่อควบคุมตัวจับเวลา' : store.activeClassroom.timer.label}
          onclick={(e) => {
            if (store.isCurrentUserInstructor) {
              e.stopPropagation();
              menuOpen = false;
              toolkitOpen = !toolkitOpen;
            }
          }}
        >
          <Icon name="clock" size={15} />
          <span class="live-timer-label">{store.activeClassroom.timer.label}</span>
          <strong class="live-timer-clock tabular-nums">{formatTimerClock(store.timerSecondsLeft)}</strong>
        </button>
      {:else if store.workspace.projectorMode && store.activeBoard.inviteCode}
        <button
          type="button"
          class="room-code-pill"
          title="คลิกเพื่อฉายรหัสและ QR เข้าห้องเต็มจอ"
          onclick={() => (store.ui.codeOverlayOpen = true)}
        >
          <Icon name="qrCode" size={14} />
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
      {#if store.isCurrentUserInstructor}
        <div class="dropdown">
          <button
            type="button"
            class="btn btn-glass"
            class:active={toolkitOpen || store.activeClassroom.timer.running || store.activeClassroom.pulse.active}
            title="เครื่องมือคุมห้องเรียน (จับเวลา, เช็กความเข้าใจ, โหมดปลอดภัย, ไม่ระบุชื่อ)"
            aria-expanded={toolkitOpen}
            onclick={(e) => {
              e.stopPropagation();
              menuOpen = false;
              toolkitOpen = !toolkitOpen;
            }}
          >
            <Icon name="graduationCap" size={15} />
            <span class="btn-label-desktop">เครื่องมือสอน</span>
          </button>

          {#if toolkitOpen}
            <div
              class="toolkit-popover liquid-glass-strong"
              role="dialog"
              aria-label="เครื่องมือคุมห้องเรียน"
              tabindex="-1"
              onkeydown={(e) => { if (e.key === 'Escape') toolkitOpen = false; }}
              onclick={(e) => e.stopPropagation()}
            >
              <!-- Section 1: Classroom Timer -->
              <div class="toolkit-section">
                <div class="toolkit-section-head">
                  <span class="toolkit-section-title">
                    <Icon name="clock" size={14} />
                    <span>ตัวจับเวลากิจกรรม</span>
                  </span>
                  {#if showTimerPill}
                    <strong class="tabular-nums" style="font-size:0.86rem; color: var(--accent-primary);">
                      {formatTimerClock(store.timerSecondsLeft)}
                    </strong>
                  {/if}
                </div>

                <div class="timer-presets-row">
                  {#each timerPresets as mins}
                    <button
                      type="button"
                      class="pat-pill"
                      class:active={timerMinutes === mins}
                      onclick={() => (timerMinutes = mins)}
                    >
                      {mins} นาที
                    </button>
                  {/each}
                  <input
                    type="number"
                    class="timer-min-input tabular-nums"
                    min="1"
                    max="120"
                    aria-label="กำหนดจำนวนนาที"
                    bind:value={timerMinutes}
                  />
                </div>

                <input
                  type="text"
                  class="toolkit-input"
                  bind:value={timerLabel}
                  placeholder="ชื่อกิจกรรม เช่น ระดมสมอง, อภิปราย..."
                  maxlength="40"
                />

                {#if store.currentUserBoardRole === 'owner'}
                  <label class="checkbox-row" style="font-size: 0.77rem;">
                    <input type="checkbox" bind:checked={timerAutoLock} />
                    <span>ล็อกบอร์ดอัตโนมัติเมื่อหมดเวลา</span>
                  </label>
                {/if}

                <div class="toolkit-btn-row">
                  {#if store.activeClassroom.timer.running}
                    <button type="button" class="btn btn-glass" onclick={() => store.pauseClassroomTimer()}>
                      <Icon name="pause" size={13} />
                      <span>พัก</span>
                    </button>
                    <button type="button" class="btn btn-glass" onclick={() => store.resetClassroomTimer()}>
                      <Icon name="rotateCcw" size={13} />
                      <span>รีเซ็ต</span>
                    </button>
                    <button type="button" class="btn btn-subtle" onclick={() => store.clearClassroomTimer()}>
                      ปิด
                    </button>
                  {:else if showTimerPill}
                    <button type="button" class="btn btn-primary" onclick={() => store.resumeClassroomTimer()}>
                      <Icon name="play" size={13} />
                      <span>จับเวลาต่อ</span>
                    </button>
                    <button type="button" class="btn btn-glass" onclick={onStartTimer}>
                      เริ่มใหม่
                    </button>
                    <button type="button" class="btn btn-subtle" onclick={() => store.clearClassroomTimer()}>
                      ปิด
                    </button>
                  {:else}
                    <button type="button" class="btn btn-primary" style="width:100%;" onclick={onStartTimer}>
                      <Icon name="play" size={13} />
                      <span>เริ่มจับเวลา {timerMinutes} นาที</span>
                    </button>
                  {/if}
                </div>
              </div>

              <div class="dropdown-divider"></div>

              <!-- Section 2: Live Pulse Check -->
              <div class="toolkit-section">
                <div class="toolkit-section-head">
                  <span class="toolkit-section-title">
                    <Icon name="activity" size={14} />
                    <span>เช็กความเข้าใจด่วน (Pulse)</span>
                  </span>
                  {#if store.activeClassroom.pulse.active}
                    <span class="status-dot live"></span>
                  {/if}
                </div>

                {#if !store.activeClassroom.pulse.active}
                  <input
                    type="text"
                    class="toolkit-input"
                    bind:value={pulseQuestionInput}
                    placeholder="คำถามสั้นๆ เช่น เข้าใจหัวข้อนี้ไหม?"
                    maxlength="80"
                  />
                  <button
                    type="button"
                    class="btn btn-glass"
                    style="width:100%;"
                    onclick={() => store.startPulseCheck(pulseQuestionInput)}
                  >
                    <Icon name="activity" size={14} />
                    <span>เปิดแถบเช็กความเข้าใจ</span>
                  </button>
                {:else}
                  <div class="toolkit-btn-row">
                    <button type="button" class="btn btn-glass" style="flex:1;" onclick={() => store.resetPulseCheck()}>
                      <Icon name="rotateCcw" size={13} />
                      <span>รีเซ็ตรอบใหม่</span>
                    </button>
                    <button type="button" class="btn btn-subtle" onclick={() => store.stopPulseCheck()}>
                      ปิดโพล
                    </button>
                  </div>
                {/if}
              </div>

              <div class="dropdown-divider"></div>

              <!-- Section 3: Classroom Safety & Privacy Switches -->
              <div class="toolkit-section">
                <button
                  type="button"
                  class="toolkit-switch-row"
                  role="switch"
                  aria-checked={store.activeClassroom.studentSafeMode}
                  onclick={() => store.toggleStudentSafeMode()}
                >
                  <div class="toolkit-switch-text">
                    <strong>โหมดปลอดภัยนักศึกษา</strong>
                    <span>แก้/ลบได้เฉพาะโน้ตของตัวเอง</span>
                  </div>
                  <span class="toggle-track" class:on={store.activeClassroom.studentSafeMode}>
                    <span class="toggle-thumb"></span>
                  </span>
                </button>

                <button
                  type="button"
                  class="toolkit-switch-row"
                  role="switch"
                  aria-checked={store.activeClassroom.anonymousMode}
                  onclick={() => store.toggleAnonymousMode()}
                >
                  <div class="toolkit-switch-text">
                    <strong>โหมดไม่ระบุชื่อหน้ากระดาน</strong>
                    <span>ซ่อนชื่อนักศึกษา ลดความเขินอาย</span>
                  </div>
                  <span class="toggle-track" class:on={store.activeClassroom.anonymousMode}>
                    <span class="toggle-thumb"></span>
                  </span>
                </button>

                {#if store.activeClassroom.anonymousMode && !store.workspace.projectorMode}
                  <button
                    type="button"
                    class="toolkit-switch-row"
                    role="switch"
                    aria-checked={store.workspace.revealAnonymousForSelf}
                    onclick={() => { store.workspace.revealAnonymousForSelf = !store.workspace.revealAnonymousForSelf; }}
                  >
                    <div class="toolkit-switch-text">
                      <strong>แสดงชื่อจริงเฉพาะหน้าจอฉัน</strong>
                      <span>ซ่อนอัตโนมัติเมื่อเปิดโหมดฉายจอ</span>
                    </div>
                    <span class="toggle-track" class:on={store.workspace.revealAnonymousForSelf}>
                      <span class="toggle-thumb"></span>
                    </span>
                  </button>
                {/if}

                {#if store.currentUserBoardRole === 'owner' && store.nonOwnerMembers.length > 0}
                  <button
                    type="button"
                    class="toolkit-switch-row"
                    role="switch"
                    aria-checked={store.allNonOwnersLocked}
                    onclick={() => store.setAllNonOwnerRole(store.allNonOwnersLocked ? 'editor' : 'viewer')}
                  >
                    <div class="toolkit-switch-text">
                      <strong>ล็อกบอร์ดชั่วคราวทั้งห้อง</strong>
                      <span>สลับนักศึกษาทุกคนเป็นดูอย่างเดียว</span>
                    </div>
                    <span class="toggle-track" class:on={store.allNonOwnersLocked}>
                      <span class="toggle-thumb"></span>
                    </span>
                  </button>
                {/if}
              </div>

              <div class="dropdown-divider"></div>

              <div class="toolkit-btn-row">
                <button
                  type="button"
                  class="btn btn-glass"
                  style="flex:1;"
                  onclick={() => { toolkitOpen = false; store.ui.summaryModalOpen = true; }}
                >
                  <Icon name="barChart" size={14} />
                  <span>สรุป &amp; Export</span>
                </button>
                <button
                  type="button"
                  class="btn btn-glass"
                  style="flex:1;"
                  onclick={() => { toolkitOpen = false; store.ui.codeOverlayOpen = true; }}
                >
                  <Icon name="qrCode" size={14} />
                  <span>รหัส &amp; QR</span>
                </button>
              </div>
            </div>
          {/if}
        </div>
      {/if}

      <button
        type="button"
        class="btn btn-glass"
        class:active={store.workspace.projectorMode}
        title="โหมดฉายจอห้องเรียน ขยายตัวอักษรให้อ่านชัดทั้งห้อง (คีย์ลัด P)"
        onclick={() => store.toggleProjectorMode()}
      >
        <Icon name="presentation" size={15} />
        <span class="btn-label-desktop">{store.workspace.projectorMode ? 'ออกฉายจอ' : 'ฉายจอ'}</span>
      </button>

      <button
        type="button"
        class="btn btn-glass"
        title="รหัสเข้าห้องและจัดการสมาชิก"
        onclick={() => (store.ui.membersModalOpen = true)}
      >
        <Icon name="users" size={15} />
        <span class="btn-label-desktop">สมาชิก</span>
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
          onclick={(e) => { e.stopPropagation(); toolkitOpen = false; menuOpen = !menuOpen; }}
        >
          <Icon name="moreHorizontal" size={17} />
        </button>

        {#if menuOpen}
          <div
            class="dropdown-menu liquid-glass-strong"
            role="menu"
            tabindex="-1"
            onkeydown={(e) => { if (e.key === 'Escape') menuOpen = false; }}
            onclick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              class="dropdown-item"
              onclick={() => { menuOpen = false; store.ui.codeOverlayOpen = true; }}
            >
              <Icon name="qrCode" size={15} />
              <span>ฉายรหัส &amp; QR เข้าห้องเต็มจอ</span>
            </button>
            <button
              type="button"
              class="dropdown-item"
              onclick={() => { menuOpen = false; store.ui.summaryModalOpen = true; }}
            >
              <Icon name="barChart" size={15} />
              <span>สรุปการมีส่วนร่วม &amp; Export</span>
            </button>
            {#if store.canManageColumns}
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
            {#if store.canManageColumns}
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

  <!-- Tier 2: Scalable Classroom Utility Rail (Handles 6 or 60 students cleanly) -->
  <section class="workspace-rail liquid-glass" aria-label="กรองสมาชิก กลุ่ม ค้นหา และมุมมองบอร์ด">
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

          {#if isLargeClass}
            {#if store.currentUser}
              <button
                type="button"
                role="tab"
                aria-selected={store.workspace.activeMemberTab === store.currentUser.id}
                class="board-tab"
                class:active={store.workspace.activeMemberTab === store.currentUser.id}
                style="--tab-accent: {store.currentUser.avatarColor || 'var(--accent-primary)'}"
                onclick={() => { store.workspace.activeMemberTab = store.currentUser.id; }}
              >
                <span>ของฉัน</span>
                <span class="board-tab-count">{store.getMemberTabCount(store.currentUser.id)}</span>
              </button>
            {/if}
            <select
              class="filter-select"
              aria-label="เลือกดูตามสมาชิกในห้องเรียน"
              value={store.workspace.activeMemberTab}
              onchange={(e) => { store.workspace.activeMemberTab = e.currentTarget.value; }}
            >
              <option value="all">สมาชิกทั้งหมด ({store.activeBoardMembers.length} คน)</option>
              {#each store.activeBoardMembers as m (m.userId)}
                <option value={m.userId}>
                  {store.formatMemberDisplayName(m)} ({store.getMemberTabCount(m.userId)})
                </option>
              {/each}
              {#if store.getMemberTabCount('unassigned') > 0}
                <option value="unassigned">ยังไม่ระบุคน ({store.getMemberTabCount('unassigned')})</option>
              {/if}
            </select>
          {:else}
            {#each store.activeBoardMembers as m (m.userId)}
              {@const memberIsInst = m.role === 'owner' || isInstructorRole(m.roleTag)}
              <button
                type="button"
                role="tab"
                aria-selected={store.workspace.activeMemberTab === m.userId}
                class="board-tab"
                class:active={store.workspace.activeMemberTab === m.userId}
                style="--tab-accent: {m.avatarColor || 'var(--accent-primary)'}"
                title="{store.formatMemberDisplayName(m)}{m.roleTag && !store.isAnonymizedView ? ` · ${m.roleTag}` : ''}"
                onclick={() => { store.workspace.activeMemberTab = m.userId; }}
              >
                {#if memberIsInst}
                  <Icon name="graduationCap" size={13} />
                {:else}
                  <span class="tab-avatar-dot" aria-hidden="true"></span>
                {/if}
                <span>{store.formatMemberDisplayName(m)}</span>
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
          {/if}
        </div>
      {/if}

      {#if store.boardGroups.length > 0}
        <select
          class="filter-select"
          aria-label="กรองตามกลุ่ม"
          bind:value={store.filters.group}
        >
          <option value="all">ทุกกลุ่ม</option>
          {#each store.boardGroups as g}
            <option value={g}>{g}</option>
          {/each}
        </select>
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
          placeholder="ค้นหาโน้ต, กลุ่ม, แท็ก... (/)"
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

      {#if hasAnyReviewStatus || store.isCurrentUserInstructor}
        <select
          class="filter-select"
          aria-label="กรองตามสถานะการตรวจ"
          bind:value={store.filters.review}
        >
          <option value="all">ทุกสถานะตรวจ</option>
          {#each REVIEW_STAMPS as st}
            <option value={st.id}>{st.label}</option>
          {/each}
          <option value="unreviewed">รอตรวจ</option>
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
        <button type="button" class="btn btn-subtle" onclick={clearAllFilters}>
          <Icon name="x" size={13} />
          <span>ล้างตัวกรอง</span>
        </button>
      {/if}
    </div>
  </section>

  <!-- Live Classroom Pulse Check Bar (Visible only when active) -->
  {#if store.activeClassroom.pulse.active}
    <section class="pulse-bar liquid-glass" aria-label="เช็กความเข้าใจด่วนในห้องเรียน">
      <div class="pulse-bar-left">
        <span class="pulse-tag">
          <Icon name="activity" size={13} />
          <span>เช็กความเข้าใจ</span>
        </span>
        <strong class="pulse-question">{store.activeClassroom.pulse.question}</strong>
      </div>

      <div class="pulse-options" role="group" aria-label="เลือกคำตอบของคุณ">
        {#each PULSE_OPTIONS as opt (opt.id)}
          {@const count = store.pulseStats[opt.id]}
          {@const selected = store.pulseStats.myChoice === opt.id}
          <button
            type="button"
            class="pulse-opt-btn tone-{opt.tone}"
            class:selected
            disabled={!store.canEditActiveBoard}
            onclick={() => store.submitPulseResponse(opt.id)}
          >
            <span>{opt.label}</span>
            <strong class="tabular-nums">{count}</strong>
          </button>
        {/each}
      </div>

      <div class="pulse-meter-wrap">
        <div class="pulse-meter" aria-hidden="true">
          <div class="pulse-seg green" style="width: {store.pulseStats.pctGotIt}%"></div>
          <div class="pulse-seg amber" style="width: {store.pulseStats.pctMostly}%"></div>
          <div class="pulse-seg red" style="width: {store.pulseStats.pctConfused}%"></div>
        </div>
        <span class="pulse-total tabular-nums">
          ตอบแล้ว {store.pulseStats.total}/{store.activeBoardMembers.length}
        </span>
        {#if store.isCurrentUserInstructor}
          <button
            type="button"
            class="col-icon-btn"
            title="รีเซ็ตผลรอบใหม่"
            aria-label="รีเซ็ตผลเช็กความเข้าใจ"
            onclick={() => store.resetPulseCheck()}
          >
            <Icon name="rotateCcw" size={14} />
          </button>
          <button
            type="button"
            class="col-icon-btn"
            title="ปิดแถบเช็กความเข้าใจ"
            aria-label="ปิดแถบเช็กความเข้าใจ"
            onclick={() => store.stopPulseCheck()}
          >
            <Icon name="x" size={14} />
          </button>
        {/if}
      </div>
    </section>
  {/if}
{/if}
