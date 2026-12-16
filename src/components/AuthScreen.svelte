<script>
  import { store, AVATAR_PRESETS } from '../lib/store.svelte.js';

  let tab = $state('login');
  let errorMsg = $state('');
  let busy = $state(false);

  // Login fields
  let loginEmail = $state('');
  let loginPass = $state('');

  // Register fields
  let regName = $state('');
  let regRoleTag = $state('');
  let regEmail = $state('');
  let regPass = $state('');
  let regAvatar = $state(AVATAR_PRESETS[0]);

  async function onLogin(e) {
    e.preventDefault();
    errorMsg = '';
    if (!loginEmail.trim() || !loginPass) {
      errorMsg = 'กรุณากรอกอีเมลและรหัสผ่าน';
      return;
    }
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
        roleTag: regRoleTag.trim() || 'Member',
        avatarEmoji: regAvatar.emoji,
        avatarColor: regAvatar.color
      });
      regName = '';
      regRoleTag = '';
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
    <div class="deco-note note-yellow" style="top:8%; left:7%; --rot:-6deg;">📌 Ideas &amp;<br />Backlog</div>
    <div class="deco-note note-pink" style="top:16%; right:9%; --rot:5deg;">✨ In Progress<br />Sprint Tasks</div>
    <div class="deco-note note-sky" style="bottom:14%; left:10%; --rot:4deg;">🧪 Review &amp;<br />Feedback</div>
    <div class="deco-note note-mint" style="bottom:12%; right:11%; --rot:-5deg;">✅ Done!<br />Ready to Ship</div>
  </div>

  <div class="auth-card liquid-glass-strong">
    <div class="auth-brand">
      <div class="brand-note" aria-hidden="true">
        <span class="brand-tape"></span>
        <span>📌</span>
      </div>
      <div>
        <h1 class="auth-title">GlassBoard</h1>
        <p class="auth-subtitle">Liquid Glass Post-it Workspace · หลายบอร์ด · ซิงค์ทีมเรียลไทม์</p>
      </div>
    </div>

    {#if store.pendingInviteCode}
      <div class="invite-pending-banner">
        🔑 เข้าสู่ระบบหรือสมัครสมาชิกเพื่อเข้าร่วมบอร์ด <strong>{store.pendingInviteCode}</strong>
      </div>
    {/if}

    <div class="auth-tabs" role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={tab === 'login'}
        class="auth-tab"
        class:active={tab === 'login'}
        onclick={() => { tab = 'login'; errorMsg = ''; }}
      >
        เข้าสู่ระบบ
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={tab === 'register'}
        class="auth-tab"
        class:active={tab === 'register'}
        onclick={() => { tab = 'register'; errorMsg = ''; }}
      >
        สมัครสมาชิกใหม่
      </button>
    </div>

    {#if errorMsg}
      <div class="auth-error" role="alert">{errorMsg}</div>
    {/if}

    {#if tab === 'login'}
      <form class="auth-form" onsubmit={onLogin}>
        <div class="form-field">
          <label for="loginEmail">อีเมล</label>
          <input
            id="loginEmail"
            type="email"
            bind:value={loginEmail}
            placeholder="name@example.com"
            required
            autocomplete="username"
          />
        </div>
        <div class="form-field">
          <label for="loginPass">รหัสผ่าน</label>
          <input
            id="loginPass"
            type="password"
            bind:value={loginPass}
            placeholder="รหัสผ่านของคุณ"
            required
            autocomplete="current-password"
          />
        </div>
        <button type="submit" class="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'กำลังเข้าสู่ระบบ...' : '🔐 เข้าสู่ระบบ'}
        </button>
      </form>
    {:else}
      <form class="auth-form" onsubmit={onRegister}>
        <div class="form-grid">
          <div class="form-field">
            <label for="regName">ชื่อที่แสดง</label>
            <input
              id="regName"
              type="text"
              bind:value={regName}
              placeholder="เช่น Alex, Mind..."
              maxlength="32"
              required
            />
          </div>
          <div class="form-field">
            <label for="regRoleTag">ตำแหน่ง / บทบาท</label>
            <input
              id="regRoleTag"
              type="text"
              bind:value={regRoleTag}
              placeholder="เช่น Developer, Designer"
              maxlength="28"
            />
          </div>
        </div>

        <div class="form-field">
          <span class="field-label">เลือกไอคอนโปรไฟล์</span>
          <div class="avatar-preset-row">
            {#each AVATAR_PRESETS as av (av.emoji)}
              <button
                type="button"
                class="avatar-preset-btn"
                class:active={regAvatar.emoji === av.emoji && regAvatar.color === av.color}
                style="--av-color: {av.color}"
                aria-label="เลือกไอคอน {av.emoji}"
                onclick={() => (regAvatar = av)}
              >
                {av.emoji}
              </button>
            {/each}
          </div>
        </div>

        <div class="form-field">
          <label for="regEmail">อีเมล</label>
          <input
            id="regEmail"
            type="email"
            bind:value={regEmail}
            placeholder="name@example.com"
            required
            autocomplete="email"
          />
        </div>
        <div class="form-field">
          <label for="regPass">รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)</label>
          <input
            id="regPass"
            type="password"
            bind:value={regPass}
            placeholder="อย่างน้อย 6 ตัวอักษร"
            minlength="6"
            required
            autocomplete="new-password"
          />
        </div>
        <button type="submit" class="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'กำลังสร้างบัญชี...' : '✨ สมัครสมาชิก & เริ่มใช้งาน'}
        </button>
      </form>
    {/if}
  </div>
</div>
