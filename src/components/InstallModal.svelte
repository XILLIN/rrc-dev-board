<script>
  import { pwa } from '../lib/pwa.svelte.js';
</script>

{#if pwa.guideOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="modal-backdrop" onclick={(e) => { if (e.target === e.currentTarget) pwa.guideOpen = false; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="ติดตั้งแอพ GlassBoard">
      <div class="small-modal-header">
        <h2>📲 บันทึก GlassBoard เป็นแอพ</h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (pwa.guideOpen = false)}>✕</button>
      </div>

      <div class="small-modal-body">
        <div class="pwa-preview-row">
          <img class="pwa-app-icon" src="./icons/icon-192.png" alt="GlassBoard App Icon" />
          <div>
            <strong>GlassBoard</strong>
            <div style="font-size:0.78rem; opacity:0.75; margin-top:2px;">
              เปิดเต็มจอไร้แถบ URL เหมือนแอพจริง รองรับทั้ง iOS &amp; Android
            </div>
          </div>
        </div>

        {#if pwa.canPromptInstall}
          <button type="button" class="btn btn-primary btn-block" onclick={() => pwa.triggerInstall()}>
            📲 ติดตั้งแอพทันที (1 คลิก)
          </button>
        {:else if pwa.isIOS}
          <div class="pwa-guide-box">
            <div class="pwa-guide-title">🍎 วิธีบันทึกบน iPhone / iPad (Safari)</div>
            <ol class="pwa-steps">
              <li>แตะปุ่ม <strong>แชร์ (Share ⬆️)</strong> ที่แถบด้านล่างของ Safari</li>
              <li>เลื่อนลงแล้วเลือก <strong>เพิ่มไปยังหน้าจอโฮม (Add to Home Screen ➕)</strong></li>
              <li>แตะ <strong>เพิ่ม (Add)</strong> มุมขวาบน — ไอคอนแอพจะปรากฏบนหน้าจอโฮมทันที!</li>
            </ol>
          </div>
        {:else}
          <div class="pwa-guide-box">
            <div class="pwa-guide-title">🤖 Android (Chrome) / 💻 คอมพิวเตอร์</div>
            <ol class="pwa-steps">
              <li>แตะเมนู <strong>⋮</strong> มุมขวาบนของ Chrome (หรือไอคอนติดตั้งบนแถบ URL)</li>
              <li>เลือก <strong>ติดตั้งแอพ (Install app)</strong> หรือ <strong>เพิ่มลงหน้าจอหลัก</strong></li>
              <li>กด <strong>ติดตั้ง (Install)</strong> เพื่อเปิดใช้งานแบบเต็มจอได้ทันที</li>
            </ol>
          </div>
          <div class="pwa-guide-box">
            <div class="pwa-guide-title">🍎 iPhone / iPad (Safari)</div>
            <ol class="pwa-steps">
              <li>เปิดเว็บนี้ใน <strong>Safari</strong> แล้วแตะปุ่ม <strong>แชร์ (⬆️)</strong></li>
              <li>เลือก <strong>เพิ่มไปยังหน้าจอโฮม (Add to Home Screen ➕)</strong> แล้วกด <strong>เพิ่ม</strong></li>
            </ol>
          </div>
        {/if}

        <div class="modal-footer">
          <span></span>
          <button type="button" class="btn btn-glass" onclick={() => (pwa.guideOpen = false)}>เข้าใจแล้ว</button>
        </div>
      </div>
    </div>
  </div>
{/if}
