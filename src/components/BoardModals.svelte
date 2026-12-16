<script>
  import { store, BOARD_TEMPLATES, formatRelativeTime } from '../lib/store.svelte.js';
  import { getEffectiveSupabaseConfig } from '../lib/supabase.js';

  // Board Modal state
  let bTitle = $state('');
  let bSubtitle = $state('');
  let bIcon = $state('🚀');
  let bTemplate = $state('kanban');
  let bThemeId = $state('liquid-aurora');
  let bUseRoleTabs = $state(true);

  const emojiList = ['📌', '🚀', '🎮', '🧊', '🎨', '⚙️', '🐛', '🗺️', '🚗', '🏆'];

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
      bUseRoleTabs = Boolean(editingBoard.useRoleTabs);
    } else {
      bTitle = '';
      bSubtitle = '';
      bIcon = '🚀';
      bTemplate = 'kanban';
      bThemeId = 'liquid-aurora';
      bUseRoleTabs = true;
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
        useRoleTabs: bUseRoleTabs
      });
    } else {
      await store.createBoard({
        title: bTitle.trim(),
        subtitle: bSubtitle.trim(),
        icon: bIcon,
        templateKey: bTemplate,
        themeId: bThemeId,
        useRoleTabs: bUseRoleTabs
      });
    }
    store.ui.boardModal.open = false;
  }

  // Join Board state
  let joinCode = $state('');
  async function onJoinSubmit(e) {
    e.preventDefault();
    try {
      await store.joinBoardByCode(joinCode);
      joinCode = '';
      store.ui.joinModalOpen = false;
    } catch (err) {
      alert(err?.message || 'ไม่พบบอร์ดรหัสนี้');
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
      colAccent = '#ec4899';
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

  // Cloud Settings state
  let cloudUrl = $state('');
  let cloudKey = $state('');

  $effect(() => {
    if (!store.ui.cloudModalOpen) return;
    const cfg = getEffectiveSupabaseConfig();
    cloudUrl = cfg.url;
    cloudKey = cfg.anonKey;
  });

  async function onCloudSubmit(e) {
    e.preventDefault();
    await store.saveCloudSettings(cloudUrl, cloudKey);
  }

  async function copyInviteCode() {
    const code = store.activeBoard?.inviteCode || 'RRC-TEAM';
    try { await navigator.clipboard.writeText(code); } catch {}
    store.addToast(`คัดลอกรหัสเชิญ "${code}" แล้ว 📋`);
  }
</script>

<!-- 1) Create / Edit Board Modal -->
{#if store.ui.boardModal.open}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.boardModal.open = false; }}>
    <div class="glass-modal liquid-glass-strong">
      <div class="small-modal-header">
        <h2>{editingBoard ? '✎ ตั้งค่าบอร์ด' : '＋ สร้างบอร์ดใหม่'}</h2>
        <button type="button" class="icon-btn" onclick={() => (store.ui.boardModal.open = false)}>✕</button>
      </div>

      <form class="small-modal-body" onsubmit={onBoardSubmit}>
        <div class="form-field">
          <label for="bTitle">ชื่อบอร์ด</label>
          <input id="bTitle" type="text" bind:value={bTitle} placeholder="เช่น Season 2 Roadmap, 3D Assets Queue..." required maxlength="60" />
        </div>
        <div class="form-field">
          <label for="bSub">คำอธิบายสั้นๆ</label>
          <input id="bSub" type="text" bind:value={bSubtitle} placeholder="เช่น บอร์ดวางแผนอัปเดตแพตช์ใหญ่..." maxlength="120" />
        </div>
        <div class="form-field">
          <label>เลือกไอคอนบอร์ด</label>
          <div class="emoji-picker-row">
            {#each emojiList as em}
              <button type="button" class="emoji-opt" class:active={bIcon === em} onclick={() => (bIcon = em)}>{em}</button>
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
          <input type="checkbox" bind:checked={bUseRoleTabs} />
          <span>เปิดแถบกรองแยกคน (Por / Syn / Moomin / Team) บนบอร์ดนี้</span>
        </label>

        <div class="modal-footer">
          {#if editingBoard && store.workspace.boards.length > 1}
            <button
              type="button"
              class="btn btn-danger-ghost"
              onclick={async () => {
                if (confirm(`ต้องการลบบอร์ด "${editingBoard.title}" ถาวรใช่ไหม?`)) {
                  await store.deleteBoard(editingBoard.id);
                  store.ui.boardModal.open = false;
                }
              }}
            >
              🗑️ ลบบอร์ดนี้
            </button>
          {:else}
            <span></span>
          {/if}
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => (store.ui.boardModal.open = false)}>ยกเลิก</button>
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
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.joinModalOpen = false; }}>
    <div class="glass-modal liquid-glass-strong">
      <div class="small-modal-header">
        <h2>🔑 เข้าร่วมบอร์ดทีมด้วยรหัสเชิญ</h2>
        <button type="button" class="icon-btn" onclick={() => (store.ui.joinModalOpen = false)}>✕</button>
      </div>
      <form class="small-modal-body" onsubmit={onJoinSubmit}>
        <p class="sync-hint">กรอกรหัสเชิญ (Invite Code) จากเมนู <strong>👥 สมาชิก &amp; แชร์บอร์ด</strong> เพื่อเข้าทำงานร่วมกัน</p>
        <div class="form-field">
          <label for="joinCodeInp">รหัสเชิญ (Invite Code)</label>
          <input id="joinCodeInp" type="text" class="code-input" bind:value={joinCode} placeholder="เช่น RRC-MAIN หรือ RRC-4821" required />
        </div>
        <div class="modal-footer">
          <span></span>
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => (store.ui.joinModalOpen = false)}>ยกเลิก</button>
            <button type="submit" class="btn btn-primary">🚀 เข้าร่วมบอร์ด</button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- 3) Members & Share Modal -->
{#if store.ui.membersModalOpen && store.activeBoard}
  {@const members = store.activeBoard.members?.length ? store.activeBoard.members : store.currentUser ? [{ userId: store.currentUser.id, displayName: store.currentUser.displayName, role: 'owner', roleTag: store.currentUser.roleTag, avatarEmoji: store.currentUser.avatarEmoji }] : []}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.membersModalOpen = false; }}>
    <div class="glass-modal liquid-glass-strong">
      <div class="small-modal-header">
        <h2>👥 สมาชิก &amp; แชร์บอร์ด</h2>
        <button type="button" class="icon-btn" onclick={() => (store.ui.membersModalOpen = false)}>✕</button>
      </div>
      <div class="small-modal-body">
        <div class="invite-share-box">
          <div>
            <div class="invite-label">รหัสเชิญเข้าบอร์ดนี้ (Invite Code)</div>
            <div class="invite-code-big">{store.activeBoard.inviteCode || 'RRC-MAIN'}</div>
          </div>
          <button type="button" class="btn btn-primary" onclick={copyInviteCode}>📋 คัดลอกรหัส</button>
        </div>

        <div class="form-field">
          <label>สมาชิกในบอร์ดนี้ ({members.length})</label>
          <div class="members-list">
            {#each members as m (m.userId)}
              <div class="member-row">
                <div class="member-left">
                  <span style="font-size:1.15rem">{m.avatarEmoji || '✨'}</span>
                  <div>
                    <strong>{m.displayName}</strong>
                    <div style="font-size:0.74rem; opacity:0.72">{m.roleTag || 'Member'}</div>
                  </div>
                </div>
                <span class="member-badge">
                  {m.role === 'owner' ? '👑 Owner' : m.role === 'viewer' ? '👁️ Viewer' : '✏️ Editor'}
                </span>
              </div>
            {/each}
          </div>
        </div>
      </div>
    </div>
  </div>
{/if}

<!-- 4) Column Add / Edit Modal -->
{#if store.ui.columnModal.open}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.columnModal.open = false; }}>
    <div class="glass-modal liquid-glass-strong">
      <div class="small-modal-header">
        <h2>{editingCol ? 'แก้ไขคอลัมน์' : 'เพิ่มคอลัมน์ใหม่'}</h2>
        <button type="button" class="icon-btn" onclick={() => (store.ui.columnModal.open = false)}>✕</button>
      </div>
      <form class="small-modal-body" onsubmit={onColSubmit}>
        <div class="form-field">
          <label for="colTitleInp">ชื่อคอลัมน์</label>
          <input id="colTitleInp" type="text" bind:value={colTitle} placeholder="เช่น รออัปขึ้นเซิร์ฟจริง" required />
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

<!-- 5) Supabase Cloud & .env Modal -->
{#if store.ui.cloudModalOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.cloudModalOpen = false; }}>
    <div class="glass-modal liquid-glass-strong">
      <div class="small-modal-header">
        <h2>☁️ ตั้งค่า Supabase Cloud &amp; .env</h2>
        <button type="button" class="icon-btn" onclick={() => (store.ui.cloudModalOpen = false)}>✕</button>
      </div>

      <div class="sync-status-box" class:ok={store.cloud.configured} class:warn={!store.cloud.configured}>
        {#if store.cloud.configured}
          <strong>🟢 เชื่อมต่อ Supabase Cloud แล้ว {store.cloud.fromEnv ? '(อ่านจาก .env / GitHub Secrets)' : '(ค่า Override ในเบราว์เซอร์)'}</strong>
        {:else}
          <strong>💾 กำลังทำงานในโหมด Local</strong><br />
          ใส่ค่า <code>VITE_SUPABASE_URL</code> และ <code>VITE_SUPABASE_ANON_KEY</code> ในไฟล์ <code>.env</code> (หรือ GitHub Actions Secrets) หรือวางทดสอบตรงนี้ได้ทันที
        {/if}
      </div>

      <form class="small-modal-body" onsubmit={onCloudSubmit}>
        <div class="form-field">
          <label for="cloudUrlInp">Supabase Project URL (VITE_SUPABASE_URL)</label>
          <input id="cloudUrlInp" type="text" bind:value={cloudUrl} placeholder="https://xxxxxxxxxxxx.supabase.co" />
        </div>
        <div class="form-field">
          <label for="cloudKeyInp">Supabase Anon / Publishable Key (VITE_SUPABASE_ANON_KEY)</label>
          <input id="cloudKeyInp" type="text" bind:value={cloudKey} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..." />
        </div>
        <p class="sync-hint">
          💡 <strong>GitHub Pages + .env:</strong> เพิ่มค่าทั้ง 2 ตัวใน GitHub Repo → <em>Settings → Secrets and variables → Actions</em> แล้ว GitHub Actions จะ Build ให้อัตโนมัติโดยไม่ต้อง Commit ไฟล์ <code>.env</code> ขึ้น Repo
        </p>
        <div class="modal-footer">
          {#if store.cloud.configured && !store.cloud.fromEnv}
            <button type="button" class="btn btn-danger-ghost" onclick={() => store.disconnectCloud()}>ล้างค่า Override</button>
          {:else}
            <span></span>
          {/if}
          <div class="modal-footer-right">
            <button type="button" class="btn btn-glass" onclick={() => (store.ui.cloudModalOpen = false)}>ปิด</button>
            <button type="submit" class="btn btn-primary">🔗 บันทึก &amp; เชื่อมต่อ</button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}

<!-- 6) Activity Feed Modal -->
{#if store.ui.activityModalOpen && store.activeBoard}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) store.ui.activityModalOpen = false; }}>
    <div class="glass-modal liquid-glass-strong">
      <div class="small-modal-header">
        <h2>📜 ประวัติการอัปเดตล่าสุด</h2>
        <button type="button" class="icon-btn" onclick={() => (store.ui.activityModalOpen = false)}>✕</button>
      </div>
      <div class="activity-list">
        {#if !store.activeBoard.activities?.length}
          <div class="activity-empty">ยังไม่มีประวัติการแก้ไขในบอร์ดนี้</div>
        {:else}
          {#each store.activeBoard.activities as act, i (act.id || i)}
            <div class="activity-item">
              <div class="activity-top">
                <span class="activity-actor">{act.actor || 'Team'}</span>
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
