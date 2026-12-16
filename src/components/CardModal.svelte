<script>
  import {
    store,
    NOTE_COLORS,
    REVIEW_STAMPS,
    deepClone,
    uid,
    todayIso,
    formatDateShort,
    isDueSoonOrOverdue,
    isInstructorRole
  } from '../lib/store.svelte.js';
  import { parseReferenceLink, compressImageFile, isSafeImageSrc } from '../lib/media.js';
  import Icon from './Icon.svelte';

  let view = $state('read'); // 'read' | 'edit' | 'create'
  let color = $state('yellow');
  let pinned = $state(false);
  let title = $state('');
  let assignees = $state([]);
  let columnId = $state('');
  let category = $state('');
  let groupTag = $state('');
  let reviewStatus = $state('');
  let reference = $state('');
  let image = $state('');
  let imageBusy = $state(false);
  let imageError = $state('');
  let imageInfoText = $state('');
  let showImageUrlBox = $state(false);
  let imageUrlDraft = $state('');
  let imageFileInput = $state(null);
  let priority = $state('normal');
  let dueDate = $state('');
  let updatedAt = $state(todayIso());
  let description = $state('');
  let feedback = $state('');
  let checklist = $state([]);
  let newCkText = $state('');

  const parsedRefPreview = $derived(parseReferenceLink(reference));

  const defaultGroupSuggestions = ['กลุ่ม 1', 'กลุ่ม 2', 'กลุ่ม 3', 'กลุ่ม 4', 'กลุ่ม 5', 'กลุ่ม 6'];

  const card = $derived(
    store.ui.cardModal.cardId
      ? store.activeBoard?.cards.find((c) => c.id === store.ui.cardModal.cardId) || null
      : null
  );

  const canModifyThisCard = $derived(card ? store.canModifyCard(card) : store.canEditActiveBoard);

  const groupSuggestions = $derived(
    Array.from(new Set([...defaultGroupSuggestions, ...store.boardGroups]))
  );

  $effect(() => {
    if (!store.ui.cardModal.open) return;
    const existing = card;
    if (existing) {
      view = store.ui.cardModal.mode === 'edit' && store.canModifyCard(existing) ? 'edit' : 'read';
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
      groupTag = store.filters.group !== 'all' ? store.filters.group : '';
      reviewStatus = '';
      reference = '';
      image = '';
      imageError = '';
      imageInfoText = '';
      showImageUrlBox = false;
      imageUrlDraft = '';
      priority = 'normal';
      dueDate = '';
      updatedAt = todayIso();
      description = '';
      feedback = '';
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
    groupTag = c.groupTag || '';
    reviewStatus = c.reviewStatus || '';
    reference = c.reference || '';
    image = c.image || '';
    imageError = '';
    imageInfoText = '';
    showImageUrlBox = false;
    imageUrlDraft = '';
    priority = c.priority || 'normal';
    dueDate = c.dueDate || '';
    updatedAt = c.updatedAt || todayIso();
    description = c.description || '';
    feedback = c.feedback || '';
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

  async function onDeleteCurrentCard() {
    if (!card || !canModifyThisCard) return;
    const ok = await store.requestConfirm({
      title: `ลบโน้ต "${card.title}"?`,
      message: 'โน้ตใบนี้จะถูกลบออกจากบอร์ดอย่างถาวร',
      confirmLabel: 'ลบโน้ต',
      danger: true
    });
    if (ok) {
      store.deleteCard(card.id);
      close();
    }
  }

  async function handleImageFile(file) {
    if (!file) return;
    imageError = '';
    imageBusy = true;
    try {
      const res = await compressImageFile(file);
      image = res.dataUrl;
      imageInfoText = `${res.width}×${res.height} · ~${res.approxKb} KB`;
      showImageUrlBox = false;
    } catch (err) {
      imageError = err?.message || 'ไม่สามารถแนบรูปภาพนี้ได้';
    } finally {
      imageBusy = false;
    }
  }

  function onImageInputChange(e) {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
    e.target.value = '';
  }

  function onFormPaste(e) {
    if (view === 'read' || !canModifyThisCard) return;
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type?.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          handleImageFile(file);
          return;
        }
      }
    }
  }

  function applyImageUrl() {
    imageError = '';
    const raw = imageUrlDraft.trim();
    if (!raw) return;
    const normalized = /^www\./i.test(raw) ? `https://${raw}` : raw;
    if (!isSafeImageSrc(normalized)) {
      imageError = 'กรุณาวางลิงก์รูปภาพที่ขึ้นต้นด้วย https://';
      return;
    }
    image = normalized;
    imageInfoText = 'รูปจากลิงก์ภายนอก';
    imageUrlDraft = '';
    showImageUrlBox = false;
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !canModifyThisCard) return;
    const payload = {
      assignees: [...assignees],
      columnId,
      title: title.trim(),
      description: description.trim(),
      feedback: store.isCurrentUserInstructor ? feedback.trim() : (card?.feedback || ''),
      groupTag: groupTag.trim(),
      reviewStatus: store.isCurrentUserInstructor ? reviewStatus : (card?.reviewStatus || ''),
      color,
      category: category.trim(),
      reference: reference.trim(),
      image: isSafeImageSrc(image) ? image : '',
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
  <div class="modal-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) close(); }}>
    <div class="postit-modal note-{color}" role="dialog" aria-modal="true" aria-label="รายละเอียดโน้ต">
      <div class="modal-header">
        <div class="modal-header-left">
          <h2 class="modal-heading">
            {view === 'create' ? 'แปะโน้ตใหม่' : view === 'read' ? 'รายละเอียดโน้ต' : 'แก้ไขโน้ต'}
          </h2>
          {#if canModifyThisCard}
            <div class="modal-color-picker" role="group" aria-label="เลือกสีกระดาษโน้ต">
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
          {#if view !== 'create' && card}
            <button
              type="button"
              class="icon-btn"
              title="ขยายขึ้นกลางจอ (Spotlight)"
              aria-label="ขยายโน้ตขึ้นกลางจอ"
              onclick={() => { const id = card.id; const cid = card.columnId; close(); store.openSpotlight(id, cid); }}
            >
              <Icon name="spotlight" size={15} />
            </button>
          {/if}
          {#if view !== 'create' && card && canModifyThisCard}
            <button
              type="button"
              class="btn btn-ink-outline"
              onclick={() => {
                if (view === 'read') { loadFromCard(card); view = 'edit'; }
                else view = 'read';
              }}
            >
              <Icon name={view === 'read' ? 'edit' : 'bookOpen'} size={14} />
              <span>{view === 'read' ? 'แก้ไข' : 'มุมมองอ่าน'}</span>
            </button>
          {/if}
          {#if canModifyThisCard}
            <button
              type="button"
              class="icon-btn"
              class:active={pinned}
              title={pinned ? 'ถอนหมุด' : 'ปักหมุดไว้บนสุด'}
              aria-label={pinned ? 'ถอนหมุด' : 'ปักหมุดไว้บนสุด'}
              onclick={() => {
                pinned = !pinned;
                if (view === 'read' && card) store.togglePin(card.id);
              }}
            >
              <Icon name="pin" size={15} />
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
              <Icon name="duplicate" size={15} />
            </button>
          {/if}
          <button type="button" class="icon-btn" title="ปิด (Esc)" aria-label="ปิดหน้าต่าง" onclick={close}>
            <Icon name="x" size={16} />
          </button>
        </div>
      </div>

      {#if view === 'read' && card}
        {@const cardAssignees = store.getCardAssignees(card)}
        {@const colObj = store.activeBoard?.columns.find((c) => c.id === card.columnId)}
        {@const dueState = card.columnId !== store.doneColumnId ? isDueSoonOrOverdue(card.dueDate) : null}
        {@const votes = Array.isArray(card.votes) ? card.votes : []}
        {@const hasVoted = store.currentUser ? votes.includes(store.currentUser.id) : false}
        {@const activeStamp = REVIEW_STAMPS.find((s) => s.id === card.reviewStatus)}

        <div class="detail-view">
          <div class="detail-meta-strip">
            {#if activeStamp}
              <span class="review-stamp stamp-{activeStamp.tone}">
                <Icon name={activeStamp.icon} size={12} />
                <span>{activeStamp.label}</span>
              </span>
            {/if}
            {#each cardAssignees as uid (uid)}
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
            {#if card.groupTag}<span class="group-badge">{card.groupTag}</span>{/if}
            {#if card.category}<span class="cat-badge">{card.category}</span>{/if}
            {#if colObj}<span class="cat-badge">{colObj.title}</span>{/if}
            {#if card.priority === 'high'}
              <span class="priority-badge priority-high">
                <Icon name="flame" size={11} />
                <span>ด่วนมาก</span>
              </span>
            {:else if card.priority === 'low'}
              <span class="priority-badge priority-low">ไม่รีบ</span>
            {/if}
            {#if card.dueDate}
              <span class="due-badge {dueState ? `due-${dueState}` : ''}">
                <Icon name="calendar" size={11} />
                <span>ครบกำหนด {formatDateShort(card.dueDate)}</span>
              </span>
            {/if}
            {#if card.updatedAt}
              <span class="cat-badge tabular-nums">อัปเดต {formatDateShort(card.updatedAt)}</span>
            {/if}
          </div>

          <h3 class="detail-title">{card.title}</h3>

          {#if card.reference}
            {@const refInfo = parseReferenceLink(card.reference)}
            {#if refInfo}
              <div>
                {#if refInfo.isLink}
                  <a
                    class="detail-resource-chip is-link"
                    href={refInfo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={refInfo.fullText}
                  >
                    <Icon name="link" size={13} />
                    <span>{refInfo.label}</span>
                    <Icon name="externalLink" size={12} />
                  </a>
                {:else}
                  <span class="detail-resource-chip" title={refInfo.fullText}>
                    <Icon name="paperclip" size={13} />
                    <span>{refInfo.label}</span>
                  </span>
                {/if}
              </div>
            {/if}
          {/if}

          {#if isSafeImageSrc(card.image)}
            <button
              type="button"
              class="detail-image-wrap"
              title="คลิกเพื่อดูภาพขนาดเต็ม"
              onclick={() => (store.ui.lightboxImage = card.image)}
            >
              <img src={card.image} alt={card.title} class="detail-image" />
              <span class="detail-image-zoom-hint">
                <Icon name="zoomIn" size={13} />
                <span>ขยายรูป</span>
              </span>
            </button>
          {/if}

          <div class="detail-block">
            <div class="detail-block-label">
              <Icon name="bookOpen" size={14} />
              <span>รายละเอียดงาน / เนื้อหา</span>
            </div>
            <div class="detail-description">{card.description || 'ยังไม่มีรายละเอียดเพิ่มเติม'}</div>
          </div>

          {#if store.isCurrentUserInstructor}
            <div class="instructor-stamp-bar">
              <span class="stamp-bar-label">
                <Icon name="graduationCap" size={14} />
                <span>ประทับสถานะตรวจงาน:</span>
              </span>
              <div class="stamp-btn-group">
                {#each REVIEW_STAMPS as st (st.id)}
                  <button
                    type="button"
                    class="stamp-choice-btn stamp-{st.tone}"
                    class:active={card.reviewStatus === st.id}
                    onclick={() => store.setCardReviewStatus(card.id, st.id)}
                  >
                    <Icon name={st.icon} size={13} />
                    <span>{st.label}</span>
                  </button>
                {/each}
              </div>
            </div>
          {/if}

          {#if card.feedback}
            <div class="detail-block instructor-feedback-block">
              <div class="detail-block-label">
                <Icon name="graduationCap" size={15} />
                <span>ข้อเสนอแนะจากอาจารย์ / หมายเหตุตรวจงาน</span>
              </div>
              <div class="detail-description">{card.feedback}</div>
            </div>
          {/if}

          <div class="checklist-section">
            <div class="checklist-header">
              <span>
                <Icon name="checkSquare" size={14} />
                <span>รายการย่อย (Checklist)</span>
              </span>
              <span>{readerDone} / {readerChecklist.length}</span>
            </div>
            <div class="checklist-progress-bar">
              <div class="checklist-progress-fill" style="width: {readerPct}%"></div>
            </div>
            <ul class="checklist-items">
              {#if readerChecklist.length === 0}
                <li style="font-size:0.81rem; opacity:0.65; padding:4px 2px;">ยังไม่มีรายการย่อย</li>
              {:else}
                {#each readerChecklist as item, idx (item.id || idx)}
                  <li class="checklist-item" class:done={item.done}>
                    <input
                      type="checkbox"
                      checked={item.done}
                      disabled={!canModifyThisCard}
                      onchange={(e) => store.toggleChecklistItem(card.id, idx, e.currentTarget.checked)}
                    />
                    <span>{item.text}</span>
                  </li>
                {/each}
              {/if}
            </ul>
          </div>

          <div class="modal-footer">
            {#if canModifyThisCard}
              <div class="detail-move-wrap">
                <label for="quickMoveCol">ย้ายคอลัมน์:</label>
                <select
                  id="quickMoveCol"
                  value={card.columnId}
                  onchange={(e) => store.moveCard(card.id, e.currentTarget.value, null)}
                >
                  {#each store.activeBoard?.columns || [] as c}
                    <option value={c.id}>{c.title}</option>
                  {/each}
                </select>
              </div>
            {:else}
              <span class="viewer-pill">
                <Icon name="lock" size={12} />
                <span>{store.activeClassroom.studentSafeMode ? 'โหมดปลอดภัย (อ่านอย่างเดียว)' : 'โหมดดูอย่างเดียว'}</span>
              </span>
            {/if}

            <div class="modal-footer-right">
              <button
                type="button"
                class="vote-pill-btn"
                class:voted={hasVoted}
                disabled={!store.canEditActiveBoard}
                onclick={() => store.toggleCardVote(card.id)}
              >
                <Icon name="thumbsUp" size={13} />
                <span>เห็นด้วย ({votes.length})</span>
              </button>
              {#if canModifyThisCard}
                <button type="button" class="btn btn-ink-outline" onclick={() => { loadFromCard(card); view = 'edit'; }}>
                  <Icon name="edit" size={14} />
                  <span>{store.isCurrentUserInstructor ? 'แก้ไข / ให้ข้อเสนอแนะ' : 'แก้ไขข้อมูล'}</span>
                </button>
              {/if}
              <button type="button" class="btn btn-ink-primary" onclick={close}>ปิดหน้าต่าง</button>
            </div>
          </div>
        </div>
      {:else}
        <form class="modal-body" onsubmit={onSubmit} onpaste={onFormPaste}>
          <div class="form-field">
            <label for="cardTitleInp">หัวข้อ / ชื่องาน / ประเด็นคำถาม</label>
            <input
              id="cardTitleInp"
              type="text"
              class="note-title-input"
              bind:value={title}
              placeholder="เช่น สรุปผล Lab 3, คำถามเรื่อง SQL Join, ไอเดียโปรเจกต์กลุ่ม 2..."
              required
            />
          </div>

          <div class="form-field">
            <span class="field-label">ผู้รับผิดชอบ / ผู้ส่งงาน</span>
            <div class="owner-checkbox-group">
              {#each store.activeBoardMembers as m (m.userId)}
                {@const isChecked = assignees.includes(m.userId)}
                {@const memberIsInst = m.role === 'owner' || isInstructorRole(m.roleTag)}
                <label
                  class="owner-check-pill"
                  class:checked={isChecked}
                  style="--member-color: {m.avatarColor || '#0066cc'}"
                >
                  <input type="checkbox" checked={isChecked} onchange={() => toggleAssignee(m.userId)} />
                  {#if memberIsInst}
                    <Icon name="graduationCap" size={13} />
                  {/if}
                  <span>{store.formatMemberDisplayName(m)}</span>
                </label>
              {/each}
            </div>
          </div>

          <div class="form-grid three-col">
            <div class="form-field">
              <label for="cardColSel">สถานะ (คอลัมน์)</label>
              <select id="cardColSel" bind:value={columnId}>
                {#each store.activeBoard?.columns || [] as c}
                  <option value={c.id}>{c.title}</option>
                {/each}
              </select>
            </div>
            <div class="form-field">
              <label for="cardGroupInp">กลุ่ม / Section</label>
              <input
                id="cardGroupInp"
                type="text"
                list="groupDatalist"
                bind:value={groupTag}
                placeholder="เช่น กลุ่ม 1, Sec 02..."
                maxlength="24"
              />
              <datalist id="groupDatalist">
                {#each groupSuggestions as g}
                  <option value={g}></option>
                {/each}
              </datalist>
            </div>
            <div class="form-field">
              <label for="cardCatInp">หมวดหมู่ / บทเรียน</label>
              <input
                id="cardCatInp"
                type="text"
                list="catDatalist"
                bind:value={category}
                placeholder="เช่น บทที่ 4, คำถาม..."
              />
              <datalist id="catDatalist">
                {#each store.boardCategories as c}
                  <option value={c}></option>
                {/each}
              </datalist>
            </div>
          </div>

          <div class="form-grid">
            <div class="form-field">
              <label for="cardPriSel">ระดับความสำคัญ</label>
              <select id="cardPriSel" bind:value={priority}>
                <option value="high">ด่วนมาก</option>
                <option value="normal">ปกติ</option>
                <option value="low">ไม่รีบ</option>
              </select>
            </div>
            <div class="form-field">
              <label for="cardDueInp">กำหนดส่ง (Due Date)</label>
              <input id="cardDueInp" type="date" bind:value={dueDate} />
            </div>
          </div>

          <div class="form-field">
            <label for="cardRefInp">ลิงก์อ้างอิง / ไฟล์ส่งงาน (รองรับการคลิกเปิด และย่อชื่อลิงก์อัตโนมัติ)</label>
            <input
              id="cardRefInp"
              type="text"
              bind:value={reference}
              placeholder="วางลิงก์ https://... หรือพิมพ์ ชื่อลิงก์ | https://..."
            />
            {#if parsedRefPreview?.isLink}
              <div class="link-preview-hint">
                <span>แสดงเป็นปุ่มคลิก:</span>
                <a
                  class="detail-resource-chip is-link compact"
                  href={parsedRefPreview.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={parsedRefPreview.fullText}
                >
                  <Icon name="link" size={12} />
                  <span>{parsedRefPreview.label}</span>
                  <Icon name="externalLink" size={11} />
                </a>
              </div>
            {/if}
          </div>

          <div class="form-field">
            <span class="field-label">รูปภาพประกอบ (ไม่บังคับ · กด Ctrl+V วางภาพหน้าจอได้)</span>
            <input
              bind:this={imageFileInput}
              type="file"
              accept="image/*"
              hidden
              onchange={onImageInputChange}
            />

            {#if isSafeImageSrc(image)}
              <div class="upload-preview-card">
                <img src={image} alt="ตัวอย่างรูปภาพแนบ" class="upload-preview-img" />
                <div class="upload-preview-bar">
                  <span class="upload-preview-meta">{imageInfoText || 'แนบรูปภาพแล้ว'}</span>
                  <div class="upload-preview-actions">
                    <button
                      type="button"
                      class="btn btn-ink-outline"
                      disabled={imageBusy}
                      onclick={() => imageFileInput?.click()}
                    >
                      <Icon name="image" size={13} />
                      <span>เปลี่ยนรูป</span>
                    </button>
                    <button
                      type="button"
                      class="btn btn-danger-ghost"
                      onclick={() => { image = ''; imageInfoText = ''; imageError = ''; }}
                    >
                      <Icon name="trash" size={13} />
                      <span>ลบ</span>
                    </button>
                  </div>
                </div>
              </div>
            {:else}
              <div class="upload-drop-row">
                <button
                  type="button"
                  class="btn btn-ink-outline"
                  disabled={imageBusy}
                  onclick={() => imageFileInput?.click()}
                >
                  <Icon name="image" size={14} />
                  <span>{imageBusy ? 'กำลังย่อขนาดรูป...' : 'อัปโหลดรูป / ถ่ายภาพ'}</span>
                </button>
                <button
                  type="button"
                  class="btn btn-ink-ghost"
                  onclick={() => (showImageUrlBox = !showImageUrlBox)}
                >
                  <Icon name="link" size={13} />
                  <span>วางลิงก์รูปภาพ</span>
                </button>
              </div>
            {/if}

            {#if showImageUrlBox}
              <div class="checklist-add-row" style="margin-top: 6px;">
                <input
                  type="text"
                  bind:value={imageUrlDraft}
                  placeholder="https://example.com/diagram.png"
                  onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyImageUrl(); } }}
                />
                <button type="button" class="btn btn-ink-outline" onclick={applyImageUrl}>ใช้รูปนี้</button>
              </div>
            {/if}

            {#if imageError}
              <div class="auth-error" role="alert" style="margin-top: 6px;">{imageError}</div>
            {/if}
          </div>

          <div class="form-field">
            <label for="cardDescInp">รายละเอียดทั้งหมด</label>
            <textarea
              id="cardDescInp"
              rows="4"
              bind:value={description}
              placeholder="เขียนคำอธิบาย ขอบเขตงาน หรือรายละเอียดเพิ่มเติม..."
            ></textarea>
          </div>

          {#if store.isCurrentUserInstructor}
            <div class="form-field">
              <span class="field-label">สถานะการตรวจงาน (สำหรับอาจารย์)</span>
              <div class="stamp-btn-group">
                {#each REVIEW_STAMPS as st (st.id)}
                  <button
                    type="button"
                    class="stamp-choice-btn stamp-{st.tone}"
                    class:active={reviewStatus === st.id}
                    onclick={() => (reviewStatus = reviewStatus === st.id ? '' : st.id)}
                  >
                    <Icon name={st.icon} size={13} />
                    <span>{st.label}</span>
                  </button>
                {/each}
              </div>
            </div>

            <div class="form-field">
              <label for="cardFeedbackInp">ข้อเสนอแนะจากอาจารย์ / หมายเหตุตรวจงาน</label>
              <textarea
                id="cardFeedbackInp"
                rows="2"
                bind:value={feedback}
                placeholder="บันทึกคำแนะนำ ข้อสังเกต หรือผลการตรวจงานเพื่อให้นักศึกษาเห็นชัดเจนบนการ์ด..."
              ></textarea>
            </div>
          {/if}

          <div class="checklist-section">
            <div class="checklist-header">
              <span>
                <Icon name="checkSquare" size={14} />
                <span>รายการย่อย (Checklist)</span>
              </span>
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
                    <Icon name="x" size={14} />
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
              <button type="button" class="btn btn-danger-ghost" onclick={onDeleteCurrentCard}>
                <Icon name="trash" size={14} />
                <span>ลบโน้ต</span>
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
              <button type="submit" class="btn btn-ink-primary">
                <Icon name="check" size={15} />
                <span>บันทึกโน้ต</span>
              </button>
            </div>
          </div>
        </form>
      {/if}
    </div>
  </div>
{/if}
