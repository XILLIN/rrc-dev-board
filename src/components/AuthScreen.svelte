<script>
  import { store } from '../lib/store.svelte.js';

  let tab = $state('login');
  let errorMsg = $state('');
  let busy = $state(false);

  // Login fields
  let loginEmail = $state('');
  let loginPass = $state('');

  // Register fields
  let regName = $state('');
  let regEmail = $state('');
  let regPass = $state('');
  let regRole = $state({ roleTag: 'UX/UI', avatarEmoji: '🎨', avatarColor: '#ec4899' });

  const rolePresets = [
    { roleTag: 'UX/UI', avatarEmoji: '🎨', avatarColor: '#ec4899', label: '🎨 UX / UI' },
    { roleTag: 'Backend/SQL', avatarEmoji: '⚙️', avatarColor: '#0ea5e9', label: '⚙️ Backend' },
    { roleTag: '3D/Model', avatarEmoji: '🧊', avatarColor: '#ea580c', label: '🧊 3D / Model' },
    { roleTag: 'Lead/Admin', avatarEmoji: '👑', avatarColor: '#8b5cf6', label: '👑 Admin' }
  ];

  async function onLogin(e) {
    e.preventDefault();
    errorMsg = '';
    busy = true;
    try {
      await store.login(loginEmail.trim(), loginPass);
      loginEmail = '';
      loginPass = '';
    } catch (err) {
      errorMsg = err?.message || 'เข้าสู่ระบบไม่สำเร็จ';
    } finally {
      busy = false;
    }
  }

  async function onRegister(e) {
    e.preventDefault();
    errorMsg = '';
    if (!regName.trim() || !regEmail.trim() || regPass.length < 6) {
      errorMsg = 'กรุณากรอกข้อมูลให้ครบและตั้งรหัสผ่านอย่างน้อย 6 ตัวอักษร';
      return;
    }
    busy = true;
    try {
      await store.register({
        displayName: regName.trim(),
        email: regEmail.trim(),
        password: regPass,
        ...regRole
      });
      regName = '';
      regEmail = '';
      regPass = '';
    } catch (err) {
      errorMsg = err?.message || 'สมัครสมาชิกไม่สำเร็จ';
    } finally {
      busy = false;
    }
  }
</script>

<div class="auth-screen">
  <div class="auth-bg-notes" aria-hidden="true">
    <div class="deco-note note-yellow" style="top:8%; left:7%; --rot:-6deg;">📌 Reruncommu<br />Roadmap</div>
    <div class="deco-note note-pink" style="top:16%; right:9%; --rot:5deg;">🎨 Por<br />UX / UI</div>
    <div class="deco-note note-sky" style="bottom:14%; left:10%; --rot:4deg;">⚙️ Syn<br />Backend &amp; SQL</div>
    <div class="deco-note note-peach" style="bottom:12%; right:11%; --rot:-5deg;">🧊 Moomin<br />3D &amp; Model</div>
  </div>

  <div class="auth-card liquid-glass-strong">
    <div class="auth-brand">
      <div class="brand-note" aria-hidden="true">
        <span class="brand-tape"></span>
        <span>📌</span>
      </div>
      <div>
        <h1 class="auth-title">Reruncommu Studio</h1>
        <p class="auth-subtitle">Svelte 5 · Liquid Glass Post-it Workspace · หลายบอร์ด · สร้างธีมเอง</p>
      </div>
    </div>

    <div class="auth-cloud-banner">
      <span>
        {#if store.cloud.configured}
          🟢 เชื่อมต่อ Supabase Cloud แล้ว {store.cloud.fromEnv ? '(.env)' : ''}
        {:else}
          💾 โหมดบัญชีในเครื่อง (Local) — หรือต่อ Supabase (.env)
        {/if}
      </span>
      <button type="button" class="btn-link" onclick={() => (store.ui.cloudModalOpen = true)}>☁️ ตั้งค่า Cloud</button>
    </div>

    <div class="auth-tabs" role="tablist">
      <button type="button" class="auth-tab" class:active={tab === 'login'} onclick={() => { tab = 'login'; errorMsg = ''; }}>เข้าสู่ระบบ</button>
      <button type="button" class="auth-tab" class:active={tab === 'register'} onclick={() => { tab = 'register'; errorMsg = ''; }}>สมัครสมาชิกใหม่</button>
    </div>

    {#if errorMsg}
      <div class="auth-error">{errorMsg}</div>
    {/if}

    {#if tab === 'login'}
      <form class="auth-form" onsubmit={onLogin}>
        <div class="form-field">
          <label for="loginEmail">อีเมล หรือ ชื่อผู้ใช้</label>
          <input id="loginEmail" type="text" bind:value={loginEmail} placeholder="เช่น por@rrc.dev หรือ por" required autocomplete="username" />
        </div>
        <div class="form-field">
          <label for="loginPass">รหัสผ่าน</label>
          <input id="loginPass" type="password" bind:value={loginPass} placeholder="รหัสผ่านของคุณ" required autocomplete="current-password" />
        </div>
        <button type="submit" class="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'กำลังเข้าสู่ระบบ...' : '🔐 เข้าสู่ระบบ'}
        </button>

        {#if !store.cloud.configured}
          <div class="quick-demo-box">
            <span class="quick-demo-label">เข้าใช้งานด่วน (โหมด Local 1 คลิก):</span>
            <div class="quick-demo-pills">
              <button type="button" class="demo-pill" onclick={() => store.quickDemoLogin('por')}>🎨 Por</button>
              <button type="button" class="demo-pill" onclick={() => store.quickDemoLogin('syn')}>⚙️ Syn</button>
              <button type="button" class="demo-pill" onclick={() => store.quickDemoLogin('moomin')}>🧊 Moomin</button>
            </div>
          </div>
        {/if}
      </form>
    {:else}
      <form class="auth-form" onsubmit={onRegister}>
        <div class="form-field">
          <label for="regName">ชื่อที่แสดงในทีม</label>
          <input id="regName" type="text" bind:value={regName} placeholder="เช่น Por, Syn, Moomin" maxlength="32" required />
        </div>
        <div class="form-field">
          <label>เลือกบทบาท &amp; ไอคอนของคุณ</label>
          <div class="role-preset-grid">
            {#each rolePresets as preset}
              <button
                type="button"
                class="role-preset"
                class:active={regRole.roleTag === preset.roleTag}
                onclick={() => (regRole = { roleTag: preset.roleTag, avatarEmoji: preset.avatarEmoji, avatarColor: preset.avatarColor })}
              >
                {preset.label}
              </button>
            {/each}
          </div>
        </div>
        <div class="form-field">
          <label for="regEmail">อีเมล</label>
          <input id="regEmail" type="email" bind:value={regEmail} placeholder="name@example.com" required autocomplete="email" />
        </div>
        <div class="form-field">
          <label for="regPass">รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)</label>
          <input id="regPass" type="password" bind:value={regPass} placeholder="อย่างน้อย 6 ตัวอักษร" minlength="6" required autocomplete="new-password" />
        </div>
        <button type="submit" class="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'กำลังสร้างบัญชี...' : '✨ สมัครสมาชิก & เริ่มใช้งาน'}
        </button>
      </form>
    {/if}
  </div>
</div>
