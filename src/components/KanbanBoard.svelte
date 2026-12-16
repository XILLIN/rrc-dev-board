<script>
  import {
    store,
    NOTE_COLORS,
    OWNER_META,
    getCardOwners,
    formatDateShort,
    todayIso
  } from '../lib/store.svelte.js';

  let draggedCardId = $state(null);
  let dragOverColId = $state(null);
  let dragBeforeCardId = $state(null);

  let composerColId = $state(null);
  let composerText = $state('');
  let composerColor = $state('yellow');

  function getColCards(colId) {
    if (!store.activeBoard) return [];
    return store.activeBoard.cards
      .filter((c) => c.columnId === colId && store.cardMatchesFilters(c))
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }

  function getColRoleTotal(colId) {
    if (!store.activeBoard) return 0;
    return store.activeBoard.cards.filter(
      (c) => c.columnId === colId && store.cardBelongsToRoleTab(c, store.workspace.activeRoleTab)
    ).length;
  }

  function getDefaultOwners() {
    if (OWNER_META[store.workspace.activeRoleTab]) return [store.workspace.activeRoleTab];
    const n = (store.currentUser?.displayName || '').toLowerCase();
    if (n.includes('por')) return ['por'];
    if (n.includes('syn')) return ['syn'];
    if (n.includes('moomin')) return ['moomin'];
    return ['por', 'syn'];
  }

  function openComposer(colId) {
    composerColId = colId;
    composerText = '';
    composerColor = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)].id;
  }

  function submitComposer(colId) {
    const title = composerText.trim();
    if (!title) {
      composerColId = null;
      return;
    }
    store.addCard({
      columnId: colId,
      owners: getDefaultOwners(),
      title,
      description: '',
      porRole: '',
      synRole: '',
      moominRole: '',
      commands: '',
      database: '',
      perfSecurity: '',
      exports: '',
      color: composerColor,
      category: '',
      resource: '',
      priority: 'normal',
      pinned: false,
      checklist: [],
      updatedAt: todayIso()
    });
    composerColId = null;
    composerText = '';
  }

  function onDragOverZone(e, colId) {
    e.preventDefault();
    if (!draggedCardId) return;
    dragOverColId = colId;
    const zone = e.currentTarget;
    const cardEls = [...zone.querySelectorAll('.postit-card:not(.dragging)')];
    const after = cardEls.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = e.clientY - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) return { offset, id: child.dataset.cardId };
        return closest;
      },
      { offset: Number.NEGATIVE_INFINITY, id: null }
    );
    dragBeforeCardId = after.id;
  }

  function onDropZone(e, colId) {
    e.preventDefault();
    const cid = draggedCardId || e.dataTransfer.getData('text/plain');
    if (cid) store.moveCard(cid, colId, dragBeforeCardId);
    draggedCardId = null;
    dragOverColId = null;
    dragBeforeCardId = null;
  }
</script>

<main class="board-viewport">
  {#if store.activeBoard}
    <div class="board-columns" aria-label="คอลัมน์บอร์ดงาน">
      {#each store.activeBoard.columns as col, colIndex (col.id)}
        {@const colCards = getColCards(col.id)}
        {@const colTotal = getColRoleTotal(col.id)}
        <section class="board-column" class:drag-over={dragOverColId === col.id}>
          <div class="column-accent-bar" style="background: {col.accent || '#007aff'}"></div>
          <div class="column-header">
            <div class="column-title-wrap">
              <span class="column-emoji">{col.emoji || '📌'}</span>
              <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
              <h2
                class="column-title"
                title="คลิกเพื่อแก้ชื่อคอลัมน์"
                onclick={() => (store.ui.columnModal = { open: true, colId: col.id })}
              >
                {col.title}
              </h2>
              <span class="column-count">
                {store.hasActiveFilters ? `${colCards.length}/${colTotal}` : colTotal}
              </span>
            </div>

            <div class="column-actions">
              {#if colIndex > 0}
                <button type="button" class="col-icon-btn" title="ย้ายซ้าย" onclick={() => store.moveColumn(col.id, -1)}>◀</button>
              {/if}
              {#if colIndex < store.activeBoard.columns.length - 1}
                <button type="button" class="col-icon-btn" title="ย้ายขวา" onclick={() => store.moveColumn(col.id, 1)}>▶</button>
              {/if}
              <button type="button" class="col-icon-btn" title="แก้ไขคอลัมน์" onclick={() => (store.ui.columnModal = { open: true, colId: col.id })}>✎</button>
              <button
                type="button"
                class="col-icon-btn"
                title="ลบคอลัมน์"
                onclick={() => {
                  if (store.activeBoard.columns.length <= 1) {
                    alert('ต้องมีอย่างน้อย 1 คอลัมน์บนบอร์ด');
                    return;
                  }
                  if (confirm(`ลบคอลัมน์ "${col.title}" ใช่ไหม? (การ์ดข้างในจะถูกย้ายไปคอลัมน์แรก)`)) {
                    store.deleteColumn(col.id);
                  }
                }}
              >
                ✕
              </button>
            </div>
          </div>

          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class="column-cards"
            ondragover={(e) => onDragOverZone(e, col.id)}
            ondragleave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { dragOverColId = null; dragBeforeCardId = null; } }}
            ondrop={(e) => onDropZone(e, col.id)}
          >
            {#if colCards.length === 0}
              <div class="column-empty">
                {store.hasActiveFilters
                  ? 'ไม่พบ Post-it ที่ตรงกับตัวกรอง'
                  : 'ยังไม่มีงานในคอลัมน์นี้ — ลากมาวางหรือกดเพิ่มด้านล่าง'}
              </div>
            {:else}
              {#each colCards as card (card.id)}
                {@const owners = getCardOwners(card)}
                {@const checklist = Array.isArray(card.checklist) ? card.checklist : []}
                {@const doneCount = checklist.filter((i) => i.done).length}
                {@const checkPct = checklist.length ? Math.round((doneCount / checklist.length) * 100) : 0}
                {@const rot = typeof card.rotation === 'number' ? card.rotation : 0}

                {#if dragOverColId === col.id && dragBeforeCardId === card.id}
                  <div class="drop-indicator"></div>
                {/if}

                <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
                <article
                  class="postit-card note-{card.color || 'yellow'}"
                  class:pinned={card.pinned}
                  class:dragging={draggedCardId === card.id}
                  draggable="true"
                  data-card-id={card.id}
                  style="--rot: {rot}deg; --tape-rot: {(rot * -1.1).toFixed(1)}deg;"
                  ondragstart={(e) => {
                    draggedCardId = card.id;
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', card.id);
                  }}
                  ondragend={() => { draggedCardId = null; dragOverColId = null; dragBeforeCardId = null; }}
                  onclick={() => (store.ui.cardModal = { open: true, cardId: card.id, mode: 'read', defaultColId: col.id })}
                >
                  <div class="card-top-row">
                    <div class="card-badges">
                      {#each owners as ok}
                        {#if OWNER_META[ok]}
                          <span class="owner-badge {OWNER_META[ok].cls}">
                            {OWNER_META[ok].icon} {owners.length > 1 ? OWNER_META[ok].short : OWNER_META[ok].label}
                          </span>
                        {/if}
                      {/each}
                      {#if card.category}
                        <span class="cat-badge">{card.category}</span>
                      {/if}
                      {#if card.priority === 'high'}
                        <span class="priority-badge priority-high">🔥 ด่วน</span>
                      {:else if card.priority === 'low'}
                        <span class="priority-badge priority-low">🌿 ชิล</span>
                      {/if}
                    </div>

                    <div class="card-hover-tools">
                      <button
                        type="button"
                        class="mini-btn"
                        title={card.pinned ? 'ถอนหมุด' : 'ปักหมุด'}
                        onclick={(e) => { e.stopPropagation(); store.togglePin(card.id); }}
                      >
                        {card.pinned ? '📍' : '📌'}
                      </button>
                      <button
                        type="button"
                        class="mini-btn"
                        title="แก้ไขโน้ต"
                        onclick={(e) => { e.stopPropagation(); store.ui.cardModal = { open: true, cardId: card.id, mode: 'edit', defaultColId: col.id }; }}
                      >
                        ✏️
                      </button>
                      <button
                        type="button"
                        class="mini-btn"
                        title="ลบโน้ต"
                        onclick={(e) => {
                          e.stopPropagation();
                          if (confirm(`ลบ Post-it "${card.title}" ใช่ไหม?`)) store.deleteCard(card.id);
                        }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <h3 class="card-title">{card.title}</h3>

                  {#if store.activeBoard.useRoleTabs}
                    {#if store.workspace.activeRoleTab === 'por' && card.porRole && !/^ไม่มี/.test(card.porRole.trim())}
                      <div class="card-role-focus focus-por"><strong>🎨 ฝั่ง Por:</strong> {card.porRole}</div>
                    {:else if store.workspace.activeRoleTab === 'syn' && card.synRole && !/^ไม่มี/.test(card.synRole.trim())}
                      <div class="card-role-focus focus-syn"><strong>⚙️ ฝั่ง Syn:</strong> {card.synRole}</div>
                    {:else if store.workspace.activeRoleTab === 'moomin' && card.moominRole && !/^ไม่มี/.test(card.moominRole.trim())}
                      <div class="card-role-focus focus-moomin"><strong>🧊 ฝั่ง Moomin:</strong> {card.moominRole}</div>
                    {/if}
                  {/if}

                  {#if card.description}
                    <p class="card-desc">{card.description}</p>
                  {/if}

                  {#if card.resource}
                    <div class="card-resource" title={card.resource}>📁 {card.resource}</div>
                  {/if}

                  {#if checklist.length > 0}
                    <div class="card-checklist">
                      <div class="card-checklist-row" class:all-done={doneCount === checklist.length}>
                        <span>☑ รายการย่อย</span>
                        <span>{doneCount}/{checklist.length}</span>
                      </div>
                      <div class="mini-progress-track">
                        <div class="mini-progress-fill" style="width: {checkPct}%"></div>
                      </div>
                    </div>
                  {/if}

                  <div class="card-footer">
                    <span>📖 คลิกดูรายละเอียด</span>
                    <div class="card-footer-right">
                      {#if card.columnId !== store.doneColumnId && store.doneColumnId}
                        <button
                          type="button"
                          class="quick-done-btn"
                          onclick={(e) => { e.stopPropagation(); store.moveCard(card.id, store.doneColumnId, null); }}
                        >
                          ✓ เสร็จ
                        </button>
                      {/if}
                      <span>{formatDateShort(card.updatedAt)}</span>
                    </div>
                  </div>
                </article>
              {/each}

              {#if dragOverColId === col.id && !dragBeforeCardId}
                <div class="drop-indicator"></div>
              {/if}
            {/if}
          </div>

          <div class="column-footer">
            {#if composerColId === col.id}
              <div class="quick-composer note-{composerColor}">
                <!-- svelte-ignore a11y_autofocus -->
                <textarea
                  rows="2"
                  autofocus
                  bind:value={composerText}
                  placeholder="พิมพ์ชื่องาน แล้วกด Enter..."
                  onkeydown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitComposer(col.id); }
                    else if (e.key === 'Escape') composerColId = null;
                  }}
                ></textarea>
                <div class="quick-composer-bar">
                  <div class="quick-colors">
                    {#each NOTE_COLORS as c}
                      <button
                        type="button"
                        class="color-dot dot-{c.id}"
                        class:active={composerColor === c.id}
                        onclick={() => (composerColor = c.id)}
                      ></button>
                    {/each}
                  </div>
                  <div class="quick-actions">
                    <button type="button" class="btn btn-ink-ghost" onclick={() => (composerColId = null)}>ยกเลิก</button>
                    <button type="button" class="btn btn-ink-primary" onclick={() => submitComposer(col.id)}>แปะ!</button>
                  </div>
                </div>
              </div>
            {:else}
              <button type="button" class="quick-add-trigger" onclick={() => openComposer(col.id)}>
                <span>＋</span> แปะ Post-it ในคอลัมน์นี้
              </button>
            {/if}
          </div>
        </section>
      {/each}

      <button
        type="button"
        class="add-column-card liquid-glass"
        onclick={() => (store.ui.columnModal = { open: true, colId: null })}
      >
        <span>＋</span> เพิ่มคอลัมน์ใหม่
      </button>
    </div>
  {/if}
</main>
