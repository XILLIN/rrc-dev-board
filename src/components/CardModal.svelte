<script>
  import {
    store,
    NOTE_COLORS,
    OWNER_META,
    getCardOwners,
    deepClone,
    uid,
    todayIso
  } from '../lib/store.svelte.js';

  let view = $state('read'); // 'read' | 'edit' | 'create'
  let color = $state('yellow');
  let pinned = $state(false);
  let title = $state('');
  let owners = $state(['por', 'syn']);
  let columnId = $state('');
  let category = $state('');
  let resource = $state('');
  let priority = $state('normal');
  let updatedAt = $state(todayIso());
  let porRole = $state('');
  let synRole = $state('');
  let moominRole = $state('');
  let commands = $state('');
  let database = $state('');
  let perfSecurity = $state('');
  let exportsText = $state('');
  let description = $state('');
  let checklist = $state([]);
  let newCkText = $state('');

  const card = $derived(
    store.ui.cardModal.cardId
      ? store.activeBoard?.cards.find((c) => c.id === store.ui.cardModal.cardId) || null
      : null
  );

  $effect(() => {
    if (!store.ui.cardModal.open) return;
    const existing = card;
    if (existing) {
      view = store.ui.cardModal.mode === 'edit' ? 'edit' : 'read';
      loadFromCard(existing);
    } else {
      view = 'create';
      color = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)].id;
      pinned = false;
      title = '';
      owners = OWNER_META[store.workspace.activeRoleTab] ? [store.workspace.activeRoleTab] : ['por', 'syn'];
      columnId = store.ui.cardModal.defaultColId || store.activeBoard?.columns[0]?.id || '';
      category = '';
      resource = '';
      priority = 'normal';
      updatedAt = todayIso();
      porRole = '';
      synRole = '';
      moominRole = '';
      commands = '';
      database = '';
      perfSecurity = '';
      exportsText = '';
      description = '';
      checklist = [];
      newCkText = '';
    }
  });

  function loadFromCard(c) {
    color = c.color || 'yellow';
    pinned = Boolean(c.pinned);
    title = c.title || '';
    owners = [...getCardOwners(c)];
    columnId = c.columnId || store.activeBoard?.columns[0]?.id || '';
    category = c.category || '';
    resource = c.resource || '';
    priority = c.priority || 'normal';
    updatedAt = c.updatedAt || todayIso();
    porRole = c.porRole || '';
    synRole = c.synRole || '';
    moominRole = c.moominRole || '';
    commands = c.commands || '';
    database = c.database || '';
    perfSecurity = c.perfSecurity || '';
    exportsText = c.exports || '';
    description = c.description || '';
    checklist = deepClone(c.checklist || []);
    newCkText = '';
  }

  function close() {
    store.ui.cardModal.open = false;
  }

  function toggleOwner(key) {
    if (owners.includes(key)) {
      if (owners.length > 1) owners = owners.filter((o) => o !== key);
    } else {
      owners = [...owners, key];
    }
  }

  function addCkItem() {
    const t = newCkText.trim();
    if (!t) return;
    checklist = [...checklist, { id: uid('ck'), text: t, done: false }];
    newCkText = '';
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      owners: owners.length ? [...owners] : ['por', 'syn'],
      columnId,
      title: title.trim(),
      description: description.trim(),
      porRole: porRole.trim(),
      synRole: synRole.trim(),
      moominRole: moominRole.trim(),
      commands: commands.trim(),
      database: database.trim(),
      perfSecurity: perfSecurity.trim(),
      exports: exportsText.trim(),
      color,
      category: category.trim(),
      resource: resource.trim(),
      priority,
      pinned,
      checklist: deepClone(checklist),
      updatedAt: updatedAt || todayIso()
    };

    if (card) {
      store.updateCard(card.id, payload);
      view = 'read';
    } else {
      store.addCard(payload);
      close();
    }
  }

  const readerChecklist = $derived(Array.isArray(card?.checklist) ? card.checklist : []);
  const readerDone = $derived(readerChecklist.filter((i) => i.done).length);
  const readerPct = $derived(readerChecklist.length ? Math.round((readerDone / readerChecklist.length) * 100) : 0);

  const editDone = $derived(checklist.filter((i) => i.done).length);
  const editPct = $derived(checklist.length ? Math.round((editDone / checklist.length) * 100) : 0);

  const defaultCats = [
    'ALL_StartUp', 'ESX_Server_Core', 'PZ_Dynamic_Core', 'PZ_Menu', 'PZ_System', 'PZ_Cloth',
    'RRC_Zone', 'RRC_Model', 'RRC_Map', 'Syntax_Combat', 'Syntax_Phone', 'Syntex_System', 'Syntex_Vehicle_Core'
  ];
</script>

{#if store.ui.cardModal.open}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) close(); }}>
    <div class="postit-modal note-{color}">
      <div class="modal-tape" aria-hidden="true"></div>

      <div class="modal-header">
        <div class="modal-header-left">
          <span class="modal-kicker">
            {view === 'create' ? 'แปะ Post-it ใหม่' : view === 'read' ? 'รายละเอียดระบบ' : 'แก้ไข Post-it'}
          </span>
          <div class="modal-color-picker">
            {#each NOTE_COLORS as c}
              <button
                type="button"
                class="color-dot dot-{c.id}"
                class:active={color === c.id}
                title="สี{c.label}"
                onclick={() => {
                  color = c.id;
                  if (view === 'read' && card) store.updateCardColor(card.id, c.id);
                }}
              ></button>
            {/each}
          </div>
        </div>

        <div class="modal-header-actions">
          {#if view !== 'create' && card}
            <button
              type="button"
              class="btn btn-ink-outline"
              onclick={() => {
                if (view === 'read') { loadFromCard(card); view = 'edit'; }
                else view = 'read';
              }}
            >
              {view === 'read' ? '✏️ แก้ไข' : '📖 ดูแบบอ่าน'}
            </button>
          {/if}
          <button
            type="button"
            class="icon-btn"
            class:active={pinned}
            title="ปักหมุดไว้บนสุด"
            onclick={() => {
              pinned = !pinned;
              if (view === 'read' && card) store.togglePin(card.id);
            }}
          >
            📌
          </button>
          {#if view !== 'create' && card}
            <button
              type="button"
              class="icon-btn"
              title="ทำสำเนาโน้ตนี้"
              onclick={() => { store.duplicateCard(card.id); close(); }}
            >
              📋
            </button>
          {/if}
          <button type="button" class="icon-btn" title="ปิด (Esc)" onclick={close}>✕</button>
        </div>
      </div>

      {#if view === 'read' && card}
        {@const cardOwners = getCardOwners(card)}
        {@const colObj = store.activeBoard?.columns.find((c) => c.id === card.columnId)}
        {@const roleBoxes = [
          { key: 'por', cls: 'role-por', title: '🎨 หน้าที่ฝั่ง Por (UX / UI & Visual)', text: card.porRole },
          { key: 'syn', cls: 'role-syn', title: '⚙️ หน้าที่ฝั่ง Syn (Backend / SQL / Perf)', text: card.synRole },
          { key: 'moomin', cls: 'role-moomin', title: '🧊 หน้าที่ฝั่ง Moomin (3D Asset & Model)', text: card.moominRole }
        ].filter((r) => (r.text && r.text.trim()) || cardOwners.includes(r.key))}
        {@const specs = [
          { label: '⌨️ คำสั่ง & ปุ่มลัด', value: card.commands, mono: true },
          { label: '🗄️ ฐานข้อมูล / แคช (SQL)', value: card.database, mono: true },
          { label: '⚡ Performance & Security', value: card.perfSecurity, mono: false },
          { label: '🔌 Exports & การเชื่อมโยง', value: card.exports, mono: true }
        ].filter((s) => s.value && s.value.trim())}

        <div class="detail-view">
          <div class="detail-meta-strip">
            {#each cardOwners as ok}
              {#if OWNER_META[ok]}
                <span class="owner-badge {OWNER_META[ok].cls}">{OWNER_META[ok].icon} {OWNER_META[ok].label}</span>
              {/if}
            {/each}
            {#if card.category}<span class="cat-badge">{card.category}</span>{/if}
            {#if colObj}<span class="cat-badge">{colObj.emoji} {colObj.title}</span>{/if}
            {#if card.priority === 'high'}
              <span class="priority-badge priority-high">🔥 ด่วนมาก</span>
            {:else if card.priority === 'low'}
              <span class="priority-badge priority-low">🌿 ไม่รีบ</span>
            {:else}
              <span class="cat-badge">⚡ ปกติ</span>
            {/if}
            {#if card.updatedAt}<span class="cat-badge">📅 {card.updatedAt}</span>{/if}
          </div>

          <h2 class="detail-title">{card.title}</h2>

          {#if card.resource}
            <div><span class="detail-resource-chip">📁 {card.resource}</span></div>
          {/if}

          {#if roleBoxes.length > 0}
            <div class="detail-roles-grid">
              {#each roleBoxes as rb}
                <div class="role-box {rb.cls}">
                  <div class="role-box-title">{rb.title}</div>
                  <div class="role-box-text">{rb.text && rb.text.trim() ? rb.text : '—'}</div>
                </div>
              {/each}
            </div>
          {/if}

          <div class="detail-block">
            <div class="detail-block-label">📝 รายละเอียดระบบทั้งหมด</div>
            <div class="detail-description">{card.description || 'ยังไม่มีรายละเอียดเพิ่มเติม'}</div>
          </div>

          {#if specs.length > 0}
            <div class="detail-specs-grid">
              {#each specs as s}
                <div class="spec-card">
                  <div class="spec-card-label">{s.label}</div>
                  <div class="spec-card-value" class:mono={s.mono}>{s.value}</div>
                </div>
              {/each}
            </div>
          {/if}

          <div class="checklist-section">
            <div class="checklist-header">
              <span>☑️ รายการงาน / Checklist (ติ๊กอัปเดตได้ทันที)</span>
              <span>{readerDone} / {readerChecklist.length}</span>
            </div>
            <div class="checklist-progress-bar">
              <div class="checklist-progress-fill" style="width: {readerPct}%"></div>
            </div>
            <ul class="checklist-items">
              {#if readerChecklist.length === 0}
                <li style="font-size:0.8rem; opacity:0.6; padding:4px 2px;">ยังไม่มีรายการย่อย</li>
              {:else}
                {#each readerChecklist as item, idx (item.id || idx)}
                  <li class="checklist-item" class:done={item.done}>
                    <input
                      type="checkbox"
                      checked={item.done}
                      onchange={(e) => store.toggleChecklistItem(card.id, idx, e.currentTarget.checked)}
                    />
                    <span>{item.text}</span>
                  </li>
                {/each}
              {/if}
            </ul>
          </div>

          <div class="modal-footer">
            <div class="detail-move-wrap">
              <label for="quickMoveCol">ย้ายคอลัมน์:</label>
              <select
                id="quickMoveCol"
                value={card.columnId}
                onchange={(e) => store.moveCard(card.id, e.currentTarget.value, null)}
              >
                {#each store.activeBoard?.columns || [] as c}
                  <option value={c.id}>{c.emoji} {c.title}</option>
                {/each}
              </select>
            </div>
            <div class="modal-footer-right">
              <button type="button" class="btn btn-ink-outline" onclick={() => { loadFromCard(card); view = 'edit'; }}>✏️ แก้ไขข้อมูล</button>
              <button type="button" class="btn btn-ink-primary" onclick={close}>ปิดหน้าต่าง</button>
            </div>
          </div>
        </div>
      {:else}
        <form class="modal-body" onsubmit={onSubmit}>
          <div class="form-field">
            <label for="cardTitleInp">ชื่อระบบ / งาน</label>
            <input id="cardTitleInp" type="text" class="note-title-input" bind:value={title} placeholder="เช่น ระบบแจ้งเตือนรีเซิร์ฟ, แก้บั๊กการาจ..." required />
          </div>

          <div class="form-field">
            <label>ผู้รับผิดชอบ (เลือกได้มากกว่า 1 คนสำหรับงานร่วม)</label>
            <div class="owner-checkbox-group">
              <label class="owner-check-pill pill-por" class:checked={owners.includes('por')}>
                <input type="checkbox" checked={owners.includes('por')} onchange={() => toggleOwner('por')} /> 🎨 Por — UX / UI
              </label>
              <label class="owner-check-pill pill-syn" class:checked={owners.includes('syn')}>
                <input type="checkbox" checked={owners.includes('syn')} onchange={() => toggleOwner('syn')} /> ⚙️ Syn — Backend / SQL
              </label>
              <label class="owner-check-pill pill-moomin" class:checked={owners.includes('moomin')}>
                <input type="checkbox" checked={owners.includes('moomin')} onchange={() => toggleOwner('moomin')} /> 🧊 Moomin — 3D / Model
              </label>
            </div>
          </div>

          <div class="form-grid">
            <div class="form-field">
              <label for="cardColSel">สถานะ (คอลัมน์)</label>
              <select id="cardColSel" bind:value={columnId}>
                {#each store.activeBoard?.columns || [] as c}
                  <option value={c.id}>{c.emoji} {c.title}</option>
                {/each}
              </select>
            </div>
            <div class="form-field">
              <label for="cardCatInp">หมวดหมู่โฟลเดอร์</label>
              <input id="cardCatInp" type="text" list="catDatalist" bind:value={category} placeholder="เช่น PZ_Dynamic_Core, RRC_Model" />
              <datalist id="catDatalist">
                {#each Array.from(new Set([...defaultCats, ...store.boardCategories])) as c}
                  <option value={c}></option>
                {/each}
              </datalist>
            </div>
            <div class="form-field">
              <label for="cardResInp">Resource / โฟลเดอร์</label>
              <input id="cardResInp" type="text" bind:value={resource} placeholder="เช่น [RRC_Model] / MM_Skin_Skeleton" />
            </div>
            <div class="form-field">
              <label for="cardPriSel">ความสำคัญ</label>
              <select id="cardPriSel" bind:value={priority}>
                <option value="high">🔥 ด่วนมาก</option>
                <option value="normal">⚡ ปกติ</option>
                <option value="low">🌿 ไม่รีบ</option>
              </select>
            </div>
            <div class="form-field">
              <label for="cardDateInp">อัปเดตล่าสุด</label>
              <input id="cardDateInp" type="date" bind:value={updatedAt} />
            </div>
            <div class="form-field">
              <label for="cardCmdInp">⌨️ คำสั่ง &amp; ปุ่มลัด</label>
              <input id="cardCmdInp" type="text" bind:value={commands} placeholder="เช่น [F6], /admin" />
            </div>
          </div>

          <div class="form-grid three-col">
            <div class="form-field">
              <label for="cardPorInp">🎨 หน้าที่ Por (UX/UI)</label>
              <input id="cardPorInp" type="text" bind:value={porRole} placeholder="HUD, SVG, เมนู..." />
            </div>
            <div class="form-field">
              <label for="cardSynInp">⚙️ หน้าที่ Syn (Backend/SQL)</label>
              <input id="cardSynInp" type="text" bind:value={synRole} placeholder="Server, SQL, AC..." />
            </div>
            <div class="form-field">
              <label for="cardMooInp">🧊 หน้าที่ Moomin (3D/Model)</label>
              <input id="cardMooInp" type="text" bind:value={moominRole} placeholder="โมเดล .ydr/.ydd..." />
            </div>
          </div>

          <div class="form-grid">
            <div class="form-field">
              <label for="cardDbInp">🗄️ ฐานข้อมูล / แคช (SQL)</label>
              <input id="cardDbInp" type="text" bind:value={database} placeholder="เช่น MariaDB: owned_vehicles" />
            </div>
            <div class="form-field">
              <label for="cardPerfInp">⚡ Performance &amp; Security</label>
              <input id="cardPerfInp" type="text" bind:value={perfSecurity} placeholder="เช่น 0.00ms Idle, SafeRPC" />
            </div>
          </div>

          <div class="form-field">
            <label for="cardExpInp">🔌 Exports &amp; การเชื่อมโยง</label>
            <input id="cardExpInp" type="text" bind:value={exportsText} placeholder="เช่น Server: SetWorld, Client: OpenMenu" />
          </div>

          <div class="form-field">
            <label for="cardDescInp">📝 รายละเอียดเชิงลึกทั้งหมด</label>
            <textarea id="cardDescInp" rows="5" bind:value={description} placeholder="จดรายละเอียดว่าทำอะไรไปแล้วบ้าง..."></textarea>
          </div>

          <div class="checklist-section">
            <div class="checklist-header">
              <span>รายการย่อย (Checklist)</span>
              <span>{editDone} / {checklist.length}</span>
            </div>
            <div class="checklist-progress-bar">
              <div class="checklist-progress-fill" style="width: {editPct}%"></div>
            </div>
            <ul class="checklist-items">
              {#each checklist as item, idx (item.id || idx)}
                <li class="checklist-item" class:done={item.done}>
                  <input type="checkbox" bind:checked={item.done} />
                  <span>{item.text}</span>
                  <button type="button" class="checklist-remove-btn" onclick={() => (checklist = checklist.filter((_, i) => i !== idx))}>✕</button>
                </li>
              {/each}
            </ul>
            <div class="checklist-add-row">
              <input
                type="text"
                bind:value={newCkText}
                placeholder="เพิ่มรายการย่อยแล้วกด Enter..."
                onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCkItem(); } }}
              />
              <button type="button" class="btn btn-ink-outline" onclick={addCkItem}>เพิ่ม</button>
            </div>
          </div>

          <div class="modal-footer">
            {#if card}
              <button
                type="button"
                class="btn btn-danger-ghost"
                onclick={() => {
                  if (confirm('ต้องการลบ Post-it นี้ใช่ไหม?')) {
                    store.deleteCard(card.id);
                    close();
                  }
                }}
              >
                🗑️ ลบ Post-it
              </button>
            {:else}
              <span></span>
            {/if}
            <div class="modal-footer-right">
              <button type="button" class="btn btn-ink-ghost" onclick={() => { if (card && view === 'edit') view = 'read'; else close(); }}>ยกเลิก</button>
              <button type="submit" class="btn btn-ink-primary">💾 บันทึกโน้ต</button>
            </div>
          </div>
        </form>
      {/if}
    </div>
  </div>
{/if}
