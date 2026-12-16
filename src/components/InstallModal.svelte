<script>
  import { pwa } from '../lib/pwa.svelte.js';
  import Icon from './Icon.svelte';
</script>

{#if pwa.guideOpen}
  <div class="modal-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) pwa.guideOpen = false; }}>
    <div class="glass-modal liquid-glass-strong" role="dialog" aria-modal="true" aria-label="ติดตั้งแอพ GlassBoard">
      <div class="small-modal-header">
        <h2>
          <Icon name="smartphone" size={18} />
          <span>ติดตั้ง GlassBoard เป็นแอพ</span>
        </h2>
        <button type="button" class="icon-btn" aria-label="ปิด" onclick={() => (pwa.guideOpen = false)}>
          <Icon name="x" size={16} />
        </button>
      </div>

      <div class="small-modal-body">
        <div class="pwa-preview-row">
          <img class="pwa-app-icon" src="./icons/icon-192.png" alt="GlassBoard App Icon" />
          <div>
            <strong>GlassBoard</strong>
            <div style="font-size:0.79rem; color: var(--text-muted); margin-top:2px;">
              เปิดใช้งานเต็มจอไร้แถบ URL รองรับทั้ง iPad, iPhone, Android และคอมพิวเตอร์
            </div>
          </div>
        </div>

        {#if pwa.canPromptInstall}
          <button type="button" class="btn btn-primary btn-block" onclick={() => pwa.triggerInstall()}>
            <Icon name="download" size={16} />
            <span>ติดตั้งแอพทันที</span>
          </button>
        {:else if pwa.isIOS}
          <div class="pwa-guide-box">
            <div class="pwa-guide-title">วิธีติดตั้งบน iPhone / iPad (Safari)</div>
            <ol class="pwa-steps">
              <li>แตะปุ่ม <strong>แชร์ (Share)</strong> ที่แถบเครื่องมือของ Safari</li>
              <li>เลื่อนลงแล้วเลือก <strong>เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)</strong></li>
              <li>แตะ <strong>เพิ่ม (Add)</strong> มุมขวาบนเพื่อวางไอคอนบนหน้าจอโฮม</li>
            </ol>
          </div>
        {:else}
          <div class="pwa-guide-box">
            <div class="pwa-guide-title">Android (Chrome) และคอมพิวเตอร์</div>
            <ol class="pwa-steps">
              <li>แตะเมนูมุมขวาบนของ Chrome หรือไอคอนติดตั้งบนแถบที่อยู่</li>
              <li>เลือก <strong>ติดตั้งแอพ (Install app)</strong> หรือ <strong>เพิ่มลงหน้าจอหลัก</strong></li>
              <li>กดยืนยันเพื่อเปิดใช้งานแบบเต็มจอได้ทันที</li>
            </ol>
          </div>
          <div class="pwa-guide-box">
            <div class="pwa-guide-title">iPhone / iPad (Safari)</div>
            <ol class="pwa-steps">
              <li>เปิดเว็บนี้ใน <strong>Safari</strong> แล้วแตะปุ่ม <strong>แชร์ (Share)</strong></li>
              <li>เลือก <strong>เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)</strong> แล้วกด <strong>เพิ่ม</strong></li>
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
