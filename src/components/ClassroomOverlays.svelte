<script>
  import QRCode from 'qrcode';
  import {
    store,
    REVIEW_STAMPS,
    formatDateShort,
    isInstructorRole,
    getAvatarInitials
  } from '../lib/store.svelte.js';
  import { parseReferenceLink, isSafeImageSrc } from '../lib/media.js';
  import Icon from './Icon.svelte';

  // 1) QR Code SVG generator for Full-Screen Classroom Join Overlay
  let qrDataUrl = $state('');

  const joinUrl = $derived.by(() => {
    const code = store.activeBoard?.inviteCode || '';
    if (!code || typeof window === 'undefined') return '';
    return `${window.location.origin}${window.location.pathname}?join=${encodeURIComponent(code)}`;
  });

  $effect(() => {
    if (!store.ui.codeOverlayOpen || !joinUrl) {
      qrDataUrl = '';
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(joinUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#141824', light: '#ffffff' }
    })
      .then((url) => {
        if (!cancelled) qrDataUrl = url;
      })
      .catch(() => {
        if (!cancelled) qrDataUrl = '';
      });
    return () => {
      cancelled = true;
    };
  });

  async function copyInviteCode() {
    const code = store.activeBoard?.inviteCode || '';
    if (!code) return;
    try { await navigator.clipboard.writeText(code); } catch {}
    store.addToast(`คัดลอกรหัสเข้าห้อง "${code}" แล้ว`);
  }

  async function copyInviteLink() {
    if (!joinUrl) return;
    try { await navigator.clipboard.writeText(joinUrl); } catch {}
    store.addToast('คัดลอกลิงก์เชิญเข้าห้องเรียนแล้ว');
  }

  // 2) Card Spotlight Presentation Viewer
  let spotlightScopeAll = $state(false);

  const spotlightList = $derived.by(() => {
    if (!store.activeBoard || !store.ui.spotlight.open) return [];
    const scopeCol = spotlightScopeAll ? null : store.ui.spotlight.scopeColId;
    const cols = store.activeBoard.columns || [];
    const ordered = [];
    for (const col of cols) {
      if (scopeCol && col.id !== scopeCol) continue;
      const colCards = store.activeBoard.cards
        .filter((c) => c.columnId === col.id && store.cardMatchesFilters(c))
        .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
      ordered.push(...colCards);
    }
    return ordered;
  });

  const spotlightIndex = $derived.by(() => {
    const id = store.ui.spotlight.cardId;
    const idx = spotlightList.findIndex((c) => c.id === id);
    return idx >= 0 ? idx : 0;
  });

  const spotlightCard = $derived(spotlightList[spotlightIndex] || null);
  const spotlightCol = $derived(
    spotlightCard
      ? store.activeBoard?.columns.find((c) => c.id === spotlightCard.columnId) || null
      : null
  );

  function stepSpotlight(dir) {
    if (spotlightList.length <= 1) return;
    const nextIdx = (spotlightIndex + dir + spotlightList.length) % spotlightList.length;
    store.ui.spotlight.cardId = spotlightList[nextIdx].id;
  }

  function onSpotlightKeydown(e) {
    if (!store.ui.spotlight.open) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepSpotlight(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepSpotlight(-1);
    }
  }

  // 3) Participation Summary sorting
  let summarySort = $state('cards'); // 'cards' | 'votes' | 'name'

  const sortedReportRows = $derived.by(() => {
    const rows = [...store.participationReport.rows];
    if (summarySort === 'votes') {
      rows.sort((a, b) => b.votesReceived - a.votesReceived || b.cardsCount - a.cardsCount);
    } else if (summarySort === 'name') {
      rows.sort((a, b) => a.member.displayName.localeCompare(b.member.displayName, 'th'));
    } else {
      rows.sort((a, b) => b.cardsCount - a.cardsCount || b.votesReceived - a.votesReceived);
    }
    return rows;
  });
</script>

<svelte:window onkeydown={onSpotlightKeydown} />

<!-- 1) Full-Screen Classroom Join Code & QR Code Projection Overlay -->
{#if store.ui.codeOverlayOpen && store.activeBoard}
  <div class="code-projection-overlay" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) store.ui.codeOverlayOpen = false; }}>
    <div class="code-projection-card liquid-glass-strong" role="dialog" aria-modal="true" aria-label="รหัสและ QR Code เข้าร่วมห้องเรียน">
      <div class="code-projection-header">
        <div class="code-projection-brand">
          <div class="code-projection-title-row">
            <h2 class="code-projection-title">{store.activeBoard.title}</h2>
            <span class="code-live-count tabular-nums">
              <span class="status-dot live"></span>
              <span>เข้าร่วมแล้ว {store.activeBoardMembers.length} คน</span>
            </span>
          </div>
          {#if store.activeBoard.subtitle}
            <p class="code-projection-sub">{store.activeBoard.subtitle}</p>
          {/if}
        </div>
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

      <div class="code-qr-layout">
        {#if qrDataUrl}
          <div class="qr-frame">
            <img src={qrDataUrl} alt="QR Code สำหรับเข้าร่วมห้องเรียน {store.activeBoard.inviteCode}" class="qr-image" />
            <span class="qr-caption">สแกนด้วยกล้องมือถือหรือ iPad</span>
          </div>
        {/if}

        <div class="code-right-panel">
          <div class="code-right-label">หรือกรอกรหัสเข้าห้องเรียน</div>
          <div class="code-projection-code" aria-label="รหัสห้องเรียน {store.activeBoard.inviteCode}">
            {store.activeBoard.inviteCode || '—'}
          </div>
          <p class="code-step-hint">
            เปิด <strong>GlassBoard</strong> แล้วเลือก <strong>เข้าร่วมด้วยรหัสห้อง</strong>
          </p>
          <div class="code-projection-actions">
            <button type="button" class="btn btn-primary" onclick={copyInviteCode}>
              <Icon name="copy" size={15} />
              <span>คัดลอกรหัส</span>
            </button>
            <button type="button" class="btn btn-glass" onclick={copyInviteLink}>
              <Icon name="link" size={15} />
              <span>คัดลอกลิงก์เชิญ</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
{/if}

<!-- 2) Card Spotlight / Classroom Presentation Viewer -->
{#if store.ui.spotlight.open && spotlightCard}
  {@const cardAssignees = store.getCardAssignees(spotlightCard)}
  {@const votes = Array.isArray(spotlightCard.votes) ? spotlightCard.votes : []}
  {@const hasVoted = store.currentUser ? votes.includes(store.currentUser.id) : false}
  {@const activeStamp = REVIEW_STAMPS.find((s) => s.id === spotlightCard.reviewStatus)}
  {@const checklist = Array.isArray(spotlightCard.checklist) ? spotlightCard.checklist : []}
  {@const doneCount = checklist.filter((i) => i.done).length}

  <div class="spotlight-overlay" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) store.closeSpotlight(); }}>
    <div class="spotlight-shell" role="dialog" aria-modal="true" aria-label="นำเสนอโน้ตหน้าชั้นเรียน">
      <div class="spotlight-topbar liquid-glass-strong">
        <div class="spotlight-nav-meta">
          <span class="spotlight-col-pill">
            {#if spotlightCol}
              <span class="column-status-dot" style="background: {spotlightCol.accent || 'var(--accent-primary)'}"></span>
              <span>{spotlightCol.title}</span>
            {/if}
          </span>
          <span class="spotlight-counter tabular-nums">
            ใบที่ {spotlightIndex + 1} / {spotlightList.length}
          </span>
          {#if store.ui.spotlight.scopeColId}
            <button
              type="button"
              class="btn btn-glass btn-compact"
              onclick={() => (spotlightScopeAll = !spotlightScopeAll)}
            >
              {spotlightScopeAll ? 'แสดงทุกคอลัมน์' : 'เฉพาะคอลัมน์นี้'}
            </button>
          {/if}
        </div>

        <div class="spotlight-nav-actions">
          <button
            type="button"
            class="btn btn-glass btn-icon-sq"
            disabled={spotlightList.length <= 1}
            title="โน้ตก่อนหน้า (ลูกศรซ้าย)"
            aria-label="โน้ตก่อนหน้า"
            onclick={() => stepSpotlight(-1)}
          >
            <Icon name="chevronLeft" size={18} />
          </button>
          <button
            type="button"
            class="btn btn-glass btn-icon-sq"
            disabled={spotlightList.length <= 1}
            title="โน้ตถัดไป (ลูกศรขวา)"
            aria-label="โน้ตถัดไป"
            onclick={() => stepSpotlight(1)}
          >
            <Icon name="chevronRight" size={18} />
          </button>
          <button
            type="button"
            class="btn btn-glass btn-icon-sq"
            title="ปิดโหมด Spotlight (Esc)"
            aria-label="ปิดโหมด Spotlight"
            onclick={() => store.closeSpotlight()}
          >
            <Icon name="x" size={17} />
          </button>
        </div>
      </div>

      <article class="spotlight-card note-{spotlightCard.color || 'yellow'}">
        <div class="spotlight-badges">
          {#if activeStamp}
            <span class="review-stamp stamp-{activeStamp.tone}">
              <Icon name={activeStamp.icon} size={13} />
              <span>{activeStamp.label}</span>
            </span>
          {/if}
          {#if spotlightCard.pinned}
            <span class="pin-indicator">
              <Icon name="pin" size={11} />
              <span>ปักหมุด</span>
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
                  <Icon name="graduationCap" size={12} />
                {:else}
                  <span class="assignee-dot" aria-hidden="true"></span>
                {/if}
                <span>{store.formatMemberDisplayName(member)}</span>
              </span>
            {/if}
          {/each}
          {#if spotlightCard.groupTag}<span class="group-badge">{spotlightCard.groupTag}</span>{/if}
          {#if spotlightCard.category}<span class="cat-badge">{spotlightCard.category}</span>{/if}
        </div>

        <h2 class="spotlight-title">{spotlightCard.title}</h2>

        {#if isSafeImageSrc(spotlightCard.image)}
          <button
            type="button"
            class="detail-image-wrap spotlight-image-wrap"
            title="คลิกเพื่อดูภาพขนาดเต็ม"
            onclick={() => (store.ui.lightboxImage = spotlightCard.image)}
          >
            <img src={spotlightCard.image} alt={spotlightCard.title} class="detail-image" />
            <span class="detail-image-zoom-hint">
              <Icon name="zoomIn" size={14} />
              <span>ขยายรูปเต็มจอ</span>
            </span>
          </button>
        {/if}

        {#if spotlightCard.description}
          <p class="spotlight-desc">{spotlightCard.description}</p>
        {/if}

        {#if spotlightCard.reference}
          {@const refInfo = parseReferenceLink(spotlightCard.reference)}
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
                  <Icon name="link" size={14} />
                  <span>{refInfo.label}</span>
                  <Icon name="externalLink" size={12} />
                </a>
              {:else}
                <span class="detail-resource-chip" title={refInfo.fullText}>
                  <Icon name="paperclip" size={14} />
                  <span>{refInfo.label}</span>
                </span>
              {/if}
            </div>
          {/if}
        {/if}

        {#if checklist.length > 0}
          <div class="spotlight-checklist">
            <div class="checklist-header">
              <span>
                <Icon name="checkSquare" size={15} />
                <span>รายการย่อย</span>
              </span>
              <span>{doneCount} / {checklist.length}</span>
            </div>
            <ul class="checklist-items">
              {#each checklist as item, idx (item.id || idx)}
                <li class="checklist-item" class:done={item.done}>
                  <input
                    type="checkbox"
                    checked={item.done}
                    disabled={!store.canModifyCard(spotlightCard)}
                    onchange={(e) => store.toggleChecklistItem(spotlightCard.id, idx, e.currentTarget.checked)}
                  />
                  <span>{item.text}</span>
                </li>
              {/each}
            </ul>
          </div>
        {/if}

        {#if spotlightCard.feedback}
          <div class="detail-block instructor-feedback-block">
            <div class="detail-block-label">
              <Icon name="graduationCap" size={16} />
              <span>ข้อเสนอแนะจากอาจารย์</span>
            </div>
            <div class="detail-description" style="font-size: 1rem;">{spotlightCard.feedback}</div>
          </div>
        {/if}

        <div class="spotlight-footer">
          <div class="spotlight-footer-left">
            <button
              type="button"
              class="vote-pill-btn"
              class:voted={hasVoted}
              disabled={!store.canEditActiveBoard}
              onclick={() => store.toggleCardVote(spotlightCard.id)}
            >
              <Icon name="thumbsUp" size={14} />
              <span>เห็นด้วย ({votes.length})</span>
            </button>
            <span class="tabular-nums" style="font-size: 0.82rem; color: var(--note-ink-muted);">
              อัปเดต {formatDateShort(spotlightCard.updatedAt)}
            </span>
          </div>

          {#if store.isCurrentUserInstructor}
            <div class="stamp-btn-group">
              {#each REVIEW_STAMPS as st (st.id)}
                <button
                  type="button"
                  class="stamp-choice-btn stamp-{st.tone}"
                  class:active={spotlightCard.reviewStatus === st.id}
                  onclick={() => store.setCardReviewStatus(spotlightCard.id, st.id)}
                >
                  <Icon name={st.icon} size={13} />
                  <span>{st.shortLabel}</span>
                </button>
              {/each}
              <button
                type="button"
                class="btn btn-ink-outline"
                onclick={() => {
                  const id = spotlightCard.id;
                  const cid = spotlightCard.columnId;
                  store.closeSpotlight();
                  store.ui.cardModal = { open: true, cardId: id, mode: 'edit', defaultColId: cid };
                }}
              >
                <Icon name="edit" size={14} />
                <span>เขียนข้อเสนอแนะ</span>
              </button>
            </div>
          {/if}
        </div>
      </article>
    </div>
  </div>
{/if}

<!-- 3) Participation Summary & Export Modal -->
{#if store.ui.summaryModalOpen && store.activeBoard}
  <div class="modal-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) store.ui.summaryModalOpen = false; }}>
    <div class="glass-modal modal-wide liquid-glass-strong" role="dialog" aria-modal="true" aria-label="สรุปการมีส่วนร่วมและส่งออกรายงาน">
      <div class="small-modal-header">
        <h2>
          <Icon name="barChart" size={18} />
          <span>สรุปการมีส่วนร่วมท้ายคาบ</span>
        </h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (store.ui.summaryModalOpen = false)}>
          <Icon name="x" size={16} />
        </button>
      </div>

      <div class="small-modal-body">
        <div class="summary-strip tabular-nums">
          <div class="summary-stat">
            <span>โน้ตทั้งหมด</span>
            <strong>{store.participationReport.totalCards} ใบ</strong>
          </div>
          <div class="summary-stat">
            <span>มีส่วนร่วมแล้ว</span>
            <strong>{store.participationReport.activeMembers}/{store.activeBoardMembers.length} คน</strong>
          </div>
          <div class="summary-stat">
            <span>โหวตเห็นด้วยสะสม</span>
            <strong>{store.participationReport.totalVotes}</strong>
          </div>
          <div class="summary-stat">
            <span>ตรวจ / ให้ข้อเสนอแนะแล้ว</span>
            <strong>{store.participationReport.reviewedCards} ใบ</strong>
          </div>
        </div>

        {#if store.participationReport.topCards.some((c) => (c.votes?.length || 0) > 0)}
          <div class="summary-section">
            <div class="summary-section-head">
              <span class="field-label">ไอเดีย / คำถามที่ได้รับความเห็นด้วยสูงสุด</span>
            </div>
            <div class="top-ideas-list">
              {#each store.participationReport.topCards.filter((c) => (c.votes?.length || 0) > 0).slice(0, 3) as tc (tc.id)}
                <button
                  type="button"
                  class="top-idea-row"
                  onclick={() => { store.ui.summaryModalOpen = false; store.openSpotlight(tc.id, null); }}
                >
                  <span class="top-idea-title">{tc.title}</span>
                  <span class="top-idea-votes tabular-nums">
                    <Icon name="thumbsUp" size={12} />
                    <span>{tc.votes?.length || 0}</span>
                  </span>
                </button>
              {/each}
            </div>
          </div>
        {/if}

        <div class="summary-section">
          <div class="summary-section-head">
            <span class="field-label">รายละเอียดรายบุคคล</span>
            <div class="summary-sort-pills">
              <button type="button" class="pat-pill" class:active={summarySort === 'cards'} onclick={() => (summarySort = 'cards')}>เรียงตามโน้ต</button>
              <button type="button" class="pat-pill" class:active={summarySort === 'votes'} onclick={() => (summarySort = 'votes')}>เรียงตามโหวต</button>
              <button type="button" class="pat-pill" class:active={summarySort === 'name'} onclick={() => (summarySort = 'name')}>เรียงตามชื่อ</button>
            </div>
          </div>

          <div class="summary-table-wrap">
            <table class="summary-table">
              <thead>
                <tr>
                  <th>สมาชิก</th>
                  <th>กลุ่ม</th>
                  <th class="num-col">โน้ต</th>
                  <th class="num-col">โหวต</th>
                  <th class="num-col">ผ่าน/ดีเด่น</th>
                  <th>สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {#each sortedReportRows as r (r.member.userId)}
                  <tr>
                    <td>
                      <div class="summary-member-cell">
                        <span class="member-avatar-xs" style="background: {r.member.avatarColor || 'var(--accent-primary)'}">
                          {getAvatarInitials(r.member.displayName)}
                        </span>
                        <div>
                          <div class="summary-member-name">
                            {store.isCurrentUserInstructor ? r.member.displayName : store.formatMemberDisplayName(r.member)}
                          </div>
                          <div class="summary-member-role">{r.member.roleTag || 'นักศึกษา'}</div>
                        </div>
                      </div>
                    </td>
                    <td>{r.groups.length ? r.groups.join(', ') : '—'}</td>
                    <td class="num-col tabular-nums"><strong>{r.cardsCount}</strong></td>
                    <td class="num-col tabular-nums">{r.votesReceived}</td>
                    <td class="num-col tabular-nums">{r.approvedCount}</td>
                    <td>
                      <span class="part-badge" class:done={r.participated}>
                        {r.participated ? 'มีส่วนร่วมแล้ว' : 'ยังไม่ส่ง'}
                      </span>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        </div>

        <div class="modal-footer">
          <div class="invite-share-actions">
            <button type="button" class="btn btn-primary" onclick={() => store.exportParticipationCsv()}>
              <Icon name="download" size={14} />
              <span>ส่งออก CSV (Excel)</span>
            </button>
            <button type="button" class="btn btn-glass" onclick={() => store.exportBoardMarkdown()}>
              <Icon name="fileText" size={14} />
              <span>ดาวน์โหลดสรุป (.md)</span>
            </button>
            <button type="button" class="btn btn-glass" onclick={() => store.copyBoardMarkdown()}>
              <Icon name="copy" size={14} />
              <span>คัดลอกสรุป</span>
            </button>
          </div>
          <button type="button" class="btn btn-glass" onclick={() => (store.ui.summaryModalOpen = false)}>ปิด</button>
        </div>
      </div>
    </div>
  </div>
{/if}

<!-- 4) Full-Screen Image Lightbox -->
{#if store.ui.lightboxImage}
  <div class="lightbox-overlay" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) store.ui.lightboxImage = ''; }}>
    <button
      type="button"
      class="lightbox-close-btn liquid-glass-strong"
      title="ปิดภาพขยาย (Esc)"
      aria-label="ปิดภาพขยาย"
      onclick={() => (store.ui.lightboxImage = '')}
    >
      <Icon name="x" size={20} />
    </button>
    <img src={store.ui.lightboxImage} alt="ภาพขยายเต็มจอ" class="lightbox-image" />
  </div>
{/if}
