<script>
  import {
    store,
    BOARD_TEMPLATES,
    AVATAR_PRESETS,
    ROLE_PRESETS,
    isInstructorRole,
    getAvatarInitials,
    formatRelativeTime
  } from '../lib/store.svelte.js';
  import Icon from './Icon.svelte';

  // Board Modal state
  let bTitle = $state('');
  let bSubtitle = $state('');
  let bTemplate = $state('classroom_brainstorm');
  let bThemeId = $state('liquid-aurora');
  let bUseMemberTabs = $state(true);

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
      bThemeId = editingBoard.themeId || 'liquid-aurora';
      bUseMemberTabs = Boolean(editingBoard.useMemberTabs);
    } else {
      bTitle = '';
      bSubtitle = '';
      bTemplate = store.ui.boardModal.defaultTemplate || 'classroom_brainstorm';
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
        icon: editingBoard.icon || '',
        themeId: bThemeId,
        useMemberTabs: bUseMemberTabs
      });
    } else {
      await store.createBoard({
        title: bTitle.trim(),
        subtitle: bSubtitle.trim(),
        icon: '',
        templateKey: bTemplate,
        themeId: bThemeId,
        useMemberTabs: bUseMemberTabs
      });
    }
    store.ui.boardModal = { open: false, editBoardId: null };
  }

  async function onDeleteBoard() {
    if (!editingBoard) return;
    const ok = await store.requestConfirm({
      title: `ลบบอร์ด "${editingBoard.title}" ถาวร?`,
      message: 'ข้อมูลคอลัมน์ โน้ต และประวัติการอัปเดตทั้งหมดในบอร์ดนี้จะถูกลบออกอย่างถาวร',
      confirmLabel: 'ลบบอร์ดถาวร',
      danger: true
    });
    if (ok) {
      await store.deleteBoard(editingBoard.id);
      store.ui.boardModal = { open: false, editBoardId: null };
    }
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
      joinError = err?.message || 'ไม่พบห้องเรียนหรือบอร์ดที่ตรงกับรหัสนี้';
    } finally {
      joinBusy = false;
    }
  }

  // Column Modal state
  let colTitle = $state('');
  let colAccent = $state('#0066cc');

  const editingCol = $derived(
    store.ui.columnModal.colId
      ? store.activeBoard?.columns.find((c) => c.id === store.ui.columnModal.colId) || null
      : null
  );

  $effect(() => {
    if (!store.ui.columnModal.open) return;
    if (editingCol) {
      colTitle = editingCol.title;
      colAccent = editingCol.accent || '#0066cc';
    } else {
      colTitle = '';
      colAccent = '#0066cc';
    }
  });

  function onColSubmit(e) {
    e.preventDefault();
    if (!colTitle.trim()) return;
    store.saveColumn({
      id: editingCol?.id || null,
      title: colTitle.trim(),
      emoji: '',
      accent: colAccent
    });
    store.ui.columnModal.open = false;
  }

  // Profile Modal state
  let pName = $state('');
  let pRolePreset = $state('student');
  let pCustomRole = $state('');
  let pAvatarColor = $state('#0066cc');
  let pBusy = $state(false);

  $effect(() => {
    if (!store.ui.profileModalOpen || !store.currentUser) return;
    pName = store.currentUser.displayName || '';
    const existingRole = store.currentUser.roleTag || '';
    const matchedPreset = ROLE_PRESETS.find((r) => r.label === existingRole && r.id !== 'member');
    if (matchedPreset) {
      pRolePreset = matchedPreset.id;
      pCustomRole = '';
    } else if (existingRole) {
      pRolePreset = 'member';
      pCustomRole = existingRole;
    } else {
      pRolePreset = 'student';
      pCustomRole = '';
    }
    pAvatarColor = store.currentUser.avatarColor || AVATAR_PRESETS[0].color;
  });

  async function onProfileSubmit(e) {
    e.preventDefault();
    if (!pName.trim()) return;
    const roleTag =
      pRolePreset === 'member'
        ? pCustomRole.trim() || 'สมาชิกทีม'
        : ROLE_PRESETS.find((r) => r.id === pRolePreset)?.label || 'นักศึกษา';

    pBusy = true;
    try {
      await store.updateProfile({
        displayName: pName.trim(),
        roleTag,
        avatarEmoji: getAvatarInitials(pName.trim()),
        avatarColor: pAvatarColor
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
    store.addToast(`คัดลอกรหัสเข้าห้อง "${code}" แล้ว`);
  }

  async function copyInviteLink() {
    const code = store.activeBoard?.inviteCode || '';
    if (!code) return;
    const link = `${window.location.origin}${window.location.pathname}?join=${encodeURIComponent(code)}`;
    try { await navigator.clipboard.writeText(link); } catch {}
    store.addToast('คัดลอกลิงก์เชิญเข้าห้องเรียนแล้ว');
  }

  async function onRemoveMember(m) {
    const ok = await store.requestConfirm({
      title: `นำ "${m.displayName}" ออกจากบอร์ด?`,
      message: 'สมาชิกคนนี้จะไม่สามารถเข้าถึงบอร์ดนี้ได้จนกว่าจะเข้าร่วมด้วยรหัสใหม่อีกครั้ง',
      confirmLabel: 'นำออกจากบอร์ด',
      danger: true
    });
    if (ok) store.removeMember(m.userId);
  }

  async function onLeaveBoard() {
    if (!store.activeBoard || !store.currentUser) return;
    const ok = await store.requestConfirm({
      title: `ออกจากบอร์ด "${store.activeBoard.title}"?`,
      message: 'คุณสามารถกลับเข้ามาใหม่ได้ภายหลังหากมีรหัสเชิญของห้องนี้',
      confirmLabel: 'ออกจากบอร์ด',
      danger: true
    });
    if (ok) store.removeMember(store.currentUser.id);
  }
</script>

<!-- 1) Create / Edit Board Modal -->
{#if store.ui.boardModal.open}
  <div class="modal-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) store.ui.boardModal = { open: false, editBoardId: null }; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="สร้างหรือแก้ไขบอร์ด">
      <div class="small-modal-header">
        <h2>
          <Icon name={editingBoard ? 'settings' : 'plus'} size={18} />
          <span>{editingBoard ? 'ตั้งค่าห้องเรียน / บอร์ด' : 'สร้างห้องเรียน / บอร์ดใหม่'}</span>
        </h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.boardModal = { open: false, editBoardId: null })}>
          <Icon name="x" size={16} />
        </button>
      </div>

      <form class="small-modal-body" onsubmit={onBoardSubmit}>
        <div class="form-field">
          <label for="bTitle">ชื่อห้องเรียนหรือบอร์ด</label>
          <input
            id="bTitle"
            type="text"
            bind:value={bTitle}
            placeholder="เช่น CS101 ระดมสมองสัปดาห์ที่ 4, โปรเจกต์กลุ่ม 2..."
            required
            maxlength="60"
          />
        </div>
        <div class="form-field">
          <label for="bSub">คำอธิบายรายวิชา / วัตถุประสงค์ (ไม่บังคับ)</label>
          <input
            id="bSub"
            type="text"
            bind:value={bSubtitle}
            placeholder="เช่น Sec 01 · ภาคเรียนที่ 2 · อ.สมชาย"
            maxlength="120"
          />
        </div>

        <div class="form-grid">
          {#if !editingBoard}
            <div class="form-field">
              <label for="bTpl">เทมเพลตคอลัมน์เริ่มต้น</label>
              <select id="bTpl" bind:value={bTemplate}>
                {#each Object.entries(BOARD_TEMPLATES) as [key, tpl]}
                  <option value={key}>{tpl.name} ({tpl.tag})</option>
                {/each}
              </select>
            </div>
          {/if}
          <div class="form-field">
            <label for="bTheme">ธีมประจำบอร์ด</label>
            <select id="bTheme" bind:value={bThemeId}>
              {#each store.allThemes as t}
                <option value={t.id}>{t.name}{t.builtin ? '' : ' (กำหนดเอง)'}</option>
              {/each}
            </select>
          </div>
        </div>

        <label class="checkbox-row">
          <input type="checkbox" bind:checked={bUseMemberTabs} />
          <span>เปิดแถบกรองโน้ตแยกตามสมาชิกในห้องเรียน</span>
        </label>

        <div class="modal-footer">
          {#if editingBoard && editingBoard.ownerId === store.currentUser?.id}
            <button type="button" class="btn btn-danger-ghost" onclick={onDeleteBoard}>
              <Icon name="trash" size={14} />
              <span>ลบบอร์ดนี้</span>
            </button>
          {:else}
            <span></span>
          {/if}
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => (store.ui.boardModal = { open: false, editBoardId: null })}>ยกเลิก</button>
            <button type="submit" class="btn btn-primary">
              <Icon name="check" size={15} />
              <span>{editingBoard ? 'บันทึกการตั้งค่า' : 'สร้างบอร์ด'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- 2) Join Board Modal -->
{#if store.ui.joinModalOpen}
  <div class="modal-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) { store.ui.joinModalOpen = false; joinError = ''; } }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="เข้าร่วมห้องเรียนด้วยรหัสเชิญ">
      <div class="small-modal-header">
        <h2>
          <Icon name="key" size={18} />
          <span>เข้าร่วมห้องเรียนด้วยรหัสเชิญ</span>
        </h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => { store.ui.joinModalOpen = false; joinError = ''; }}>
          <Icon name="x" size={16} />
        </button>
      </div>
      <form class="small-modal-body" onsubmit={onJoinSubmit}>
        <p class="sync-hint">กรอกรหัสเข้าห้อง (Invite Code) ที่อาจารย์หรือหัวหน้าทีมแจ้ง เพื่อเข้าร่วมบอร์ดและทำงานร่วมกันทันที</p>
        {#if joinError}
          <div class="auth-error" role="alert">{joinError}</div>
        {/if}
        <div class="form-field">
          <label for="joinCodeInp">รหัสเข้าห้อง (Invite Code)</label>
          <input id="joinCodeInp" type="text" class="code-input" bind:value={joinCode} placeholder="GB-A1B2C3" required />
        </div>
        <div class="modal-footer">
          <span></span>
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => { store.ui.joinModalOpen = false; joinError = ''; }}>ยกเลิก</button>
            <button type="submit" class="btn btn-primary" disabled={joinBusy}>
              <Icon name="check" size={15} />
              <span>{joinBusy ? 'กำลังเข้าร่วม...' : 'เข้าร่วมห้องเรียน'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- 3) Members & Classroom Share Modal -->
{#if store.ui.membersModalOpen && store.activeBoard}
  <div class="modal-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) store.ui.membersModalOpen = false; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="สมาชิกและรหัสเข้าห้องเรียน">
      <div class="small-modal-header">
        <h2>
          <Icon name="users" size={18} />
          <span>สมาชิก &amp; รหัสเข้าห้องเรียน</span>
        </h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.membersModalOpen = false)}>
          <Icon name="x" size={16} />
        </button>
      </div>
      <div class="small-modal-body">
        <div class="invite-share-box">
          <div class="invite-share-top">
            <div>
              <div class="invite-label">รหัสเชิญเข้าห้องเรียน (Invite Code)</div>
              <div class="invite-code-big">{store.activeBoard.inviteCode || '—'}</div>
            </div>
            <button
              type="button"
              class="btn btn-primary"
              onclick={() => { store.ui.membersModalOpen = false; store.ui.codeOverlayOpen = true; }}
            >
              <Icon name="maximize" size={14} />
              <span>ฉายเต็มจอ</span>
            </button>
          </div>
          <div class="invite-share-actions">
            <button type="button" class="btn btn-glass" onclick={copyInviteCode}>
              <Icon name="copy" size={14} />
              <span>คัดลอกรหัส</span>
            </button>
            <button type="button" class="btn btn-glass" onclick={copyInviteLink}>
              <Icon name="link" size={14} />
              <span>คัดลอกลิงก์เชิญ</span>
            </button>
          </div>
        </div>

        {#if store.currentUserBoardRole === 'owner' && store.nonOwnerMembers.length > 0}
          <div class="classroom-control-bar">
            <div class="classroom-control-text">
              <strong>ควบคุมสิทธิ์การแก้ไขทั้งห้อง</strong>
              <span>
                {store.allNonOwnersLocked
                  ? 'ขณะนี้บอร์ดถูกล็อก — นักศึกษาดูได้อย่างเดียว'
                  : 'ขณะนี้นักศึกษาสามารถแปะโน้ตและแก้ไขบนบอร์ดได้'}
              </span>
            </div>
            <button
              type="button"
              class="btn"
              class:btn-primary={store.allNonOwnersLocked}
              class:btn-glass={!store.allNonOwnersLocked}
              onclick={() => store.setAllNonOwnerRole(store.allNonOwnersLocked ? 'editor' : 'viewer')}
            >
              <Icon name={store.allNonOwnersLocked ? 'unlock' : 'lock'} size={14} />
              <span>{store.allNonOwnersLocked ? 'ปลดล็อกบอร์ด' : 'ล็อกชั่วคราว'}</span>
            </button>
          </div>
        {/if}

        <div class="form-field">
          <span class="field-label tabular-nums">สมาชิกในห้องนี้ ({store.activeBoardMembers.length} คน)</span>
          <div class="members-list">
            {#each store.activeBoardMembers as m (m.userId)}
              {@const memberIsInst = m.role === 'owner' || isInstructorRole(m.roleTag)}
              <div class="member-row">
                <div class="member-left">
                  <span class="member-avatar-sm" style="background: {m.avatarColor || 'var(--accent-primary)'}">
                    {getAvatarInitials(m.displayName)}
                  </span>
                  <div>
                    <strong>
                      {m.displayName}
                      {#if m.userId === store.currentUser?.id}
                        <span class="you-tag">(คุณ)</span>
                      {/if}
                    </strong>
                    <div class="member-meta-sub">
                      {#if memberIsInst}
                        <Icon name="graduationCap" size={12} />
                      {/if}
                      <span>{m.roleTag || 'นักศึกษา'}</span>
                    </div>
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
                      <option value="editor">แก้ไขได้ (Editor)</option>
                      <option value="viewer">ดูอย่างเดียว (Viewer)</option>
                    </select>
                    <button
                      type="button"
                      class="col-icon-btn"
                      title="นำออกจากห้องเรียน"
                      aria-label="นำ {m.displayName} ออกจากบอร์ด"
                      onclick={() => onRemoveMember(m)}
                    >
                      <Icon name="x" size={14} />
                    </button>
                  {:else}
                    <span class="member-badge">
                      <Icon name={m.role === 'owner' ? 'shield' : m.role === 'viewer' ? 'lock' : 'edit'} size={12} />
                      <span>
                        {m.role === 'owner' ? 'ผู้สร้าง' : m.role === 'viewer' ? 'ดูอย่างเดียว' : 'แก้ไขได้'}
                      </span>
                    </span>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        </div>

        {#if store.currentUserBoardRole !== 'owner' && store.currentUser}
          <div class="modal-footer">
            <button type="button" class="btn btn-danger-ghost" onclick={onLeaveBoard}>
              <Icon name="logout" size={14} />
              <span>ออกจากบอร์ดนี้</span>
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
  <div class="modal-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) store.ui.columnModal.open = false; }}>
    <div class="glass-modal modal-compact liquid-glass-strong" role="dialog" aria-modal="true" aria-label="เพิ่มหรือแก้ไขคอลัมน์">
      <div class="small-modal-header">
        <h2>
          <Icon name="columns" size={18} />
          <span>{editingCol ? 'แก้ไขคอลัมน์' : 'เพิ่มคอลัมน์ใหม่'}</span>
        </h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.columnModal.open = false)}>
          <Icon name="x" size={16} />
        </button>
      </div>
      <form class="small-modal-body" onsubmit={onColSubmit}>
        <div class="form-field">
          <label for="colTitleInp">ชื่อคอลัมน์</label>
          <input id="colTitleInp" type="text" bind:value={colTitle} placeholder="เช่น รออาจารย์ตรวจ, กำลังอภิปราย..." required />
        </div>
        <div class="form-field">
          <label for="colAccentInp">สีจุดสถานะหัวคอลัมน์</label>
          <input id="colAccentInp" type="color" bind:value={colAccent} />
        </div>
        <div class="modal-footer">
          <span></span>
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => (store.ui.columnModal.open = false)}>ยกเลิก</button>
            <button type="submit" class="btn btn-primary">
              <Icon name="check" size={15} />
              <span>บันทึกคอลัมน์</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- 5) Activity Feed Modal -->
{#if store.ui.activityModalOpen && store.activeBoard}
  <div class="modal-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) store.ui.activityModalOpen = false; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="ประวัติการอัปเดตล่าสุด">
      <div class="small-modal-header">
        <h2>
          <Icon name="history" size={18} />
          <span>ประวัติการอัปเดตล่าสุด</span>
        </h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.activityModalOpen = false)}>
          <Icon name="x" size={16} />
        </button>
      </div>
      <div class="activity-list">
        {#if !store.activeBoard.activities?.length}
          <div class="activity-empty">ยังไม่มีประวัติการแก้ไขในบอร์ดนี้</div>
        {:else}
          {#each store.activeBoard.activities as act, i (act.id || i)}
            <div class="activity-item">
              <div class="activity-top">
                <span class="activity-actor">{act.actor || 'สมาชิก'}</span>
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
  <div class="modal-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) store.ui.profileModalOpen = false; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="แก้ไขโปรไฟล์ของคุณ">
      <div class="small-modal-header">
        <h2>
          <Icon name="user" size={18} />
          <span>แก้ไขโปรไฟล์และบทบาท</span>
        </h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.profileModalOpen = false)}>
          <Icon name="x" size={16} />
        </button>
      </div>
      <form class="small-modal-body" onsubmit={onProfileSubmit}>
        <div class="form-field">
          <label for="profName">ชื่อที่แสดงในห้องเรียน</label>
          <input id="profName" type="text" bind:value={pName} maxlength="32" required />
        </div>

        <div class="form-field">
          <span class="field-label">บทบาทของคุณ</span>
          <div class="role-preset-grid">
            {#each ROLE_PRESETS as r (r.id)}
              <button
                type="button"
                class="role-preset-btn"
                class:active={pRolePreset === r.id}
                onclick={() => (pRolePreset = r.id)}
              >
                <Icon name={r.isInstructor ? 'graduationCap' : r.id === 'student' ? 'bookOpen' : 'user'} size={15} />
                <span>{r.label}</span>
              </button>
            {/each}
          </div>
        </div>

        {#if pRolePreset === 'member'}
          <div class="form-field">
            <label for="profRoleCustom">ระบุตำแหน่งหรือกลุ่ม</label>
            <input id="profRoleCustom" type="text" bind:value={pCustomRole} placeholder="เช่น กลุ่ม 2, Developer, Designer" maxlength="28" />
          </div>
        {/if}

        <div class="form-field">
          <span class="field-label">สีประจำตัว</span>
          <div class="avatar-preset-row">
            {#each AVATAR_PRESETS as av (av.color)}
              <button
                type="button"
                class="avatar-color-dot"
                class:active={pAvatarColor === av.color}
                style="--av-color: {av.color}"
                aria-label="เลือกสี {av.label}"
                onclick={() => (pAvatarColor = av.color)}
              >
                {#if pAvatarColor === av.color}
                  <Icon name="check" size={14} strokeWidth={2.4} />
                {/if}
              </button>
            {/each}
          </div>
        </div>

        <div class="modal-footer">
          <span style="font-size:0.76rem; color: var(--text-muted);">{store.currentUser.email}</span>
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => (store.ui.profileModalOpen = false)}>ยกเลิก</button>
            <button type="submit" class="btn btn-primary" disabled={pBusy}>
              <Icon name="check" size={15} />
              <span>{pBusy ? 'กำลังบันทึก...' : 'บันทึกโปรไฟล์'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- 7) Full-Screen Classroom Code Projection Overlay (for Lecture Hall Projectors) -->
{#if store.ui.codeOverlayOpen && store.activeBoard}
  <div class="code-projection-overlay" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) store.ui.codeOverlayOpen = false; }}>
    <div class="code-projection-card liquid-glass-strong" role="dialog" aria-modal="true" aria-label="รหัสเข้าห้องเรียนสำหรับฉายหน้าจอ">
      <div class="code-projection-header">
        <span class="role-badge-instructor">
          <Icon name="graduationCap" size={14} />
          <span>รหัสเข้าร่วมห้องเรียน</span>
        </span>
        <button
          type="button"
          class="icon-btn"
          title="ปิด (Esc)"
          aria-label="ปิดหน้าต่างรหัสเข้าห้อง"
          onclick={() => (store.ui.codeOverlayOpen = false)}
        >
          <Icon name="x" size={17} />
        </button>
      </div>

      <div>
        <h2 class="code-projection-title">{store.activeBoard.title}</h2>
        {#if store.activeBoard.subtitle}
          <p class="code-projection-sub">{store.activeBoard.subtitle}</p>
        {/if}
      </div>

      <div class="code-projection-code" aria-label="รหัสห้องเรียน {store.activeBoard.inviteCode}">
        {store.activeBoard.inviteCode || '—'}
      </div>

      <div class="code-projection-meta tabular-nums">
        <span>เข้าร่วมแล้ว <strong>{store.activeBoardMembers.length}</strong> คน</span>
        <span>·</span>
        <span>เปิด GlassBoard แล้วกด <strong>เข้าร่วมด้วยรหัสห้อง</strong></span>
      </div>

      <div class="code-projection-actions">
        <button type="button" class="btn btn-primary" onclick={copyInviteCode}>
          <Icon name="copy" size={15} />
          <span>คัดลอกรหัสเข้าห้อง</span>
        </button>
        <button type="button" class="btn btn-glass" onclick={copyInviteLink}>
          <Icon name="link" size={15} />
          <span>คัดลอกลิงก์เชิญตรง</span>
        </button>
        <button type="button" class="btn btn-glass" onclick={() => (store.ui.codeOverlayOpen = false)}>
          กลับไปที่บอร์ด
        </button>
      </div>
    </div>
  </div>
{/if}

<!-- 8) Liquid Glass Confirm Dialog (Replaces native window.confirm) -->
{#if store.ui.confirmDialog.open}
  <div class="modal-backdrop" role="presentation" style="z-index: 180;" onclick={(e) => { if (e.target === e.currentTarget) store.resolveConfirm(false); }}>
    <div class="glass-modal modal-compact liquid-glass-strong" role="alertdialog" aria-modal="true" aria-label={store.ui.confirmDialog.title}>
      <div class="small-modal-header">
        <h2>
          <Icon name={store.ui.confirmDialog.danger ? 'alertTriangle' : 'helpCircle'} size={18} />
          <span>{store.ui.confirmDialog.title}</span>
        </h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => store.resolveConfirm(false)}>
          <Icon name="x" size={16} />
        </button>
      </div>
      <div class="small-modal-body">
        {#if store.ui.confirmDialog.message}
          <p class="confirm-message">{store.ui.confirmDialog.message}</p>
        {/if}
        <div class="modal-footer">
          <span></span>
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => store.resolveConfirm(false)}>
              {store.ui.confirmDialog.cancelLabel || 'ยกเลิก'}
            </button>
            <button
              type="button"
              class="btn"
              class:btn-danger-ghost={store.ui.confirmDialog.danger}
              class:btn-primary={!store.ui.confirmDialog.danger}
              onclick={() => store.resolveConfirm(true)}
            >
              {store.ui.confirmDialog.confirmLabel || 'ยืนยัน'}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
{/if}
