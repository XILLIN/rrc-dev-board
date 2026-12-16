<script>
  import { store, BOARD_TEMPLATES, AVATAR_PRESETS, formatRelativeTime } from '../lib/store.svelte.js';

  // Board Modal state
  let bTitle = $state('');
  let bSubtitle = $state('');
  let bIcon = $state('🚀');
  let bTemplate = $state('kanban');
  let bThemeId = $state('liquid-aurora');
  let bUseMemberTabs = $state(true);

  const emojiList = ['📌', '🚀', '💼', '🎨', '⚙️', '🧊', '🐛', '📅', '💡', '🏆'];

  const editingBoard = $derived(
    store.ui.boardModal.editBoardId
      ? store.workspace.boards.find((b) => b.id === store.ui.boardModal.editBoardId) || null
      : null
  );

  $effect(() => {
    if (!store.ui.boardModal.open) return;
    if (editingBoard) {
      bTitle = editingBoard.title || '';
      bSubtitle = editingBoard.subtitle || '';
      bIcon = editingBoard.icon || '📌';
      bThemeId = editingBoard.themeId || 'liquid-aurora';
      bUseMemberTabs = Boolean(editingBoard.useMemberTabs);
    } else {
      bTitle = '';
      bSubtitle = '';
      bIcon = '🚀';
      bTemplate = store.ui.boardModal.defaultTemplate || 'kanban';
      bThemeId = 'liquid-aurora';
      bUseMemberTabs = true;
    }
  });

  async function onBoardSubmit(e) {
    e.preventDefault();
    if (!bTitle.trim()) return;
    if (editingBoard) {
      store.updateBoardMeta(editingBoard.id, {
        title: bTitle.trim(),
        subtitle: bSubtitle.trim(),
        icon: bIcon,
        themeId: bThemeId,
        useMemberTabs: bUseMemberTabs
      });
    } else {
      await store.createBoard({
        title: bTitle.trim(),
        subtitle: bSubtitle.trim(),
        icon: bIcon,
        templateKey: bTemplate,
        themeId: bThemeId,
        useMemberTabs: bUseMemberTabs
      });
    }
    store.ui.boardModal = { open: false, editBoardId: null };
  }

  // Join Board state
  let joinCode = $state('');
  let joinBusy = $state(false);
  let joinError = $state('');
  async function onJoinSubmit(e) {
    e.preventDefault();
    joinError = '';
    joinBusy = true;
    try {
      await store.joinBoardByCode(joinCode);
      joinCode = '';
      store.ui.joinModalOpen = false;
    } catch (err) {
      joinError = err?.message || 'ไม่พบบอร์ดรหัสนี้';
    } finally {
      joinBusy = false;
    }
  }

  // Column Modal state
  let colTitle = $state('');
  let colEmoji = $state('📌');
  let colAccent = $state('#007aff');

  const editingCol = $derived(
    store.ui.columnModal.colId
      ? store.activeBoard?.columns.find((c) => c.id === store.ui.columnModal.colId) || null
      : null
  );

  $effect(() => {
    if (!store.ui.columnModal.open) return;
    if (editingCol) {
      colTitle = editingCol.title;
      colEmoji = editingCol.emoji || '📌';
      colAccent = editingCol.accent || '#007aff';
    } else {
      colTitle = '';
      colEmoji = '📌';
      colAccent = '#007aff';
    }
  });

  function onColSubmit(e) {
    e.preventDefault();
    if (!colTitle.trim()) return;
    store.saveColumn({
      id: editingCol?.id || null,
      title: colTitle.trim(),
      emoji: colEmoji.trim() || '📌',
      accent: colAccent
    });
    store.ui.columnModal.open = false;
  }

  // Profile Modal state
  let pName = $state('');
  let pRoleTag = $state('');
  let pAvatar = $state(AVATAR_PRESETS[0]);
  let pBusy = $state(false);

  $effect(() => {
    if (!store.ui.profileModalOpen || !store.currentUser) return;
    pName = store.currentUser.displayName || '';
    pRoleTag = store.currentUser.roleTag || '';
    pAvatar =
      AVATAR_PRESETS.find((a) => a.emoji === store.currentUser.avatarEmoji) || {
        emoji: store.currentUser.avatarEmoji || '✨',
        color: store.currentUser.avatarColor || '#007aff'
      };
  });

  async function onProfileSubmit(e) {
    e.preventDefault();
    if (!pName.trim()) return;
    pBusy = true;
    try {
      await store.updateProfile({
        displayName: pName.trim(),
        roleTag: pRoleTag.trim() || 'Member',
        avatarEmoji: pAvatar.emoji,
        avatarColor: pAvatar.color
      });
      store.ui.profileModalOpen = false;
    } finally {
      pBusy = false;
    }
  }

  async function copyInviteCode() {
    const code = store.activeBoard?.inviteCode || '';
    if (!code) return;
    try { await navigator.clipboard.writeText(code); } catch {}
    store.addToast(`คัดลอกรหัสเชิญ "${code}" แล้ว 📋`);
  }

  async function copyInviteLink() {
    const code = store.activeBoard?.inviteCode || '';
    if (!code) return;
    const link = `${window.location.origin}${window.location.pathname}?join=${encodeURIComponent(code)}`;
    try { await navigator.clipboard.writeText(link); } catch {}
    store.addToast('คัดลอกลิงก์เชิญเข้าบอร์ดแล้ว 🔗');
  }
</script>

<!-- 1) Create / Edit Board Modal -->
{#if store.ui.boardModal.open}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.boardModal = { open: false, editBoardId: null }; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="สร้างหรือแก้ไขบอร์ด">
      <div class="small-modal-header">
        <h2>{editingBoard ? '✎ ตั้งค่าบอร์ด' : '＋ สร้างบอร์ดใหม่'}</h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.boardModal = { open: false, editBoardId: null })}>✕</button>
      </div>

      <form class="small-modal-body" onsubmit={onBoardSubmit}>
        <div class="form-field">
          <label for="bTitle">ชื่อบอร์ด</label>
          <input id="bTitle" type="text" bind:value={bTitle} placeholder="เช่น Product Roadmap, Sprint Q1, งานออกแบบ..." required maxlength="60" />
        </div>
        <div class="form-field">
          <label for="bSub">คำอธิบายสั้นๆ (ไม่บังคับ)</label>
          <input id="bSub" type="text" bind:value={bSubtitle} placeholder="เช่น ติดตามงานประจำสัปดาห์ของทีม..." maxlength="120" />
        </div>
        <div class="form-field">
          <span class="field-label">เลือกไอคอนบอร์ด</span>
          <div class="emoji-picker-row">
            {#each emojiList as em}
              <button
                type="button"
                class="emoji-opt"
                class:active={bIcon === em}
                aria-label="เลือกไอคอน {em}"
                onclick={() => (bIcon = em)}
              >
                {em}
              </button>
            {/each}
          </div>
        </div>

        <div class="form-grid">
          {#if !editingBoard}
            <div class="form-field">
              <label for="bTpl">เทมเพลตคอลัมน์เริ่มต้น</label>
              <select id="bTpl" bind:value={bTemplate}>
                {#each Object.entries(BOARD_TEMPLATES) as [key, tpl]}
                  <option value={key}>{tpl.name}</option>
                {/each}
              </select>
            </div>
          {/if}
          <div class="form-field">
            <label for="bTheme">ธีมประจำบอร์ด</label>
            <select id="bTheme" bind:value={bThemeId}>
              {#each store.allThemes as t}
                <option value={t.id}>{t.emoji || '🎨'} {t.name}{t.builtin ? '' : ' (กำหนดเอง)'}</option>
              {/each}
            </select>
          </div>
        </div>

        <label class="checkbox-row">
          <input type="checkbox" bind:checked={bUseMemberTabs} />
          <span>เปิดแถบกรองแยกตามสมาชิกในบอร์ด</span>
        </label>

        <div class="modal-footer">
          {#if editingBoard && editingBoard.ownerId === store.currentUser?.id}
            <button
              type="button"
              class="btn btn-danger-ghost"
              onclick={async () => {
                if (confirm(`ต้องการลบบอร์ด "${editingBoard.title}" ถาวรใช่ไหม?`)) {
                  await store.deleteBoard(editingBoard.id);
                  store.ui.boardModal = { open: false, editBoardId: null };
                }
              }}
            >
              🗑️ ลบบอร์ดนี้
            </button>
          {:else}
            <span></span>
          {/if}
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => (store.ui.boardModal = { open: false, editBoardId: null })}>ยกเลิก</button>
            <button type="submit" class="btn btn-primary">💾 บันทึกบอร์ด</button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- 2) Join Board Modal -->
{#if store.ui.joinModalOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) { store.ui.joinModalOpen = false; joinError = ''; } }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="เข้าร่วมบอร์ดด้วยรหัสเชิญ">
      <div class="small-modal-header">
        <h2>🔑 เข้าร่วมบอร์ดทีมด้วยรหัสเชิญ</h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => { store.ui.joinModalOpen = false; joinError = ''; }}>✕</button>
      </div>
      <form class="small-modal-body" onsubmit={onJoinSubmit}>
        <p class="sync-hint">กรอกรหัสเชิญ (Invite Code) จากเจ้าของบอร์ดในเมนู <strong>👥 สมาชิก &amp; แชร์บอร์ด</strong> เพื่อเข้าทำงานร่วมกันแบบเรียลไทม์</p>
        {#if joinError}
          <div class="auth-error" role="alert">{joinError}</div>
        {/if}
        <div class="form-field">
          <label for="joinCodeInp">รหัสเชิญ (Invite Code)</label>
          <input id="joinCodeInp" type="text" class="code-input" bind:value={joinCode} placeholder="เช่น GB-A1B2C3" required />
        </div>
        <div class="modal-footer">
          <span></span>
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => { store.ui.joinModalOpen = false; joinError = ''; }}>ยกเลิก</button>
            <button type="submit" class="btn btn-primary" disabled={joinBusy}>
              {joinBusy ? 'กำลังเข้าร่วม...' : '🚀 เข้าร่วมบอร์ด'}
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- 3) Members & Share Modal -->
{#if store.ui.membersModalOpen && store.activeBoard}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.membersModalOpen = false; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="สมาชิกและแชร์บอร์ด">
      <div class="small-modal-header">
        <h2>👥 สมาชิก &amp; แชร์บอร์ด</h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.membersModalOpen = false)}>✕</button>
      </div>
      <div class="small-modal-body">
        <div class="invite-share-box">
          <div>
            <div class="invite-label">รหัสเชิญเข้าบอร์ดนี้ (Invite Code)</div>
            <div class="invite-code-big">{store.activeBoard.inviteCode || '—'}</div>
          </div>
          <div class="invite-share-actions">
            <button type="button" class="btn btn-primary" onclick={copyInviteCode}>📋 คัดลอกรหัส</button>
            <button type="button" class="btn btn-glass" onclick={copyInviteLink}>🔗 คัดลอกลิงก์</button>
          </div>
        </div>

        <div class="form-field">
          <span class="field-label">สมาชิกในบอร์ดนี้ ({store.activeBoardMembers.length})</span>
          <div class="members-list">
            {#each store.activeBoardMembers as m (m.userId)}
              <div class="member-row">
                <div class="member-left">
                  <span class="member-avatar-sm" style="background: {m.avatarColor || 'var(--accent-primary)'}">
                    {m.avatarEmoji || '✨'}
                  </span>
                  <div>
                    <strong>
                      {m.displayName}
                      {#if m.userId === store.currentUser?.id}
                        <span class="you-tag">(คุณ)</span>
                      {/if}
                    </strong>
                    <div style="font-size:0.74rem; opacity:0.72">{m.roleTag || 'Member'}</div>
                  </div>
                </div>

                <div class="member-right">
                  {#if store.currentUserBoardRole === 'owner' && m.role !== 'owner'}
                    <select
                      class="member-role-select"
                      aria-label="สิทธิ์ของ {m.displayName}"
                      value={m.role}
                      onchange={(e) => store.changeMemberRole(m.userId, e.currentTarget.value)}
                    >
                      <option value="editor">✏️ Editor</option>
                      <option value="viewer">👁️ Viewer</option>
                    </select>
                    <button
                      type="button"
                      class="col-icon-btn"
                      title="ลบออกจากบอร์ด"
                      aria-label="ลบ {m.displayName} ออกจากบอร์ด"
                      onclick={() => {
                        if (confirm(`นำ "${m.displayName}" ออกจากบอร์ดนี้ใช่ไหม?`)) {
                          store.removeMember(m.userId);
                        }
                      }}
                    >
                      ✕
                    </button>
                  {:else}
                    <span class="member-badge">
                      {m.role === 'owner' ? '👑 Owner' : m.role === 'viewer' ? '👁️ Viewer' : '✏️ Editor'}
                    </span>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        </div>

        {#if store.currentUserBoardRole !== 'owner' && store.currentUser}
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-danger-ghost"
              onclick={() => {
                if (confirm(`ต้องการออกจากบอร์ด "${store.activeBoard.title}" ใช่ไหม?`)) {
                  store.removeMember(store.currentUser.id);
                }
              }}
            >
              🚪 ออกจากบอร์ดนี้
            </button>
            <button type="button" class="btn btn-glass" onclick={() => (store.ui.membersModalOpen = false)}>ปิด</button>
          </div>
        {/if}
      </div>
    </div>
  </div>
{/if}

<!-- 4) Column Add / Edit Modal -->
{#if store.ui.columnModal.open && store.canEditActiveBoard}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.columnModal.open = false; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="เพิ่มหรือแก้ไขคอลัมน์">
      <div class="small-modal-header">
        <h2>{editingCol ? 'แก้ไขคอลัมน์' : 'เพิ่มคอลัมน์ใหม่'}</h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.columnModal.open = false)}>✕</button>
      </div>
      <form class="small-modal-body" onsubmit={onColSubmit}>
        <div class="form-field">
          <label for="colTitleInp">ชื่อคอลัมน์</label>
          <input id="colTitleInp" type="text" bind:value={colTitle} placeholder="เช่น รอตรวจสอบ, พร้อมส่งมอบ..." required />
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label for="colEmojiInp">ไอคอน (Emoji)</label>
            <input id="colEmojiInp" type="text" bind:value={colEmoji} maxlength="4" />
          </div>
          <div class="form-field">
            <label for="colAccentInp">สีแถบหัวคอลัมน์</label>
            <input id="colAccentInp" type="color" bind:value={colAccent} />
          </div>
        </div>
        <div class="modal-footer">
          <span></span>
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => (store.ui.columnModal.open = false)}>ยกเลิก</button>
            <button type="submit" class="btn btn-primary">บันทึกคอลัมน์</button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- 5) Activity Feed Modal -->
{#if store.ui.activityModalOpen && store.activeBoard}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.activityModalOpen = false; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="ประวัติการอัปเดตล่าสุด">
      <div class="small-modal-header">
        <h2>📜 ประวัติการอัปเดตล่าสุด</h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.activityModalOpen = false)}>✕</button>
      </div>
      <div class="activity-list">
        {#if !store.activeBoard.activities?.length}
          <div class="activity-empty">ยังไม่มีประวัติการแก้ไขในบอร์ดนี้</div>
        {:else}
          {#each store.activeBoard.activities as act, i (act.id || i)}
            <div class="activity-item">
              <div class="activity-top">
                <span class="activity-actor">{act.actor || 'Member'}</span>
                <span class="activity-time">{formatRelativeTime(act.created_at)}</span>
              </div>
              <div>{act.action}</div>
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </div>
{/if}

<!-- 6) Profile Edit Modal -->
{#if store.ui.profileModalOpen && store.currentUser}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.profileModalOpen = false; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="แก้ไขโปรไฟล์ของคุณ">
      <div class="small-modal-header">
        <h2>✨ แก้ไขโปรไฟล์ของคุณ</h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.profileModalOpen = false)}>✕</button>
      </div>
      <form class="small-modal-body" onsubmit={onProfileSubmit}>
        <div class="form-field">
          <label for="profName">ชื่อที่แสดง</label>
          <input id="profName" type="text" bind:value={pName} maxlength="32" required />
        </div>
        <div class="form-field">
          <label for="profRole">ตำแหน่ง / บทบาท</label>
          <input id="profRole" type="text" bind:value={pRoleTag} placeholder="เช่น Developer, Designer, Manager" maxlength="28" />
        </div>
        <div class="form-field">
          <span class="field-label">ไอคอน &amp; สีประจำตัว</span>
          <div class="avatar-preset-row">
            {#each AVATAR_PRESETS as av (av.emoji)}
              <button
                type="button"
                class="avatar-preset-btn"
                class:active={pAvatar.emoji === av.emoji && pAvatar.color === av.color}
                style="--av-color: {av.color}"
                aria-label="เลือกไอคอน {av.emoji}"
                onclick={() => (pAvatar = av)}
              >
                {av.emoji}
              </button>
            {/each}
          </div>
        </div>
        <div class="modal-footer">
          <span style="font-size:0.75rem; opacity:0.65;">{store.currentUser.email}</span>
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => (store.ui.profileModalOpen = false)}>ยกเลิก</button>
            <button type="submit" class="btn btn-primary" disabled={pBusy}>
              {pBusy ? 'กำลังบันทึก...' : '💾 บันทึกโปรไฟล์'}
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}
