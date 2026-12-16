<script>
  import { store } from '../lib/store.svelte.js';
  import Icon from './Icon.svelte';

  let name = $state('');
  let bg1 = $state('#e6eef9');
  let bg2 = $state('#eff2f8');
  let orb1 = $state('#7eb6ff');
  let orb2 = $state('#c4b5fd');
  let accent = $state('#0066cc');
  let columnBg = $state('#ffffff');
  let columnAlpha = $state(62);
  let pattern = $state('dots');
  let tone = $state('light');
  let isShared = $state(false);

  const patterns = [
    { id: 'none', label: 'เรียบ' },
    { id: 'dots', label: 'จุด Dots' },
    { id: 'grid', label: 'ตาราง Grid' },
    { id: 'lines', label: 'เส้นสมุด' },
    { id: 'cork', label: 'ไม้ก๊อก' }
  ];

  $effect(() => {
    if (!store.ui.themeStudioOpen) return;
    const current = store.getThemeById(store.activeBoard?.themeId || 'liquid-aurora');
    name = '';
    bg1 = current.config.bg1 || '#e6eef9';
    bg2 = current.config.bg2 || bg1;
    orb1 = current.config.orb1 || current.config.accent || '#7eb6ff';
    orb2 = current.config.orb2 || '#c4b5fd';
    accent = current.config.accent || '#0066cc';
    columnBg = current.config.columnBg || '#ffffff';
    columnAlpha = Math.round((current.config.columnAlpha ?? 0.62) * 100);
    pattern = current.config.pattern || 'dots';
    tone = current.config.tone || 'light';
    isShared = false;
  });

  function buildConfig() {
    return {
      bg1,
      bg2,
      orb1,
      orb2,
      orb3: accent,
      pattern,
      columnBg,
      columnAlpha: columnAlpha / 100,
      accent,
      tone
    };
  }

  function livePreview() {
    store.previewTheme(buildConfig());
  }

  function close() {
    store.ui.themeStudioOpen = false;
    store.syncBodyTheme();
  }

  function selectTheme(t) {
    if (!store.activeBoard) {
      store.previewTheme(t.config);
      store.addToast(`พรีวิวธีม "${t.name}" (สร้างบอร์ดเพื่อเลือกใช้งานจริง)`);
      return;
    }
    if (!store.canEditActiveBoard) {
      store.previewTheme(t.config);
      store.addToast(`พรีวิวธีม "${t.name}" (โหมดดูอย่างเดียว)`);
      return;
    }
    store.applyBoardTheme(t.id);
  }

  async function onDeleteTheme(e, t) {
    e.stopPropagation();
    const ok = await store.requestConfirm({
      title: `ลบธีม "${t.name}"?`,
      message: 'บอร์ดที่ใช้ธีมนี้จะถูกปรับกลับเป็นธีม Liquid Daylight อัตโนมัติ',
      confirmLabel: 'ลบธีม',
      danger: true
    });
    if (ok) store.deleteCustomTheme(t.id);
  }

  async function onSaveTheme(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await store.saveCustomTheme({
      name: name.trim(),
      emoji: '',
      config: buildConfig(),
      isShared
    });
    name = '';
    isShared = false;
  }
</script>

{#if store.ui.themeStudioOpen}
  <div class="drawer-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) close(); }}>
    <div class="theme-drawer liquid-glass-strong" role="dialog" aria-modal="true" aria-label="Theme Studio">
      <div class="theme-drawer-header">
        <div>
          <h2>
            <Icon name="palette" size={18} />
            <span>Theme Studio</span>
          </h2>
          <p class="drawer-sub">เลือกบรรยากาศ Liquid Glass ให้เหมาะกับแสงในห้องเรียนหรือสร้างธีมใหม่ได้ทันที</p>
        </div>
        <button type="button" class="icon-btn" aria-label="ปิด Theme Studio" onclick={close}>
          <Icon name="x" size={16} />
        </button>
      </div>

      <div class="theme-drawer-body">
        <div class="drawer-section">
          <div class="drawer-section-title">ธีมสำเร็จรูปและธีมที่บันทึกไว้</div>
          <div class="theme-swatch-grid">
            {#each store.allThemes as t (t.id)}
              {@const active = store.activeBoard?.themeId === t.id}
              {@const canDelete = !t.builtin && (!t.ownerId || t.ownerId === store.currentUser?.id)}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <div
                class="theme-swatch-card"
                class:active
                role="button"
                tabindex="0"
                onclick={() => selectTheme(t)}
              >
                <div
                  class="theme-swatch-preview"
                  style="background: linear-gradient(135deg, {t.config.bg1} 0%, {t.config.bg2 || t.config.bg1} 100%)"
                >
                  <span class="theme-swatch-accent" style="background: {t.config.accent}"></span>
                </div>
                <div class="theme-swatch-name">
                  <span>{t.name}</span>
                  {#if canDelete}
                    <button
                      type="button"
                      class="theme-delete-btn"
                      title="ลบธีมนี้"
                      aria-label="ลบธีม {t.name}"
                      onclick={(e) => onDeleteTheme(e, t)}
                    >
                      <Icon name="x" size={12} />
                    </button>
                  {/if}
                </div>
                {#if t.subtitle}
                  <div class="theme-swatch-sub">{t.subtitle}</div>
                {/if}
              </div>
            {/each}
          </div>
        </div>

        <form class="drawer-section theme-builder-box" onsubmit={onSaveTheme}>
          <div class="drawer-section-title">สร้างธีมใหม่ (เห็นผลสดทันที)</div>

          <div class="form-field">
            <label for="ctName">ชื่อธีม</label>
            <input id="ctName" type="text" bind:value={name} placeholder="เช่น ห้องปฏิบัติการคอมพิวเตอร์..." required maxlength="28" />
          </div>

          <div class="form-grid three-col">
            <div class="form-field">
              <label for="ctBg1">พื้นหลัง 1</label>
              <input id="ctBg1" type="color" bind:value={bg1} oninput={livePreview} />
            </div>
            <div class="form-field">
              <label for="ctBg2">พื้นหลัง 2</label>
              <input id="ctBg2" type="color" bind:value={bg2} oninput={livePreview} />
            </div>
            <div class="form-field">
              <label for="ctAcc">สีเน้น (Accent)</label>
              <input id="ctAcc" type="color" bind:value={accent} oninput={livePreview} />
            </div>
          </div>

          <div class="form-grid three-col">
            <div class="form-field">
              <label for="ctOrb1">แสงสะท้อน 1</label>
              <input id="ctOrb1" type="color" bind:value={orb1} oninput={livePreview} />
            </div>
            <div class="form-field">
              <label for="ctOrb2">แสงสะท้อน 2</label>
              <input id="ctOrb2" type="color" bind:value={orb2} oninput={livePreview} />
            </div>
            <div class="form-field">
              <label for="ctColBg">พื้นคอลัมน์</label>
              <input id="ctColBg" type="color" bind:value={columnBg} oninput={livePreview} />
            </div>
          </div>

          <div class="form-field">
            <label for="ctAlpha" class="tabular-nums">ความทึบพื้นคอลัมน์ ({columnAlpha}%)</label>
            <input id="ctAlpha" type="range" min="30" max="92" bind:value={columnAlpha} oninput={livePreview} />
          </div>

          <div class="form-field">
            <span class="field-label">ลายพื้นหลัง</span>
            <div class="pattern-pills">
              {#each patterns as p}
                <button
                  type="button"
                  class="pat-pill"
                  class:active={pattern === p.id}
                  onclick={() => { pattern = p.id; livePreview(); }}
                >
                  {p.label}
                </button>
              {/each}
            </div>
          </div>

          <div class="form-field">
            <span class="field-label">โทนสีตัวอักษร</span>
            <div class="pattern-pills">
              <button type="button" class="pat-pill" class:active={tone === 'light'} onclick={() => { tone = 'light'; livePreview(); }}>
                <Icon name="sun" size={13} />
                <span>สว่าง (ตัวเข้ม)</span>
              </button>
              <button type="button" class="pat-pill" class:active={tone === 'dark'} onclick={() => { tone = 'dark'; livePreview(); }}>
                <Icon name="moon" size={13} />
                <span>มืด (ตัวสว่าง)</span>
              </button>
            </div>
          </div>

          <label class="checkbox-row" style="font-size: 0.78rem;">
            <input type="checkbox" bind:checked={isShared} />
            <span>แชร์ธีมนี้เป็นสาธารณะให้ผู้ใช้คนอื่นใช้ได้</span>
          </label>

          <div class="theme-builder-actions">
            <button type="button" class="btn btn-glass" onclick={() => { store.syncBodyTheme(); store.addToast('คืนค่าพรีวิวเดิมแล้ว'); }}>
              คืนค่าเดิม
            </button>
            <button type="submit" class="btn btn-primary">
              <Icon name="check" size={14} />
              <span>บันทึกธีมนี้</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}
