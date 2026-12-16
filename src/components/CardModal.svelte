<script>
  import {
    store,
    NOTE_COLORS,
    deepClone,
    uid,
    todayIso,
    formatDateShort,
    isDueSoonOrOverdue
  } from '../lib/store.svelte.js';

  let view = $state('read'); // 'read' | 'edit' | 'create'
  let color = $state('yellow');
  let pinned = $state(false);
  let title = $state('');
  let assignees = $state([]);
  let columnId = $state('');
  let category = $state('');
  let reference = $state('');
  let priority = $state('normal');
  let dueDate = $state('');
  let updatedAt = $state(todayIso());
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
      view = store.ui.cardModal.mode === 'edit' && store.canEditActiveBoard ? 'edit' : 'read';
      loadFromCard(existing);
    } else {
      view = 'create';
      color = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)].id;
      pinned = false;
      title = '';
      const tab = store.workspace.activeMemberTab;
      if (tab !== 'all' && tab !== 'unassigned' && store.resolveMember(tab)) {
        assignees = [tab];
      } else if (store.currentUser) {
        assignees = [store.currentUser.id];
      } else {
        assignees = [];
      }
      columnId = store.ui.cardModal.defaultColId || store.activeBoard?.columns[0]?.id || '';
      category = '';
      reference = '';
      priority = 'normal';
      dueDate = '';
      updatedAt = todayIso();
      description = '';
      checklist = [];
      newCkText = '';
    }
  });

  function loadFromCard(c) {
    color = c.color || 'yellow';
    pinned = Boolean(c.pinned);
    title = c.title || '';
    assignees = [...store.getCardAssignees(c)];
    columnId = c.columnId || store.activeBoard?.columns[0]?.id || '';
    category = c.category || '';
    reference = c.reference || '';
    priority = c.priority || 'normal';
    dueDate = c.dueDate || '';
    updatedAt = c.updatedAt || todayIso();
    description = c.description || '';
    checklist = deepClone(c.checklist || []);
    newCkText = '';
  }

  function close() {
    store.ui.cardModal.open = false;
  }

  function toggleAssignee(userId) {
    if (assignees.includes(userId)) {
      assignees = assignees.filter((id) => id !== userId);
    } else {
      assignees = [...assignees, userId];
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
    if (!title.trim() || !store.canEditActiveBoard) return;
    const payload = {
      assignees: [...assignees],
      columnId,
      title: title.trim(),
      description: description.trim(),
      color,
      category: category.trim(),
      reference: reference.trim(),
      priority,
      dueDate: dueDate || '',
      pinned,
      checklist: deepClone(checklist),
      updatedAt: todayIso()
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
</script>

{#if store.ui.cardModal.open}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) close(); }}>
    <div class="postit-modal note-{color}" role="dialog" aria-modal="true" aria-label="รายละเอียด Post-it">
      <div class="modal-tape" aria-hidden="true"></div>

      <div class="modal-header">
        <div class="modal-header-left">
          <span class="modal-kicker">
            {view === 'create' ? 'แปะ Post-it ใหม่' : view === 'read' ? 'รายละเอียดงาน' : 'แก้ไข Post-it'}
          </span>
          {#if store.canEditActiveBoard}
            <div class="modal-color-picker">
              {#each NOTE_COLORS as c}
                <button
                  type="button"
                  class="color-dot dot-{c.id}"
                  class:active={color === c.id}
                  title="สี{c.label}"
                  aria-label="เปลี่ยนเป็นสี{c.label}"
                  onclick={() => {
                    color = c.id;
                    if (view === 'read' && card) store.updateCardColor(card.id, c.id);
                  }}
                ></button>
              {/each}
            </div>
          {/if}
        </div>

        <div class="modal-header-actions">
          {#if view !== 'create' && card && store.canEditActiveBoard}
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
          {#if store.canEditActiveBoard}
            <button
              type="button"
              class="icon-btn"
              class:active={pinned}
              title="ปักหมุดไว้บนสุด"
              aria-label="ปักหมุดไว้บนสุด"
              onclick={() => {
                pinned = !pinned;
                if (view === 'read' && card) store.togglePin(card.id);
              }}
            >
              📌
            </button>
          {/if}
          {#if view !== 'create' && card && store.canEditActiveBoard}
            <button
              type="button"
              class="icon-btn"
              title="ทำสำเนาโน้ตนี้"
              aria-label="ทำสำเนาโน้ตนี้"
              onclick={() => { store.duplicateCard(card.id); close(); }}
            >
              📋
            </button>
          {/if}
          <button type="button" class="icon-btn" title="ปิด (Esc)" aria-label="ปิดหน้าต่าง" onclick={close}>✕</button>
        </div>
      </div>

      {#if view === 'read' && card}
        {@const cardAssignees = store.getCardAssignees(card)}
        {@const colObj = store.activeBoard?.columns.find((c) => c.id === card.columnId)}
        {@const dueState = card.columnId !== store.doneColumnId ? isDueSoonOrOverdue(card.dueDate) : null}

        <div class="detail-view">
          <div class="detail-meta-strip">
            {#each cardAssignees as uid (uid)}
              {@const member = store.resolveMember(uid)}
              {#if member}
                <span class="assignee-pill" style="--member-color: {member.avatarColor || '#007aff'}">
                  {member.avatarEmoji || '✨'} {member.displayName}
                </span>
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
            {#if card.dueDate}
              <span class="due-badge {dueState ? `due-${dueState}` : ''}">
                ⏰ ครบกำหนด {formatDateShort(card.dueDate)}
              </span>
            {/if}
            {#if card.updatedAt}<span class="cat-badge">📅 อัปเดต {formatDateShort(card.updatedAt)}</span>{/if}
          </div>

          <h2 class="detail-title">{card.title}</h2>

          {#if card.reference}
            <div><span class="detail-resource-chip">🔗 {card.reference}</span></div>
          {/if}

          <div class="detail-block">
            <div class="detail-block-label">📝 รายละเอียดงาน</div>
            <div class="detail-description">{card.description || 'ยังไม่มีรายละเอียดเพิ่มเติม'}</div>
          </div>

          <div class="checklist-section">
            <div class="checklist-header">
              <span>☑️ รายการย่อย / Checklist</span>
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
                      disabled={!store.canEditActiveBoard}
                      onchange={(e) => store.toggleChecklistItem(card.id, idx, e.currentTarget.checked)}
                    />
                    <span>{item.text}</span>
                  </li>
                {/each}
              {/if}
            </ul>
          </div>

          <div class="modal-footer">
            {#if store.canEditActiveBoard}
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
            {:else}
              <span style="font-size:0.78rem; opacity:0.65;">👁️ โหมดดูอย่างเดียว</span>
            {/if}
            <div class="modal-footer-right">
              {#if store.canEditActiveBoard}
                <button type="button" class="btn btn-ink-outline" onclick={() => { loadFromCard(card); view = 'edit'; }}>
                  ✏️ แก้ไขข้อมูล
                </button>
              {/if}
              <button type="button" class="btn btn-ink-primary" onclick={close}>ปิดหน้าต่าง</button>
            </div>
          </div>
        </div>
      {:else}
        <form class="modal-body" onsubmit={onSubmit}>
          <div class="form-field">
            <label for="cardTitleInp">ชื่องาน / หัวข้อ</label>
            <input
              id="cardTitleInp"
              type="text"
              class="note-title-input"
              bind:value={title}
              placeholder="เช่น ออกแบบหน้า Landing, แก้บั๊กระบบ Login..."
              required
            />
          </div>

          <div class="form-field">
            <span class="field-label">ผู้รับผิดชอบ (เลือกจากสมาชิกในบอร์ดนี้)</span>
            <div class="owner-checkbox-group">
              {#each store.activeBoardMembers as m (m.userId)}
                {@const isChecked = assignees.includes(m.userId)}
                <label
                  class="owner-check-pill"
                  class:checked={isChecked}
                  style="--member-color: {m.avatarColor || '#007aff'}"
                >
                  <input type="checkbox" checked={isChecked} onchange={() => toggleAssignee(m.userId)} />
                  <span>{m.avatarEmoji || '✨'} {m.displayName}</span>
                </label>
              {/each}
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
              <label for="cardCatInp">หมวดหมู่ / แท็ก</label>
              <input
                id="cardCatInp"
                type="text"
                list="catDatalist"
                bind:value={category}
                placeholder="เช่น Frontend, Backend, Design, Bug..."
              />
              <datalist id="catDatalist">
                {#each store.boardCategories as c}
                  <option value={c}></option>
                {/each}
              </datalist>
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
              <label for="cardDueInp">กำหนดส่ง (Due Date)</label>
              <input id="cardDueInp" type="date" bind:value={dueDate} />
            </div>
          </div>

          <div class="form-field">
            <label for="cardRefInp">🔗 ลิงก์อ้างอิง / ไฟล์ / Issue ID (ไม่บังคับ)</label>
            <input
              id="cardRefInp"
              type="text"
              bind:value={reference}
              placeholder="เช่น Figma link, PR #42, โฟลเดอร์งาน..."
            />
          </div>

          <div class="form-field">
            <label for="cardDescInp">📝 รายละเอียดงานทั้งหมด</label>
            <textarea
              id="cardDescInp"
              rows="5"
              bind:value={description}
              placeholder="จดรายละเอียด ขอบเขตงาน หรือหมายเหตุเพิ่มเติม..."
            ></textarea>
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
                  <button
                    type="button"
                    class="checklist-remove-btn"
                    aria-label="ลบรายการย่อย"
                    onclick={() => (checklist = checklist.filter((_, i) => i !== idx))}
                  >
                    ✕
                  </button>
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
              <button
                type="button"
                class="btn btn-ink-ghost"
                onclick={() => { if (card && view === 'edit') view = 'read'; else close(); }}
              >
                ยกเลิก
              </button>
              <button type="submit" class="btn btn-ink-primary">💾 บันทึกโน้ต</button>
            </div>
          </div>
        </form>
      {/if}
    </div>
  </div>
{/if}
