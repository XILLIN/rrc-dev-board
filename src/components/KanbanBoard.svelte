<script>
  import {
    store,
    NOTE_COLORS,
    REVIEW_STAMPS,
    formatDateShort,
    isDueSoonOrOverdue,
    isInstructorRole,
    todayIso
  } from '../lib/store.svelte.js';
  import { parseReferenceLink, isSafeImageSrc } from '../lib/media.js';
  import Icon from './Icon.svelte';

  let viewportEl = $state(null);

  // Desktop & shared drag target state
  let draggedCardId = $state(null);
  let dragOverColId = $state(null);
  let dragBeforeCardId = $state(null);
  let dragScrollDir = $state(null); // 'left' | 'right' | null

  // Mobile touch long-press drag state
  let touchDrag = $state(null);
  let longPressTimer = null;
  let touchOrigin = null;
  let suppressClickUntil = 0;
  let autoScrollRaf = null;
  let lastPointerPos = { x: 0, y: 0 };
  let desktopDragActive = false;

  let composerColId = $state(null);
  let composerText = $state('');
  let composerColor = $state('yellow');

  function getColCards(colId) {
    if (!store.activeBoard) return [];
    return store.activeBoard.cards
      .filter((c) => c.columnId === colId && store.cardMatchesFilters(c))
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }

  function getColMemberTotal(colId) {
    if (!store.activeBoard) return 0;
    return store.activeBoard.cards.filter(
      (c) => c.columnId === colId && store.cardMatchesMemberTab(c, store.workspace.activeMemberTab)
    ).length;
  }

  function getDefaultAssignees() {
    const tab = store.workspace.activeMemberTab;
    if (tab !== 'all' && tab !== 'unassigned' && store.resolveMember(tab)) {
      return [tab];
    }
    return store.currentUser ? [store.currentUser.id] : [];
  }

  function getReviewStampMeta(status) {
    return REVIEW_STAMPS.find((s) => s.id === status) || null;
  }

  function openComposer(colId) {
    if (!store.canEditActiveBoard) return;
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
      assignees: getDefaultAssignees(),
      title,
      description: '',
      feedback: '',
      groupTag: store.filters.group !== 'all' ? store.filters.group : '',
      reviewStatus: '',
      color: composerColor,
      category: '',
      reference: '',
      priority: 'normal',
      dueDate: '',
      pinned: false,
      votes: [],
      checklist: [],
      updatedAt: todayIso()
    });
    composerColId = null;
    composerText = '';
  }

  async function onDeleteColumn(col) {
    if (!store.canManageColumns) return;
    if (store.activeBoard.columns.length <= 1) {
      store.addToast('ต้องมีอย่างน้อย 1 คอลัมน์บนบอร์ด');
      return;
    }
    const ok = await store.requestConfirm({
      title: `ลบคอลัมน์ "${col.title}"?`,
      message: 'โน้ตทั้งหมดในคอลัมน์นี้จะถูกย้ายไปยังคอลัมน์แรกโดยอัตโนมัติ',
      confirmLabel: 'ลบคอลัมน์',
      danger: true
    });
    if (ok) store.deleteColumn(col.id);
  }

  async function onDeleteCard(e, card) {
    e.stopPropagation();
    if (!store.canModifyCard(card)) return;
    const ok = await store.requestConfirm({
      title: `ลบโน้ต "${card.title}"?`,
      message: 'โน้ตใบนี้จะถูกลบออกจากบอร์ดอย่างถาวร',
      confirmLabel: 'ลบโน้ต',
      danger: true
    });
    if (ok) store.deleteCard(card.id);
  }

  // =========================================================================
  // Unified Smooth Directional Auto-Scroll (Desktop Mouse + Mobile Touch)
  // =========================================================================
  function runDragAutoScroll() {
    if ((!desktopDragActive && !touchDrag) || !viewportEl) {
      autoScrollRaf = null;
      dragScrollDir = null;
      return;
    }

    const rect = viewportEl.getBoundingClientRect();
    const isTouch = Boolean(touchDrag);
    const edge = isTouch
      ? Math.min(96, Math.max(64, rect.width * 0.22))
      : Math.min(160, Math.max(96, rect.width * 0.14));
    const maxSpeed = isTouch ? 20 : 28;
    const { x, y } = lastPointerPos;

    let dir = null;
    if (x < rect.left + edge && viewportEl.scrollLeft > 0) {
      const ratio = Math.min(1, Math.max(0, (rect.left + edge - x) / edge));
      const step = Math.ceil(4 + ratio * ratio * maxSpeed);
      viewportEl.scrollLeft -= step;
      dir = 'left';
    } else if (
      x > rect.right - edge &&
      viewportEl.scrollLeft + viewportEl.clientWidth < viewportEl.scrollWidth - 1
    ) {
      const ratio = Math.min(1, Math.max(0, (x - (rect.right - edge)) / edge));
      const step = Math.ceil(4 + ratio * ratio * maxSpeed);
      viewportEl.scrollLeft += step;
      dir = 'right';
    }

    dragScrollDir = dir;

    // Also auto-scroll the hovered column vertically when dragging near top/bottom
    const els = document.elementsFromPoint(
      Math.min(Math.max(x, rect.left + 4), rect.right - 4),
      Math.min(Math.max(y, rect.top + 4), rect.bottom - 4)
    );
    const cardsEl = els.find((el) => el.classList?.contains('column-cards'));
    if (cardsEl) {
      const cRect = cardsEl.getBoundingClientRect();
      const vEdge = 64;
      if (y < cRect.top + vEdge) {
        const vRatio = Math.min(1, Math.max(0, (cRect.top + vEdge - y) / vEdge));
        cardsEl.scrollTop -= Math.ceil(3 + vRatio * 12);
      } else if (y > cRect.bottom - vEdge) {
        const vRatio = Math.min(1, Math.max(0, (y - (cRect.bottom - vEdge)) / vEdge));
        cardsEl.scrollTop += Math.ceil(3 + vRatio * 12);
      }
    }

    // Keep touch drop-target synced as the board scrolls underneath the finger
    if (touchDrag && dir) {
      updateTouchDropTarget(x, y);
    }

    autoScrollRaf = requestAnimationFrame(runDragAutoScroll);
  }

  function startDragAutoScroll() {
    if (!autoScrollRaf) {
      autoScrollRaf = requestAnimationFrame(runDragAutoScroll);
    }
  }

  function stopDragAutoScroll() {
    if (autoScrollRaf) {
      cancelAnimationFrame(autoScrollRaf);
      autoScrollRaf = null;
    }
    dragScrollDir = null;
  }

  function onWindowDragOver(e) {
    if (!desktopDragActive) return;
    if (e.clientX === 0 && e.clientY === 0) return;
    lastPointerPos = { x: e.clientX, y: e.clientY };
  }

  function stopDesktopDrag() {
    desktopDragActive = false;
    window.removeEventListener('dragover', onWindowDragOver);
    stopDragAutoScroll();
    draggedCardId = null;
    dragOverColId = null;
    dragBeforeCardId = null;
  }

  $effect(() => {
    return () => {
      stopDesktopDrag();
      cleanupTouchDrag(false);
    };
  });

  // Desktop HTML5 Drag & Drop
  function onDragOverViewport(e) {
    if (!desktopDragActive) return;
    e.preventDefault();
    if (e.clientX !== 0 || e.clientY !== 0) {
      lastPointerPos = { x: e.clientX, y: e.clientY };
    }
  }

  function onDragOverZone(e, colId) {
    if (!store.canEditActiveBoard) return;
    e.preventDefault();
    if (!draggedCardId) return;
    if (e.clientX !== 0 || e.clientY !== 0) {
      lastPointerPos = { x: e.clientX, y: e.clientY };
    }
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
    if (!store.canEditActiveBoard) return;
    e.preventDefault();
    const cid = draggedCardId || e.dataTransfer.getData('text/plain');
    if (cid) store.moveCard(cid, colId, dragBeforeCardId);
    stopDesktopDrag();
  }

  // Mobile Touch Drag & Drop (Long-press 260ms + Edge Auto-Scroll)
  function preventTouchScroll(e) {
    if (touchDrag) e.preventDefault();
  }

  function updateTouchDropTarget(clientX, clientY) {
    const els = document.elementsFromPoint(clientX, clientY);
    const colEl = els.find((el) => el.classList?.contains('board-column'));
    if (!colEl) {
      dragOverColId = null;
      dragBeforeCardId = null;
      return;
    }

    const colId = colEl.dataset.colId;
    dragOverColId = colId;

    const zone = colEl.querySelector('.column-cards');
    if (!zone) {
      dragBeforeCardId = null;
      return;
    }

    const cardEls = [...zone.querySelectorAll('.postit-card:not(.dragging)')];
    const after = cardEls.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = clientY - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) return { offset, id: child.dataset.cardId };
        return closest;
      },
      { offset: Number.NEGATIVE_INFINITY, id: null }
    );
    dragBeforeCardId = after.id;
  }

  function cleanupTouchDrag(commit = false) {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
    stopDragAutoScroll();
    window.removeEventListener('pointermove', onWindowTouchMove);
    window.removeEventListener('pointerup', onWindowTouchEnd);
    window.removeEventListener('pointercancel', onWindowTouchCancel);
    window.removeEventListener('touchmove', preventTouchScroll, { passive: false });

    if (commit && touchDrag && dragOverColId) {
      store.moveCard(touchDrag.cardId, dragOverColId, dragBeforeCardId);
    }
    if (touchDrag) {
      suppressClickUntil = Date.now() + 220;
    }

    touchOrigin = null;
    touchDrag = null;
    draggedCardId = null;
    dragOverColId = null;
    dragBeforeCardId = null;
  }

  function onWindowTouchMove(e) {
    lastPointerPos = { x: e.clientX, y: e.clientY };

    if (!touchDrag) {
      if (!touchOrigin) return;
      const dx = e.clientX - touchOrigin.x;
      const dy = e.clientY - touchOrigin.y;
      if (Math.hypot(dx, dy) > 10) {
        cleanupTouchDrag(false);
      }
      return;
    }

    touchDrag = {
      ...touchDrag,
      x: e.clientX - touchDrag.offsetX,
      y: e.clientY - touchDrag.offsetY
    };
    updateTouchDropTarget(e.clientX, e.clientY);
  }

  function onWindowTouchEnd() {
    cleanupTouchDrag(true);
  }

  function onWindowTouchCancel() {
    cleanupTouchDrag(false);
  }

  function onCardPointerDown(e, card) {
    if (!store.canModifyCard(card)) return;
    if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
    if (e.target.closest('button, input, textarea, select, a')) return;

    const rect = e.currentTarget.getBoundingClientRect();
    touchOrigin = { x: e.clientX, y: e.clientY };
    lastPointerPos = { x: e.clientX, y: e.clientY };

    window.addEventListener('pointermove', onWindowTouchMove);
    window.addEventListener('pointerup', onWindowTouchEnd);
    window.addEventListener('pointercancel', onWindowTouchCancel);

    longPressTimer = setTimeout(() => {
      longPressTimer = null;
      if (navigator.vibrate) {
        try { navigator.vibrate(18); } catch {}
      }
      draggedCardId = card.id;
      touchDrag = {
        cardId: card.id,
        title: card.title,
        color: card.color || 'yellow',
        x: rect.left,
        y: rect.top,
        width: rect.width,
        offsetX: lastPointerPos.x - rect.left,
        offsetY: lastPointerPos.y - rect.top
      };
      window.addEventListener('touchmove', preventTouchScroll, { passive: false });
      updateTouchDropTarget(lastPointerPos.x, lastPointerPos.y);
      startDragAutoScroll();
    }, 260);
  }

  function stepMoveCard(e, card, colIndex, dir) {
    e.stopPropagation();
    const cols = store.activeBoard?.columns || [];
    const target = cols[colIndex + dir];
    if (target) store.moveCard(card.id, target.id, null);
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<main class="board-viewport" bind:this={viewportEl} ondragover={onDragOverViewport}>
  {#if dragScrollDir}
    <div class="drag-edge-indicator edge-{dragScrollDir}" aria-hidden="true">
      <Icon name={dragScrollDir === 'left' ? 'chevronLeft' : 'chevronRight'} size={22} />
    </div>
  {/if}
  {#if store.activeBoard}
    <div class="board-columns" aria-label="คอลัมน์บอร์ดงาน">
      {#each store.activeBoard.columns as col, colIndex (col.id)}
        {@const colCards = getColCards(col.id)}
        {@const colTotal = getColMemberTotal(col.id)}
        <section class="board-column" data-col-id={col.id} class:drag-over={dragOverColId === col.id}>
          <div class="column-header">
            <div class="column-title-wrap">
              <span class="column-status-dot" style="background: {col.accent || 'var(--accent-primary)'}" aria-hidden="true"></span>
              {#if store.canManageColumns}
                <h2 class="column-title">
                  <button
                    type="button"
                    class="column-title-btn"
                    title="คลิกเพื่อแก้ไขชื่อคอลัมน์"
                    onclick={() => (store.ui.columnModal = { open: true, colId: col.id })}
                  >
                    {col.title}
                  </button>
                </h2>
              {:else}
                <h2 class="column-title" style="cursor: default">{col.title}</h2>
              {/if}
              <span class="column-count">
                {store.hasActiveFilters ? `${colCards.length}/${colTotal}` : colTotal}
              </span>
            </div>

            {#if store.canManageColumns}
              <div class="column-actions">
                {#if colIndex > 0}
                  <button type="button" class="col-icon-btn" title="ย้ายซ้าย" aria-label="ย้ายคอลัมน์ซ้าย" onclick={() => store.moveColumn(col.id, -1)}>
                    <Icon name="chevronLeft" size={15} />
                  </button>
                {/if}
                {#if colIndex < store.activeBoard.columns.length - 1}
                  <button type="button" class="col-icon-btn" title="ย้ายขวา" aria-label="ย้ายคอลัมน์ขวา" onclick={() => store.moveColumn(col.id, 1)}>
                    <Icon name="chevronRight" size={15} />
                  </button>
                {/if}
                <button type="button" class="col-icon-btn" title="แก้ไขคอลัมน์" aria-label="แก้ไขคอลัมน์" onclick={() => (store.ui.columnModal = { open: true, colId: col.id })}>
                  <Icon name="edit" size={14} />
                </button>
                <button
                  type="button"
                  class="col-icon-btn"
                  title="ลบคอลัมน์"
                  aria-label="ลบคอลัมน์"
                  onclick={() => onDeleteColumn(col)}
                >
                  <Icon name="trash" size={14} />
                </button>
              </div>
            {/if}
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
                  ? 'ไม่พบโน้ตที่ตรงกับตัวกรอง'
                  : store.canEditActiveBoard
                    ? 'ยังไม่มีโน้ตในคอลัมน์นี้ ลากมาวางหรือกดเพิ่มด้านล่าง'
                    : 'ยังไม่มีโน้ตในคอลัมน์นี้'}
              </div>
            {:else}
              {#each colCards as card (card.id)}
                {@const assigneeIds = store.getCardAssignees(card)}
                {@const checklist = Array.isArray(card.checklist) ? card.checklist : []}
                {@const doneCount = checklist.filter((i) => i.done).length}
                {@const checkPct = checklist.length ? Math.round((doneCount / checklist.length) * 100) : 0}
                {@const rot = typeof card.rotation === 'number' ? Math.max(-0.7, Math.min(0.7, card.rotation * 0.6)) : 0}
                {@const dueState = card.columnId !== store.doneColumnId ? isDueSoonOrOverdue(card.dueDate) : null}
                {@const votes = Array.isArray(card.votes) ? card.votes : []}
                {@const hasVoted = store.currentUser ? votes.includes(store.currentUser.id) : false}
                {@const canModify = store.canModifyCard(card)}
                {@const stamp = getReviewStampMeta(card.reviewStatus)}

                {#if dragOverColId === col.id && dragBeforeCardId === card.id}
                  <div class="drop-indicator"></div>
                {/if}

                <!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
                <article
                  class="postit-card note-{card.color || 'yellow'}"
                  class:pinned={card.pinned}
                  class:featured-card={card.reviewStatus === 'featured'}
                  class:dragging={draggedCardId === card.id}
                  class:readonly={!canModify}
                  role="button"
                  tabindex="0"
                  draggable={canModify}
                  data-card-id={card.id}
                  style="--rot: {rot.toFixed(2)}deg;"
                  onpointerdown={(e) => onCardPointerDown(e, card)}
                  ondragstart={(e) => {
                    if (!canModify) return;
                    draggedCardId = card.id;
                    desktopDragActive = true;
                    lastPointerPos = { x: e.clientX, y: e.clientY };
                    window.addEventListener('dragover', onWindowDragOver);
                    startDragAutoScroll();
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', card.id);
                  }}
                  ondragend={stopDesktopDrag}
                  onkeydown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      store.ui.cardModal = { open: true, cardId: card.id, mode: 'read', defaultColId: col.id };
                    }
                  }}
                  onclick={() => {
                    if (Date.now() < suppressClickUntil) return;
                    store.ui.cardModal = { open: true, cardId: card.id, mode: 'read', defaultColId: col.id };
                  }}
                >
                  <div class="card-top-row">
                    <div class="card-badges">
                      {#if stamp}
                        <span class="review-stamp stamp-{stamp.tone}">
                          <Icon name={stamp.icon} size={11} />
                          <span>{stamp.shortLabel}</span>
                        </span>
                      {/if}
                      {#if card.pinned}
                        <span class="pin-indicator">
                          <Icon name="pin" size={10} strokeWidth={2.2} />
                          <span>ปักหมุด</span>
                        </span>
                      {/if}
                      {#each assigneeIds as uid (uid)}
                        {@const member = store.resolveMember(uid)}
                        {#if member}
                          {@const memberIsInst = member.role === 'owner' || isInstructorRole(member.roleTag)}
                          <span
                            class="assignee-pill"
                            class:is-instructor={memberIsInst}
                            style="--member-color: {member.avatarColor || '#0066cc'}"
                          >
                            {#if memberIsInst}
                              <Icon name="graduationCap" size={11} />
                            {:else}
                              <span class="assignee-dot" aria-hidden="true"></span>
                            {/if}
                            <span>{store.formatMemberDisplayName(member)}</span>
                          </span>
                        {/if}
                      {/each}
                      {#if card.groupTag}
                        <span class="group-badge">{card.groupTag}</span>
                      {/if}
                      {#if card.category}
                        <span class="cat-badge">{card.category}</span>
                      {/if}
                      {#if card.priority === 'high'}
                        <span class="priority-badge priority-high">
                          <Icon name="flame" size={11} />
                          <span>ด่วน</span>
                        </span>
                      {:else if card.priority === 'low'}
                        <span class="priority-badge priority-low">ไม่รีบ</span>
                      {/if}
                      {#if card.dueDate}
                        <span class="due-badge {dueState ? `due-${dueState}` : ''}">
                          <Icon name="calendar" size={11} />
                          <span>{formatDateShort(card.dueDate)}</span>
                        </span>
                      {/if}
                    </div>

                    <div class="card-hover-tools">
                      <button
                        type="button"
                        class="mini-btn"
                        title="ขยายขึ้นกลางจอ (Spotlight)"
                        aria-label="ขยายโน้ตขึ้นกลางจอ"
                        onclick={(e) => { e.stopPropagation(); store.openSpotlight(card.id, col.id); }}
                      >
                        <Icon name="spotlight" size={12} />
                      </button>
                      {#if canModify}
                        <button
                          type="button"
                          class="mini-btn"
                          class:active={card.pinned}
                          title={card.pinned ? 'ถอนหมุด' : 'ปักหมุดไว้บนสุด'}
                          aria-label={card.pinned ? 'ถอนหมุด' : 'ปักหมุดไว้บนสุด'}
                          onclick={(e) => { e.stopPropagation(); store.togglePin(card.id); }}
                        >
                          <Icon name="pin" size={12} />
                        </button>
                        <button
                          type="button"
                          class="mini-btn"
                          title="แก้ไขโน้ต"
                          aria-label="แก้ไขโน้ต"
                          onclick={(e) => { e.stopPropagation(); store.ui.cardModal = { open: true, cardId: card.id, mode: 'edit', defaultColId: col.id }; }}
                        >
                          <Icon name="edit" size={12} />
                        </button>
                        <button
                          type="button"
                          class="mini-btn"
                          title="ลบโน้ต"
                          aria-label="ลบโน้ต"
                          onclick={(e) => onDeleteCard(e, card)}
                        >
                          <Icon name="trash" size={12} />
                        </button>
                      {/if}
                    </div>
                  </div>

                  <h3 class="card-title">{card.title}</h3>

                  {#if isSafeImageSrc(card.image)}
                    <div class="card-thumb-wrap">
                      <img src={card.image} alt={card.title} class="card-thumb" loading="lazy" />
                    </div>
                  {/if}

                  {#if card.description}
                    <p class="card-desc">{card.description}</p>
                  {/if}

                  {#if card.reference}
                    {@const refInfo = parseReferenceLink(card.reference)}
                    {#if refInfo}
                      {#if refInfo.isLink}
                        <a
                          class="card-resource is-link"
                          href={refInfo.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={refInfo.fullText}
                          onclick={(e) => e.stopPropagation()}
                        >
                          <Icon name="link" size={11} />
                          <span>{refInfo.label}</span>
                          <Icon name="externalLink" size={10} />
                        </a>
                      {:else}
                        <div class="card-resource" title={refInfo.fullText}>
                          <Icon name="paperclip" size={11} />
                          <span>{refInfo.label}</span>
                        </div>
                      {/if}
                    {/if}
                  {/if}

                  {#if card.feedback}
                    <div class="card-feedback-strip">
                      <Icon name="graduationCap" size={13} />
                      <span><strong>ข้อเสนอแนะ:</strong> {card.feedback}</span>
                    </div>
                  {/if}

                  {#if checklist.length > 0}
                    <div class="card-checklist">
                      <div class="card-checklist-row" class:all-done={doneCount === checklist.length}>
                        <span>
                          <Icon name="checkSquare" size={12} />
                          <span>รายการย่อย</span>
                        </span>
                        <span>{doneCount}/{checklist.length}</span>
                      </div>
                      <div class="mini-progress-track">
                        <div class="mini-progress-fill" style="width: {checkPct}%"></div>
                      </div>
                    </div>
                  {/if}

                  <div class="card-footer">
                    <div class="card-footer-left">
                      <button
                        type="button"
                        class="vote-pill-btn"
                        class:voted={hasVoted}
                        disabled={!store.canEditActiveBoard}
                        title={store.canEditActiveBoard ? 'เห็นด้วย / ถูกใจไอเดียนี้' : 'โหมดดูอย่างเดียว'}
                        aria-label="เห็นด้วย {votes.length} คน"
                        onclick={(e) => { e.stopPropagation(); store.toggleCardVote(card.id); }}
                      >
                        <Icon name="thumbsUp" size={11} />
                        <span>{votes.length > 0 ? votes.length : 'เห็นด้วย'}</span>
                      </button>
                    </div>

                    <div class="card-footer-right">
                      {#if canModify && store.activeBoard.columns.length > 1}
                        <span class="touch-move-btns">
                          {#if colIndex > 0}
                            <button
                              type="button"
                              class="touch-step-btn"
                              title="ย้ายไปคอลัมน์ก่อนหน้า"
                              aria-label="ย้ายไปคอลัมน์ก่อนหน้า"
                              onclick={(e) => stepMoveCard(e, card, colIndex, -1)}
                            >
                              <Icon name="chevronLeft" size={13} />
                            </button>
                          {/if}
                          {#if colIndex < store.activeBoard.columns.length - 1}
                            <button
                              type="button"
                              class="touch-step-btn"
                              title="ย้ายไปคอลัมน์ถัดไป"
                              aria-label="ย้ายไปคอลัมน์ถัดไป"
                              onclick={(e) => stepMoveCard(e, card, colIndex, 1)}
                            >
                              <Icon name="chevronRight" size={13} />
                            </button>
                          {/if}
                        </span>
                      {/if}
                      {#if canModify && card.columnId !== store.doneColumnId && store.doneColumnId}
                        <button
                          type="button"
                          class="quick-done-btn"
                          onclick={(e) => { e.stopPropagation(); store.moveCard(card.id, store.doneColumnId, null); }}
                        >
                          <Icon name="check" size={11} strokeWidth={2.4} />
                          <span>เสร็จ</span>
                        </button>
                      {/if}
                      <span class="tabular-nums">{formatDateShort(card.updatedAt)}</span>
                    </div>
                  </div>
                </article>
              {/each}

              {#if dragOverColId === col.id && !dragBeforeCardId}
                <div class="drop-indicator"></div>
              {/if}
            {/if}
          </div>

          {#if store.canEditActiveBoard}
            <div class="column-footer">
              {#if composerColId === col.id}
                <div class="quick-composer note-{composerColor}">
                  <!-- svelte-ignore a11y_autofocus -->
                  <textarea
                    rows="2"
                    autofocus
                    bind:value={composerText}
                    placeholder="พิมพ์ไอเดีย คำถาม หรือชื่องาน แล้วกด Enter..."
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
                          title="สี{c.label}"
                          aria-label="เลือกสี{c.label}"
                          onclick={() => (composerColor = c.id)}
                        ></button>
                      {/each}
                    </div>
                    <div class="quick-actions">
                      <button type="button" class="btn btn-ink-ghost" onclick={() => (composerColId = null)}>ยกเลิก</button>
                      <button type="button" class="btn btn-ink-primary" onclick={() => submitComposer(col.id)}>แปะโน้ต</button>
                    </div>
                  </div>
                </div>
              {:else}
                <button type="button" class="quick-add-trigger" onclick={() => openComposer(col.id)}>
                  <Icon name="plus" size={15} />
                  <span>แปะโน้ตในคอลัมน์นี้</span>
                </button>
              {/if}
            </div>
          {/if}
        </section>
      {/each}

      {#if store.canManageColumns}
        <button
          type="button"
          class="add-column-card liquid-glass"
          onclick={() => (store.ui.columnModal = { open: true, colId: null })}
        >
          <Icon name="plus" size={16} />
          <span>เพิ่มคอลัมน์ใหม่</span>
        </button>
      {/if}
    </div>
  {/if}
</main>

{#if touchDrag}
  <div
    class="touch-drag-ghost note-{touchDrag.color}"
    style="left: {touchDrag.x}px; top: {touchDrag.y}px; width: {touchDrag.width}px;"
    aria-hidden="true"
  >
    <div class="touch-drag-ghost-label">กำลังย้ายโน้ต</div>
    <div class="touch-drag-ghost-title">{touchDrag.title}</div>
  </div>
{/if}
