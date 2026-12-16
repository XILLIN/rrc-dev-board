<script>
  import { store } from '../lib/store.svelte.js';

  let name = $state('');
  let emoji = $state('💧');
  let bg1 = $state('#101730');
  let bg2 = $state('#241646');
  let orb1 = $state('#3b82f6');
  let orb2 = $state('#ec4899');
  let accent = $state('#38bdf8');
  let columnBg = $state('#161b2e');
  let columnAlpha = $state(56);
  let pattern = $state('dots');
  let tone = $state('dark');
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
    emoji = '💧';
    bg1 = current.config.bg1 || '#dce8ff';
    bg2 = current.config.bg2 || bg1;
    orb1 = current.config.orb1 || current.config.accent || '#60a5fa';
    orb2 = current.config.orb2 || '#f472b6';
    accent = current.config.accent || '#007aff';
    columnBg = current.config.columnBg || '#ffffff';
    columnAlpha = Math.round((current.config.columnAlpha ?? 0.56) * 100);
    pattern = current.config.pattern || 'none';
    tone = current.config.tone || 'light';
    isShared = false;
  });

  function buildConfig() {
    return {
      emoji: emoji.trim() || '🎨',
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

  async function onSaveTheme(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await store.saveCustomTheme({
      name: name.trim(),
      emoji: emoji.trim() || '🎨',
      config: buildConfig(),
      isShared
    });
    name = '';
    isShared = false;
  }
</script>

{#if store.ui.themeStudioOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="drawer-backdrop" onclick={(e) => { if (e.target === e.currentTarget) close(); }}>
    <div class="theme-drawer liquid-glass-strong" role="dialog" aria-modal="true" aria-label="Theme Studio">
      <div class="theme-drawer-header">
        <div>
          <h2>🎨 Theme Studio</h2>
          <p class="drawer-sub">เลือกธีม Liquid Glass หรือออกแบบธีมใหม่เห็นผลสดทันที!</p>
        </div>
        <button type="button" class="icon-btn" aria-label="ปิด Theme Studio" onclick={close}>✕</button>
      </div>

      <div class="theme-drawer-body">
        <div class="drawer-section">
          <div class="drawer-section-title">ธีมสำเร็จรูป &amp; ธีมที่บันทึกไว้</div>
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
                  <span>{t.emoji || '🎨'} {t.name}</span>
                  {#if canDelete}
                    <button
                      type="button"
                      class="theme-delete-btn"
                      title="ลบธีมนี้"
                      aria-label="ลบธีม {t.name}"
                      onclick={(e) => {
                        e.stopPropagation();
                        if (confirm(`ลบธีม "${t.name}" ใช่ไหม?`)) store.deleteCustomTheme(t.id);
                      }}
                    >
                      ✕
                    </button>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        </div>

        <form class="drawer-section theme-builder-box" onsubmit={onSaveTheme}>
          <div class="drawer-section-title">✨ สร้างธีมใหม่ (Live Preview)</div>

          <div class="form-grid">
            <div class="form-field">
              <label for="ctName">ชื่อธีม</label>
              <input id="ctName" type="text" bind:value={name} placeholder="เช่น Cyber Glass..." required maxlength="28" />
            </div>
            <div class="form-field">
              <label for="ctEmoji">ไอคอน</label>
              <input id="ctEmoji" type="text" bind:value={emoji} maxlength="4" />
            </div>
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
              <label for="ctAcc">สี Accent</label>
              <input id="ctAcc" type="color" bind:value={accent} oninput={livePreview} />
            </div>
          </div>

          <div class="form-grid three-col">
            <div class="form-field">
              <label for="ctOrb1">แสง Orb 1</label>
              <input id="ctOrb1" type="color" bind:value={orb1} oninput={livePreview} />
            </div>
            <div class="form-field">
              <label for="ctOrb2">แสง Orb 2</label>
              <input id="ctOrb2" type="color" bind:value={orb2} oninput={livePreview} />
            </div>
            <div class="form-field">
              <label for="ctColBg">สีคอลัมน์</label>
              <input id="ctColBg" type="color" bind:value={columnBg} oninput={livePreview} />
            </div>
          </div>

          <div class="form-field">
            <label for="ctAlpha">ความทึบกระจกคอลัมน์ ({columnAlpha}%)</label>
            <input id="ctAlpha" type="range" min="20" max="90" bind:value={columnAlpha} oninput={livePreview} />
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
                ☀️ สว่าง (ตัวเข้ม)
              </button>
              <button type="button" class="pat-pill" class:active={tone === 'dark'} onclick={() => { tone = 'dark'; livePreview(); }}>
                🌙 มืด (ตัวสว่าง)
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
            <button type="submit" class="btn btn-primary">💾 บันทึกธีมนี้</button>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}
