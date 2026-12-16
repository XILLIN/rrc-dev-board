(function () {
  "use strict";

  const STORAGE_KEY = "rrc_postit_board_v2";
  const NOTE_COLORS = [
    { id: "yellow", label: "เหลือง" },
    { id: "pink", label: "ชมพู" },
    { id: "mint", label: "เขียวมิ้นต์" },
    { id: "sky", label: "ฟ้า" },
    { id: "lavender", label: "ม่วงลาเวนเดอร์" },
    { id: "peach", label: "พีช" }
  ];

  // State
  let state = loadState();
  let filters = {
    query: "",
    category: "all",
    color: "all"
  };

  // Drag state
  let draggedCardId = null;
  let openComposerColId = null;
  let composerSelectedColor = "yellow";

  // Modal draft state
  let modalState = {
    mode: "create", // "create" | "edit"
    color: "yellow",
    pinned: false,
    checklist: []
  };

  // DOM Elements
  const els = {
    body: document.body,
    boardTitle: document.getElementById("boardTitle"),
    boardSubtitle: document.getElementById("boardSubtitle"),
    saveStatus: document.getElementById("saveStatus"),
    progressText: document.getElementById("progressText"),
    progressFill: document.getElementById("progressFill"),
    themeBtns: document.querySelectorAll("[data-theme-choice]"),
    openNewCardBtn: document.getElementById("openNewCardBtn"),
    toolsDropdown: document.getElementById("toolsDropdown"),
    toolsMenuBtn: document.getElementById("toolsMenuBtn"),
    exportJsonBtn: document.getElementById("exportJsonBtn"),
    importJsonBtn: document.getElementById("importJsonBtn"),
    importFileInput: document.getElementById("importFileInput"),
    resetDefaultBtn: document.getElementById("resetDefaultBtn"),
    clearBoardBtn: document.getElementById("clearBoardBtn"),

    searchInput: document.getElementById("searchInput"),
    categoryFilters: document.getElementById("categoryFilters"),
    colorFilters: document.getElementById("colorFilters"),
    compactToggleBtn: document.getElementById("compactToggleBtn"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    boardColumns: document.getElementById("boardColumns"),

    // Card Modal
    cardModalBackdrop: document.getElementById("cardModalBackdrop"),
    cardModal: document.getElementById("cardModal"),
    modalHeading: document.getElementById("modalHeading"),
    modalColorPicker: document.getElementById("modalColorPicker"),
    modalPinBtn: document.getElementById("modalPinBtn"),
    modalDuplicateBtn: document.getElementById("modalDuplicateBtn"),
    modalCloseBtn: document.getElementById("modalCloseBtn"),
    modalCancelBtn: document.getElementById("modalCancelBtn"),
    modalDeleteBtn: document.getElementById("modalDeleteBtn"),
    cardForm: document.getElementById("cardForm"),
    cardIdInput: document.getElementById("cardIdInput"),
    cardTitleInput: document.getElementById("cardTitleInput"),
    cardColumnSelect: document.getElementById("cardColumnSelect"),
    cardCategoryInput: document.getElementById("cardCategoryInput"),
    categoryDatalist: document.getElementById("categoryDatalist"),
    cardResourceInput: document.getElementById("cardResourceInput"),
    cardAssigneeInput: document.getElementById("cardAssigneeInput"),
    cardPrioritySelect: document.getElementById("cardPrioritySelect"),
    cardDateInput: document.getElementById("cardDateInput"),
    cardDescInput: document.getElementById("cardDescInput"),
    modalChecklistSummary: document.getElementById("modalChecklistSummary"),
    modalChecklistFill: document.getElementById("modalChecklistFill"),
    modalChecklistItems: document.getElementById("modalChecklistItems"),
    newChecklistInput: document.getElementById("newChecklistInput"),
    addChecklistBtn: document.getElementById("addChecklistBtn"),

    // Column Modal
    columnModalBackdrop: document.getElementById("columnModalBackdrop"),
    columnModalTitle: document.getElementById("columnModalTitle"),
    columnModalClose: document.getElementById("columnModalClose"),
    columnCancelBtn: document.getElementById("columnCancelBtn"),
    columnForm: document.getElementById("columnForm"),
    columnIdInput: document.getElementById("columnIdInput"),
    columnTitleInput: document.getElementById("columnTitleInput"),
    columnEmojiInput: document.getElementById("columnEmojiInput"),
    columnAccentInput: document.getElementById("columnAccentInput"),

    toastContainer: document.getElementById("toastContainer")
  };

  // =========================================================================
  // Helpers
  // =========================================================================
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function randomRotation() {
    const val = (Math.random() * 2.4 - 1.2);
    return Math.round(val * 10) / 10;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDateShort(iso) {
    if (!iso) return "";
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;
    const months = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
    const mIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return `${day} ${months[mIdx] || parts[1]}`;
  }

  function getDoneColumnId() {
    const explicit = state.columns.find((c) => c.id === "col-done" || /เสร็จ|done/i.test(c.title));
    if (explicit) return explicit.id;
    return state.columns.length ? state.columns[state.columns.length - 1].id : null;
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "all 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 2400);
  }

  // =========================================================================
  // Persistence
  // =========================================================================
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.columns) && Array.isArray(parsed.cards)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Could not read localStorage, falling back to default board.", e);
    }
    return deepClone(window.RRC_DEFAULT_BOARD);
  }

  let saveTimer = null;
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      els.saveStatus.textContent = "● กำลังบันทึก...";
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        els.saveStatus.textContent = "● บันทึกแล้ว";
      }, 320);
    } catch (e) {
      els.saveStatus.textContent = "⚠ บันทึกไม่ได้";
    }
  }

  // =========================================================================
  // Filtering & Derived Data
  // =========================================================================
  function getAllCategories() {
    const set = new Set();
    state.cards.forEach((c) => {
      if (c.category && c.category.trim()) set.add(c.category.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  function cardMatchesFilters(card) {
    if (filters.category !== "all" && (card.category || "").trim() !== filters.category) {
      return false;
    }
    if (filters.color !== "all" && card.color !== filters.color) {
      return false;
    }
    if (filters.query.trim()) {
      const q = filters.query.trim().toLowerCase();
      const hay = [
        card.title,
        card.description,
        card.category,
        card.resource,
        card.assignee,
        ...(card.checklist || []).map((i) => i.text)
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function hasActiveFilters() {
    return filters.query.trim() !== "" || filters.category !== "all" || filters.color !== "all";
  }

  // =========================================================================
  // Rendering
  // =========================================================================
  function applyTheme(theme) {
    const valid = ["studio", "cork", "dark"].includes(theme) ? theme : "studio";
    state.theme = valid;
    els.body.setAttribute("data-theme", valid);
    els.themeBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeChoice === valid);
    });
  }

  function applyCompactMode(enabled) {
    state.compactMode = !!enabled;
    els.body.classList.toggle("compact-mode", state.compactMode);
    if (els.compactToggleBtn) {
      els.compactToggleBtn.classList.toggle("active", state.compactMode);
      els.compactToggleBtn.textContent = state.compactMode ? "📌 แบบเต็ม" : "📋 แบบย่อ";
    }
  }

  function renderHeader() {
    if (document.activeElement !== els.boardTitle) {
      els.boardTitle.textContent = state.boardTitle || "Dev Board";
    }
    els.boardSubtitle.textContent = state.boardSubtitle || "บอร์ด Post-it ติดตามระบบ — สไตล์ Trello";

    const total = state.cards.length;
    const doneColId = getDoneColumnId();
    const doneCount = doneColId ? state.cards.filter((c) => c.columnId === doneColId).length : 0;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    els.progressText.textContent = `เสร็จแล้ว ${doneCount} / ${total} ระบบ (${pct}%)`;
    els.progressFill.style.width = `${pct}%`;
  }

  function renderFilters() {
    const categories = getAllCategories();

    // Category Chips
    let catHtml = `<button class="filter-chip ${filters.category === "all" ? "active" : ""}" data-cat="all">ทั้งหมด</button>`;
    categories.forEach((cat) => {
      catHtml += `<button class="filter-chip ${filters.category === cat ? "active" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
    });
    els.categoryFilters.innerHTML = catHtml;

    // Color Filter Dots
    let colorHtml = "";
    NOTE_COLORS.forEach((col) => {
      const active = filters.color === col.id ? "active" : "";
      colorHtml += `<button class="color-dot dot-${col.id} ${active}" data-color-filter="${col.id}" title="กรองสี${col.label}" aria-label="กรองสี${col.label}"></button>`;
    });
    els.colorFilters.innerHTML = colorHtml;

    els.clearFiltersBtn.classList.toggle("hidden", !hasActiveFilters());

    // Datalist for modal category input
    const defaultCats = [
      "ALL_StartUp",
      "ESX_Server_Core",
      "PZ_Dynamic_Core",
      "PZ_Menu",
      "PZ_System",
      "PZ_Cloth",
      "RRC_Zone",
      "RRC_Model",
      "RRC_Map",
      "Syntax_Combat",
      "Syntax_Phone",
      "Syntex_System",
      "Syntex_Vehicle_Core"
    ];
    const merged = Array.from(new Set([...defaultCats, ...categories]));
    els.categoryDatalist.innerHTML = merged.map((c) => `<option value="${escapeHtml(c)}"></option>`).join("");
  }

  function renderCardHtml(card, doneColId) {
    const rot = typeof card.rotation === "number" ? card.rotation : 0;
    const tapeRot = (rot * -1.1).toFixed(1);
    const checklist = Array.isArray(card.checklist) ? card.checklist : [];
    const doneItems = checklist.filter((i) => i.done).length;
    const checkPct = checklist.length ? Math.round((doneItems / checklist.length) * 100) : 0;
    const allDone = checklist.length > 0 && doneItems === checklist.length;
    const isInDoneCol = card.columnId === doneColId;

    let priorityHtml = "";
    if (card.priority === "high") {
      priorityHtml = `<span class="priority-badge priority-high">🔥 ด่วน</span>`;
    } else if (card.priority === "low") {
      priorityHtml = `<span class="priority-badge priority-low">🌿 ชิล</span>`;
    }

    const assigneeInitial = card.assignee ? card.assignee.trim().slice(0, 2) : "?";

    return `
      <article
        class="postit-card note-${escapeHtml(card.color || "yellow")} ${card.pinned ? "pinned" : ""}"
        draggable="true"
        data-card-id="${escapeHtml(card.id)}"
        style="--rot: ${rot}deg; --tape-rot: ${tapeRot}deg;"
      >
        <div class="card-top-row">
          <div class="card-badges">
            ${card.category ? `<span class="cat-badge">${escapeHtml(card.category)}</span>` : ""}
            ${priorityHtml}
          </div>
          <div class="card-hover-tools">
            <button type="button" class="mini-btn" data-action="pin" data-card-id="${escapeHtml(card.id)}" title="${card.pinned ? "ถอนหมุด" : "ปักหมุดไว้บนสุด"}">${card.pinned ? "📍" : "📌"}</button>
            <button type="button" class="mini-btn" data-action="edit" data-card-id="${escapeHtml(card.id)}" title="แก้ไขโน้ต">✏️</button>
            <button type="button" class="mini-btn" data-action="delete" data-card-id="${escapeHtml(card.id)}" title="ลบโน้ต">🗑️</button>
          </div>
        </div>

        <h3 class="card-title">${escapeHtml(card.title)}</h3>
        ${card.description ? `<p class="card-desc">${escapeHtml(card.description)}</p>` : ""}
        ${card.resource ? `<div class="card-resource" title="${escapeHtml(card.resource)}">📁 ${escapeHtml(card.resource)}</div>` : ""}

        ${
          checklist.length > 0
            ? `
          <div class="card-checklist">
            <div class="card-checklist-row ${allDone ? "all-done" : ""}">
              <span>☑ รายการย่อย</span>
              <span>${doneItems}/${checklist.length}</span>
            </div>
            <div class="mini-progress-track">
              <div class="mini-progress-fill" style="width: ${checkPct}%"></div>
            </div>
          </div>`
            : ""
        }

        <div class="card-footer">
          <span class="assignee-chip">
            <span class="assignee-avatar">${escapeHtml(assigneeInitial)}</span>
            <span>${escapeHtml(card.assignee || "ไม่ระบุ")}</span>
          </span>
          <div class="card-footer-right">
            ${
              !isInDoneCol && doneColId
                ? `<button type="button" class="quick-done-btn" data-action="quick-done" data-card-id="${escapeHtml(card.id)}" title="ย้ายไปทำเสร็จแล้ว">✓ เสร็จ</button>`
                : ""
            }
            <span>${escapeHtml(formatDateShort(card.updatedAt))}</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderBoard() {
    const doneColId = getDoneColumnId();
    const frag = document.createDocumentFragment();

    state.columns.forEach((col, colIndex) => {
      const colCards = state.cards
        .filter((c) => c.columnId === col.id && cardMatchesFilters(c))
        .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));

      const totalInCol = state.cards.filter((c) => c.columnId === col.id).length;

      const section = document.createElement("section");
      section.className = "board-column";
      section.dataset.columnId = col.id;

      const isComposerOpen = openComposerColId === col.id;

      section.innerHTML = `
        <div class="column-accent-bar" style="background: ${escapeHtml(col.accent || "#3b82f6")}"></div>
        <div class="column-header">
          <div class="column-title-wrap">
            <span class="column-emoji">${escapeHtml(col.emoji || "📌")}</span>
            <h2 class="column-title" data-action="edit-col" data-col-id="${escapeHtml(col.id)}" title="คลิกเพื่อแก้ชื่อคอลัมน์">${escapeHtml(col.title)}</h2>
            <span class="column-count">${hasActiveFilters() ? `${colCards.length}/${totalInCol}` : totalInCol}</span>
          </div>
          <div class="column-actions">
            ${colIndex > 0 ? `<button type="button" class="col-icon-btn" data-action="move-col-left" data-col-id="${escapeHtml(col.id)}" title="ย้ายคอลัมน์ไปซ้าย">◀</button>` : ""}
            ${colIndex < state.columns.length - 1 ? `<button type="button" class="col-icon-btn" data-action="move-col-right" data-col-id="${escapeHtml(col.id)}" title="ย้ายคอลัมน์ไปขวา">▶</button>` : ""}
            <button type="button" class="col-icon-btn" data-action="edit-col" data-col-id="${escapeHtml(col.id)}" title="แก้ไขคอลัมน์">✎</button>
            <button type="button" class="col-icon-btn" data-action="delete-col" data-col-id="${escapeHtml(col.id)}" title="ลบคอลัมน์">✕</button>
          </div>
        </div>

        <div class="column-cards" data-dropzone="${escapeHtml(col.id)}">
          ${
            colCards.length > 0
              ? colCards.map((card) => renderCardHtml(card, doneColId)).join("")
              : `<div class="column-empty">${
                  hasActiveFilters()
                    ? "ไม่พบ Post-it ที่ตรงกับตัวกรอง"
                    : "ลาก Post-it มาวางตรงนี้ หรือกดเพิ่มด้านล่าง"
                }</div>`
          }
        </div>

        <div class="column-footer">
          ${
            isComposerOpen
              ? `
            <div class="quick-composer note-${escapeHtml(composerSelectedColor)}" data-composer-col="${escapeHtml(col.id)}">
              <textarea rows="2" placeholder="พิมพ์ชื่อระบบ / งาน แล้วกด Enter..." data-composer-input></textarea>
              <div class="quick-composer-bar">
                <div class="quick-colors">
                  ${NOTE_COLORS.map(
                    (c) =>
                      `<button type="button" class="color-dot dot-${c.id} ${composerSelectedColor === c.id ? "active" : ""}" data-composer-color="${c.id}" title="สี${c.label}"></button>`
                  ).join("")}
                </div>
                <div class="quick-actions">
                  <button type="button" class="btn btn-ink-ghost" data-composer-cancel>ยกเลิก</button>
                  <button type="button" class="btn btn-ink-primary" data-composer-submit>แปะ!</button>
                </div>
              </div>
            </div>`
              : `<button type="button" class="quick-add-trigger" data-action="open-composer" data-col-id="${escapeHtml(col.id)}"><span>＋</span> แปะ Post-it ในคอลัมน์นี้</button>`
          }
        </div>
      `;

      frag.appendChild(section);
    });

    // Add New Column button
    const addColBtn = document.createElement("button");
    addColBtn.type = "button";
    addColBtn.className = "add-column-card";
    addColBtn.id = "addColumnBtn";
    addColBtn.innerHTML = "<span>＋</span> เพิ่มคอลัมน์ใหม่";
    addColBtn.addEventListener("click", () => openColumnModal(null));
    frag.appendChild(addColBtn);

    els.boardColumns.innerHTML = "";
    els.boardColumns.appendChild(frag);

    // Focus inline composer if open
    if (openComposerColId) {
      const input = els.boardColumns.querySelector("[data-composer-input]");
      if (input) input.focus();
    }

    bindDragAndDrop();
  }

  function renderAll() {
    applyTheme(state.theme);
    applyCompactMode(state.compactMode);
    renderHeader();
    renderFilters();
    renderBoard();
  }

  // =========================================================================
  // Drag and Drop (Trello-style cross-column & vertical reorder)
  // =========================================================================
  function getDragAfterElement(container, y) {
    const cards = [...container.querySelectorAll(".postit-card:not(.dragging)")];
    return cards.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
          return { offset, element: child };
        }
        return closest;
      },
      { offset: Number.NEGATIVE_INFINITY, element: null }
    ).element;
  }

  function clearDropIndicators() {
    document.querySelectorAll(".drop-indicator").forEach((el) => el.remove());
    document.querySelectorAll(".board-column.drag-over").forEach((el) => el.classList.remove("drag-over"));
  }

  function bindDragAndDrop() {
    const cards = els.boardColumns.querySelectorAll(".postit-card");
    const dropzones = els.boardColumns.querySelectorAll("[data-dropzone]");

    cards.forEach((cardEl) => {
      cardEl.addEventListener("dragstart", (e) => {
        draggedCardId = cardEl.dataset.cardId;
        cardEl.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", draggedCardId);
      });

      cardEl.addEventListener("dragend", () => {
        cardEl.classList.remove("dragging");
        draggedCardId = null;
        clearDropIndicators();
      });
    });

    dropzones.forEach((zone) => {
      zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (!draggedCardId) return;

        const columnEl = zone.closest(".board-column");
        document.querySelectorAll(".board-column.drag-over").forEach((c) => {
          if (c !== columnEl) c.classList.remove("drag-over");
        });
        columnEl.classList.add("drag-over");

        document.querySelectorAll(".drop-indicator").forEach((el) => el.remove());
        const indicator = document.createElement("div");
        indicator.className = "drop-indicator";

        const afterEl = getDragAfterElement(zone, e.clientY);
        if (afterEl) {
          zone.insertBefore(indicator, afterEl);
        } else {
          zone.appendChild(indicator);
        }
      });

      zone.addEventListener("dragleave", (e) => {
        if (!zone.contains(e.relatedTarget)) {
          zone.closest(".board-column").classList.remove("drag-over");
        }
      });

      zone.addEventListener("drop", (e) => {
        e.preventDefault();
        const cardId = draggedCardId || e.dataTransfer.getData("text/plain");
        const targetColId = zone.dataset.dropzone;
        const afterEl = getDragAfterElement(zone, e.clientY);
        const beforeCardId = afterEl ? afterEl.dataset.cardId : null;

        clearDropIndicators();
        if (!cardId || !targetColId) return;

        moveCard(cardId, targetColId, beforeCardId);
      });
    });
  }

  function moveCard(cardId, targetColId, beforeCardId) {
    const idx = state.cards.findIndex((c) => c.id === cardId);
    if (idx === -1) return;

    const [card] = state.cards.splice(idx, 1);
    const oldColId = card.columnId;
    card.columnId = targetColId;
    card.updatedAt = todayIso();

    if (beforeCardId && beforeCardId !== cardId) {
      const targetIdx = state.cards.findIndex((c) => c.id === beforeCardId);
      if (targetIdx !== -1) {
        state.cards.splice(targetIdx, 0, card);
      } else {
        state.cards.push(card);
      }
    } else {
      state.cards.push(card);
    }

    saveState();
    renderAll();

    if (oldColId !== targetColId) {
      const targetCol = state.columns.find((c) => c.id === targetColId);
      if (targetCol) {
        showToast(`ย้ายไป "${targetCol.emoji} ${targetCol.title}" แล้ว`);
      }
    }
  }

  // =========================================================================
  // Card Modal (Create & Edit)
  // =========================================================================
  function renderModalColorPicker() {
    els.modalColorPicker.innerHTML = NOTE_COLORS.map(
      (c) => `
        <button
          type="button"
          class="color-dot dot-${c.id} ${modalState.color === c.id ? "active" : ""}"
          data-modal-color="${c.id}"
          title="สี${c.label}"
          aria-label="เลือกสี${c.label}"
        ></button>
      `
    ).join("");

    NOTE_COLORS.forEach((c) => els.cardModal.classList.remove(`note-${c.id}`));
    els.cardModal.classList.add(`note-${modalState.color}`);
  }

  function renderModalChecklist() {
    const list = modalState.checklist;
    const done = list.filter((i) => i.done).length;
    const pct = list.length ? Math.round((done / list.length) * 100) : 0;

    els.modalChecklistSummary.textContent = `${done} / ${list.length}`;
    els.modalChecklistFill.style.width = `${pct}%`;

    if (list.length === 0) {
      els.modalChecklistItems.innerHTML = `<li style="font-size:0.8rem; opacity:0.6; padding:4px 2px;">ยังไม่มีรายการย่อย — พิมพ์ด้านล่างเพื่อเพิ่ม</li>`;
      return;
    }

    els.modalChecklistItems.innerHTML = list
      .map(
        (item, idx) => `
        <li class="checklist-item ${item.done ? "done" : ""}">
          <input type="checkbox" data-ck-toggle="${idx}" ${item.done ? "checked" : ""} />
          <span>${escapeHtml(item.text)}</span>
          <button type="button" class="checklist-remove-btn" data-ck-remove="${idx}" title="ลบรายการนี้">✕</button>
        </li>
      `
      )
      .join("");
  }

  function populateColumnSelect(selectedColId) {
    els.cardColumnSelect.innerHTML = state.columns
      .map((c) => `<option value="${escapeHtml(c.id)}" ${c.id === selectedColId ? "selected" : ""}>${escapeHtml(c.emoji)} ${escapeHtml(c.title)}</option>`)
      .join("");
  }

  function openCardModal(cardId, defaultColId) {
    const existing = cardId ? state.cards.find((c) => c.id === cardId) : null;

    if (existing) {
      modalState = {
        mode: "edit",
        color: existing.color || "yellow",
        pinned: !!existing.pinned,
        checklist: deepClone(existing.checklist || [])
      };
      els.modalHeading.textContent = "แก้ไข Post-it";
      els.cardIdInput.value = existing.id;
      els.cardTitleInput.value = existing.title || "";
      populateColumnSelect(existing.columnId);
      els.cardCategoryInput.value = existing.category || "";
      els.cardResourceInput.value = existing.resource || "";
      els.cardAssigneeInput.value = existing.assignee || "";
      els.cardPrioritySelect.value = existing.priority || "normal";
      els.cardDateInput.value = existing.updatedAt || todayIso();
      els.cardDescInput.value = existing.description || "";
      els.modalDeleteBtn.classList.remove("hidden");
      els.modalDuplicateBtn.classList.remove("hidden");
    } else {
      const targetCol = defaultColId || (state.columns[0] && state.columns[0].id) || "";
      modalState = {
        mode: "create",
        color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)].id,
        pinned: false,
        checklist: []
      };
      els.modalHeading.textContent = "แปะ Post-it ใหม่";
      els.cardIdInput.value = "";
      els.cardTitleInput.value = "";
      populateColumnSelect(targetCol);
      els.cardCategoryInput.value = "";
      els.cardResourceInput.value = "";
      els.cardAssigneeInput.value = "Team";
      els.cardPrioritySelect.value = "normal";
      els.cardDateInput.value = todayIso();
      els.cardDescInput.value = "";
      els.modalDeleteBtn.classList.add("hidden");
      els.modalDuplicateBtn.classList.add("hidden");
    }

    els.modalPinBtn.classList.toggle("active", modalState.pinned);
    els.newChecklistInput.value = "";
    renderModalColorPicker();
    renderModalChecklist();

    els.cardModalBackdrop.classList.remove("hidden");
    setTimeout(() => els.cardTitleInput.focus(), 40);
  }

  function closeCardModal() {
    els.cardModalBackdrop.classList.add("hidden");
  }

  function addChecklistItemFromInput() {
    const text = els.newChecklistInput.value.trim();
    if (!text) return;
    modalState.checklist.push({ id: uid("ck"), text, done: false });
    els.newChecklistInput.value = "";
    renderModalChecklist();
    els.newChecklistInput.focus();
  }

  // =========================================================================
  // Column Modal
  // =========================================================================
  function openColumnModal(colId) {
    const existing = colId ? state.columns.find((c) => c.id === colId) : null;
    if (existing) {
      els.columnModalTitle.textContent = "แก้ไขคอลัมน์";
      els.columnIdInput.value = existing.id;
      els.columnTitleInput.value = existing.title;
      els.columnEmojiInput.value = existing.emoji || "📌";
      els.columnAccentInput.value = existing.accent || "#3b82f6";
    } else {
      els.columnModalTitle.textContent = "เพิ่มคอลัมน์ใหม่";
      els.columnIdInput.value = "";
      els.columnTitleInput.value = "";
      els.columnEmojiInput.value = "📌";
      els.columnAccentInput.value = "#ec4899";
    }
    els.columnModalBackdrop.classList.remove("hidden");
    setTimeout(() => els.columnTitleInput.focus(), 40);
  }

  function closeColumnModal() {
    els.columnModalBackdrop.classList.add("hidden");
  }

  // =========================================================================
  // Quick Composer Submit
  // =========================================================================
  function submitQuickComposer(colId) {
    const input = els.boardColumns.querySelector(`[data-composer-col="${colId}"] [data-composer-input]`);
    if (!input) return;
    const title = input.value.trim();
    if (!title) {
      openComposerColId = null;
      renderBoard();
      return;
    }

    state.cards.push({
      id: uid("card"),
      columnId: colId,
      title,
      description: "",
      color: composerSelectedColor,
      category: "",
      resource: "",
      priority: "normal",
      assignee: "Team",
      pinned: false,
      rotation: randomRotation(),
      checklist: [],
      updatedAt: todayIso()
    });

    openComposerColId = null;
    saveState();
    renderAll();
    showToast("แปะ Post-it ใหม่เรียบร้อย 📌");
  }

  // =========================================================================
  // Event Bindings
  // =========================================================================
  function bindEvents() {
    // Editable Board Title
    els.boardTitle.addEventListener("blur", () => {
      const next = els.boardTitle.textContent.trim() || "Reruncommu Dev Board";
      els.boardTitle.textContent = next;
      if (state.boardTitle !== next) {
        state.boardTitle = next;
        saveState();
      }
    });
    els.boardTitle.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        els.boardTitle.blur();
      }
    });

    // Theme Buttons
    els.themeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(btn.dataset.themeChoice);
        saveState();
      });
    });

    // Top "New Card" button
    els.openNewCardBtn.addEventListener("click", () => openCardModal(null));

    // Tools Dropdown
    els.toolsMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = els.toolsDropdown.classList.toggle("open");
      els.toolsMenuBtn.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", (e) => {
      if (!els.toolsDropdown.contains(e.target)) {
        els.toolsDropdown.classList.remove("open");
        els.toolsMenuBtn.setAttribute("aria-expanded", "false");
      }
    });

    // Export JSON
    els.exportJsonBtn.addEventListener("click", () => {
      els.toolsDropdown.classList.remove("open");
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `rrc-dev-board-${todayIso()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("ส่งออกไฟล์ JSON เรียบร้อย 💾");
    });

    // Import JSON
    els.importJsonBtn.addEventListener("click", () => {
      els.toolsDropdown.classList.remove("open");
      els.importFileInput.value = "";
      els.importFileInput.click();
    });

    els.importFileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !Array.isArray(parsed.columns) || !Array.isArray(parsed.cards)) {
            throw new Error("Invalid format");
          }
          state = parsed;
          saveState();
          renderAll();
          showToast("นำเข้าบอร์ดจากไฟล์ JSON สำเร็จ 📂");
        } catch (err) {
          alert("ไฟล์ JSON ไม่ถูกต้อง กรุณาเลือกไฟล์ที่ส่งออกจากบอร์ดนี้");
        }
      };
      reader.readAsText(file);
    });

    // Reset Default
    els.resetDefaultBtn.addEventListener("click", () => {
      els.toolsDropdown.classList.remove("open");
      if (!confirm("ต้องการรีเซ็ตบอร์ดกลับเป็นรายการระบบเริ่มต้นจาก Workspace ใช่ไหม?")) return;
      state = deepClone(window.RRC_DEFAULT_BOARD);
      filters = { query: "", category: "all", color: "all" };
      els.searchInput.value = "";
      saveState();
      renderAll();
      showToast("รีเซ็ตเป็นรายการระบบเริ่มต้นแล้ว 🔄");
    });

    // Clear All Cards
    els.clearBoardBtn.addEventListener("click", () => {
      els.toolsDropdown.classList.remove("open");
      if (!confirm("ต้องการลบ Post-it ทั้งหมดบนบอร์ดเพื่อเริ่มจดใหม่เองใช่ไหม?")) return;
      state.cards = [];
      saveState();
      renderAll();
      showToast("ล้าง Post-it ทั้งหมดแล้ว 🗑️");
    });

    // Search & Filters
    els.searchInput.addEventListener("input", () => {
      filters.query = els.searchInput.value;
      renderFilters();
      renderBoard();
    });

    els.categoryFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      filters.category = btn.dataset.cat;
      renderFilters();
      renderBoard();
    });

    els.colorFilters.addEventListener("click", (e) => {
      const dot = e.target.closest("[data-color-filter]");
      if (!dot) return;
      const c = dot.dataset.colorFilter;
      filters.color = filters.color === c ? "all" : c;
      renderFilters();
      renderBoard();
    });

    els.clearFiltersBtn.addEventListener("click", () => {
      filters = { query: "", category: "all", color: "all" };
      els.searchInput.value = "";
      renderFilters();
      renderBoard();
    });

    if (els.compactToggleBtn) {
      els.compactToggleBtn.addEventListener("click", () => {
        applyCompactMode(!state.compactMode);
        saveState();
      });
    }

    // Delegated Board Clicks
    els.boardColumns.addEventListener("click", (e) => {
      // Quick composer color dot
      const compColor = e.target.closest("[data-composer-color]");
      if (compColor) {
        composerSelectedColor = compColor.dataset.composerColor;
        const comp = compColor.closest(".quick-composer");
        if (comp) {
          NOTE_COLORS.forEach((c) => comp.classList.remove(`note-${c.id}`));
          comp.classList.add(`note-${composerSelectedColor}`);
          comp.querySelectorAll("[data-composer-color]").forEach((b) => {
            b.classList.toggle("active", b.dataset.composerColor === composerSelectedColor);
          });
        }
        return;
      }

      if (e.target.closest("[data-composer-cancel]")) {
        openComposerColId = null;
        renderBoard();
        return;
      }

      const compSubmit = e.target.closest("[data-composer-submit]");
      if (compSubmit) {
        const comp = compSubmit.closest("[data-composer-col]");
        if (comp) submitQuickComposer(comp.dataset.composerCol);
        return;
      }

      // Action buttons
      const actionEl = e.target.closest("[data-action]");
      if (actionEl) {
        e.stopPropagation();
        const action = actionEl.dataset.action;
        const cardId = actionEl.dataset.cardId;
        const colId = actionEl.dataset.colId;

        if (action === "open-composer") {
          openComposerColId = colId;
          composerSelectedColor = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)].id;
          renderBoard();
          return;
        }

        if (action === "edit" && cardId) {
          openCardModal(cardId);
          return;
        }

        if (action === "pin" && cardId) {
          const card = state.cards.find((c) => c.id === cardId);
          if (card) {
            card.pinned = !card.pinned;
            saveState();
            renderAll();
            showToast(card.pinned ? "ปักหมุดไว้บนสุดแล้ว 📍" : "ถอนหมุดแล้ว");
          }
          return;
        }

        if (action === "delete" && cardId) {
          const card = state.cards.find((c) => c.id === cardId);
          if (card && confirm(`ลบ Post-it "${card.title}" ใช่ไหม?`)) {
            state.cards = state.cards.filter((c) => c.id !== cardId);
            saveState();
            renderAll();
            showToast("ลบ Post-it แล้ว");
          }
          return;
        }

        if (action === "quick-done" && cardId) {
          const doneColId = getDoneColumnId();
          if (doneColId) {
            moveCard(cardId, doneColId, null);
          }
          return;
        }

        if (action === "edit-col" && colId) {
          openColumnModal(colId);
          return;
        }

        if (action === "move-col-left" && colId) {
          const idx = state.columns.findIndex((c) => c.id === colId);
          if (idx > 0) {
            [state.columns[idx - 1], state.columns[idx]] = [state.columns[idx], state.columns[idx - 1]];
            saveState();
            renderAll();
          }
          return;
        }

        if (action === "move-col-right" && colId) {
          const idx = state.columns.findIndex((c) => c.id === colId);
          if (idx >= 0 && idx < state.columns.length - 1) {
            [state.columns[idx], state.columns[idx + 1]] = [state.columns[idx + 1], state.columns[idx]];
            saveState();
            renderAll();
          }
          return;
        }

        if (action === "delete-col" && colId) {
          if (state.columns.length <= 1) {
            alert("ต้องมีอย่างน้อย 1 คอลัมน์บนบอร์ด");
            return;
          }
          const col = state.columns.find((c) => c.id === colId);
          const count = state.cards.filter((c) => c.columnId === colId).length;
          const msg =
            count > 0
              ? `คอลัมน์ "${col.title}" มี Post-it อยู่ ${count} ใบ หากลบแล้วการ์ดจะถูกย้ายไปคอลัมน์แรก ยืนยันไหม?`
              : `ต้องการลบคอลัมน์ "${col.title}" ใช่ไหม?`;
          if (!confirm(msg)) return;
          state.columns = state.columns.filter((c) => c.id !== colId);
          const fallbackColId = state.columns[0].id;
          state.cards.forEach((c) => {
            if (c.columnId === colId) c.columnId = fallbackColId;
          });
          saveState();
          renderAll();
          showToast(`ลบคอลัมน์ "${col.title}" แล้ว`);
          return;
        }
      }

      // Clicking a Post-it Card opens editor modal
      const cardEl = e.target.closest(".postit-card");
      if (cardEl && cardEl.dataset.cardId) {
        openCardModal(cardEl.dataset.cardId);
      }
    });

    // Quick Composer Enter key
    els.boardColumns.addEventListener("keydown", (e) => {
      if (e.target.matches("[data-composer-input]")) {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          const comp = e.target.closest("[data-composer-col]");
          if (comp) submitQuickComposer(comp.dataset.composerCol);
        } else if (e.key === "Escape") {
          openComposerColId = null;
          renderBoard();
        }
      }
    });

    // Modal Color Picker
    els.modalColorPicker.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-modal-color]");
      if (!btn) return;
      modalState.color = btn.dataset.modalColor;
      renderModalColorPicker();
    });

    // Modal Pin Toggle
    els.modalPinBtn.addEventListener("click", () => {
      modalState.pinned = !modalState.pinned;
      els.modalPinBtn.classList.toggle("active", modalState.pinned);
    });

    // Modal Duplicate Card
    els.modalDuplicateBtn.addEventListener("click", () => {
      const id = els.cardIdInput.value;
      const orig = state.cards.find((c) => c.id === id);
      if (!orig) return;
      const copy = deepClone(orig);
      copy.id = uid("card");
      copy.title = orig.title + " (สำเนา)";
      copy.pinned = false;
      copy.rotation = randomRotation();
      copy.updatedAt = todayIso();
      state.cards.push(copy);
      saveState();
      renderAll();
      closeCardModal();
      showToast("ทำสำเนา Post-it แล้ว 📋");
    });

    // Modal Checklist Events
    els.addChecklistBtn.addEventListener("click", addChecklistItemFromInput);
    els.newChecklistInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addChecklistItemFromInput();
      }
    });

    els.modalChecklistItems.addEventListener("change", (e) => {
      if (e.target.matches("[data-ck-toggle]")) {
        const idx = Number(e.target.dataset.ckToggle);
        if (modalState.checklist[idx]) {
          modalState.checklist[idx].done = e.target.checked;
          renderModalChecklist();
        }
      }
    });

    els.modalChecklistItems.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-ck-remove]");
      if (!rm) return;
      const idx = Number(rm.dataset.ckRemove);
      modalState.checklist.splice(idx, 1);
      renderModalChecklist();
    });

    // Modal Submit
    els.cardForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = els.cardTitleInput.value.trim();
      if (!title) return;

      const payload = {
        columnId: els.cardColumnSelect.value,
        title,
        description: els.cardDescInput.value.trim(),
        color: modalState.color,
        category: els.cardCategoryInput.value.trim(),
        resource: els.cardResourceInput.value.trim(),
        assignee: els.cardAssigneeInput.value.trim() || "Team",
        priority: els.cardPrioritySelect.value,
        pinned: modalState.pinned,
        checklist: deepClone(modalState.checklist),
        updatedAt: els.cardDateInput.value || todayIso()
      };

      const existingId = els.cardIdInput.value;
      if (existingId) {
        const card = state.cards.find((c) => c.id === existingId);
        if (card) {
          Object.assign(card, payload);
        }
        showToast("บันทึกการแก้ไข Post-it แล้ว 💾");
      } else {
        state.cards.push({
          id: uid("card"),
          rotation: randomRotation(),
          ...payload
        });
        showToast("แปะ Post-it ใหม่เรียบร้อย 📌");
      }

      saveState();
      renderAll();
      closeCardModal();
    });

    // Modal Delete
    els.modalDeleteBtn.addEventListener("click", () => {
      const id = els.cardIdInput.value;
      if (!id) return;
      if (!confirm("ต้องการลบ Post-it นี้ใช่ไหม?")) return;
      state.cards = state.cards.filter((c) => c.id !== id);
      saveState();
      renderAll();
      closeCardModal();
      showToast("ลบ Post-it แล้ว 🗑️");
    });

    // Close Card Modal
    els.modalCloseBtn.addEventListener("click", closeCardModal);
    els.modalCancelBtn.addEventListener("click", closeCardModal);
    els.cardModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.cardModalBackdrop) closeCardModal();
    });

    // Column Modal Submit & Close
    els.columnForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = els.columnTitleInput.value.trim();
      if (!title) return;
      const emoji = els.columnEmojiInput.value.trim() || "📌";
      const accent = els.columnAccentInput.value || "#3b82f6";
      const id = els.columnIdInput.value;

      if (id) {
        const col = state.columns.find((c) => c.id === id);
        if (col) {
          col.title = title;
          col.emoji = emoji;
          col.accent = accent;
        }
        showToast("อัปเดตคอลัมน์แล้ว");
      } else {
        state.columns.push({ id: uid("col"), title, emoji, accent });
        showToast(`เพิ่มคอลัมน์ "${emoji} ${title}" แล้ว`);
      }

      saveState();
      renderAll();
      closeColumnModal();
    });

    els.columnModalClose.addEventListener("click", closeColumnModal);
    els.columnCancelBtn.addEventListener("click", closeColumnModal);
    els.columnModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.columnModalBackdrop) closeColumnModal();
    });

    // Global Escape Key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.cardModalBackdrop.classList.contains("hidden")) closeCardModal();
        if (!els.columnModalBackdrop.classList.contains("hidden")) closeColumnModal();
        els.toolsDropdown.classList.remove("open");
      }
    });
  }

  // Init
  bindEvents();
  renderAll();
})();
