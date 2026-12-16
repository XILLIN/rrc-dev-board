<script>
  import { store, AVATAR_PRESETS } from '../lib/store.svelte.js';
  import { pwa } from '../lib/pwa.svelte.js';

  let tab = $state('login'); // 'login' | 'register' | 'forgot'
  let errorMsg = $state('');
  let successMsg = $state('');
  let busy = $state(false);
  let showPass = $state(false);

  // Email confirmation resend state
  let pendingConfirmEmail = $state('');
  let resendCooldown = $state(0);
  let resendTimer = null;

  // Login fields
  let loginEmail = $state('');
  let loginPass = $state('');

  // Register fields
  let regName = $state('');
  let regRoleTag = $state('');
  let regEmail = $state('');
  let regPass = $state('');
  let regPassConfirm = $state('');
  let regAvatar = $state(AVATAR_PRESETS[0]);

  // Forgot & Recovery fields
  let forgotEmail = $state('');
  let newPass = $state('');
  let newPassConfirm = $state('');

  $effect(() => {
    if (store.authNotice) {
      errorMsg = store.authNotice;
      store.clearAuthNotice();
    }
  });

  function switchTab(next) {
    tab = next;
    errorMsg = '';
    successMsg = '';
    showPass = false;
  }

  function startResendCooldown() {
    resendCooldown = 60;
    if (resendTimer) clearInterval(resendTimer);
    resendTimer = setInterval(() => {
      resendCooldown -= 1;
      if (resendCooldown <= 0) {
        clearInterval(resendTimer);
        resendTimer = null;
      }
    }, 1000);
  }

  async function onResendConfirm() {
    if (!pendingConfirmEmail || resendCooldown > 0 || busy) return;
    errorMsg = '';
    busy = true;
    try {
      await store.resendConfirmationEmail(pendingConfirmEmail);
      successMsg = `ส่งลิงก์ยืนยันใหม่ไปที่ ${pendingConfirmEmail} แล้ว กรุณาเช็กกล่องจดหมายหรือโฟลเดอร์ Spam`;
      startResendCooldown();
    } catch (err) {
      errorMsg = err?.message || 'ส่งอีเมลยืนยันไม่สำเร็จ';
    } finally {
      busy = false;
    }
  }

  async function onLogin(e) {
    e.preventDefault();
    errorMsg = '';
    successMsg = '';
    const email = loginEmail.trim();
    if (!email || !loginPass) {
      errorMsg = 'กรุณากรอกอีเมลและรหัสผ่าน';
      return;
    }
    busy = true;
    try {
      await store.login(email, loginPass);
      loginEmail = '';
      loginPass = '';
      pendingConfirmEmail = '';
    } catch (err) {
      errorMsg = err?.message || 'เข้าสู่ระบบไม่สำเร็จ';
      if (err?.code === 'email_not_confirmed') {
        pendingConfirmEmail = email;
      }
    } finally {
      busy = false;
    }
  }

  async function onRegister(e) {
    e.preventDefault();
    errorMsg = '';
    successMsg = '';
    const email = regEmail.trim();
    if (!regName.trim() || !email) {
      errorMsg = 'กรุณากรอกชื่อที่แสดงและอีเมลให้ครบถ้วน';
      return;
    }
    if (regPass.length < 6) {
      errorMsg = 'กรุณาตั้งรหัสผ่านอย่างน้อย 6 ตัวอักษร';
      return;
    }
    if (regPass !== regPassConfirm) {
      errorMsg = 'รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง';
      return;
    }

    busy = true;
    try {
      const result = await store.register({
        displayName: regName.trim(),
        email,
        password: regPass,
        roleTag: regRoleTag.trim() || 'Member',
        avatarEmoji: regAvatar.emoji,
        avatarColor: regAvatar.color
      });
      if (result?.needsEmailConfirmation) {
        pendingConfirmEmail = email;
        loginEmail = email;
        regPass = '';
        regPassConfirm = '';
        tab = 'login';
        successMsg = `สมัครสมาชิกสำเร็จ! เราส่งลิงก์ยืนยันไปที่ ${email} แล้ว กรุณากดลิงก์ในอีเมล (เช็กโฟลเดอร์ Spam ด้วย) เพื่อเข้าสู่ระบบ`;
        startResendCooldown();
      } else {
        regName = '';
        regRoleTag = '';
        regEmail = '';
        regPass = '';
        regPassConfirm = '';
      }
    } catch (err) {
      errorMsg = err?.message || 'สมัครสมาชิกไม่สำเร็จ';
    } finally {
      busy = false;
    }
  }

  async function onForgotSubmit(e) {
    e.preventDefault();
    errorMsg = '';
    successMsg = '';
    const email = forgotEmail.trim();
    if (!email) {
      errorMsg = 'กรุณากรอกอีเมลที่ใช้สมัครสมาชิก';
      return;
    }
    busy = true;
    try {
      await store.requestPasswordReset(email);
      successMsg = `ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่ ${email} เรียบร้อยแล้ว กรุณาเช็กกล่องจดหมายของคุณ`;
    } catch (err) {
      errorMsg = err?.message || 'ส่งอีเมลรีเซ็ตรหัสผ่านไม่สำเร็จ';
    } finally {
      busy = false;
    }
  }

  function onGoogleLogin() {
    errorMsg = '';
    busy = true;
    try {
      store.loginWithOAuth('google');
    } catch (err) {
      errorMsg = err?.message || 'ไม่สามารถเชื่อมต่อ Google OAuth ได้';
      busy = false;
    }
  }

  async function onRecoverySubmit(e) {
    e.preventDefault();
    errorMsg = '';
    if (newPass.length < 6) {
      errorMsg = 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร';
      return;
    }
    if (newPass !== newPassConfirm) {
      errorMsg = 'รหัสผ่านทั้งสองช่องไม่ตรงกัน';
      return;
    }
    busy = true;
    try {
      await store.completePasswordReset(newPass);
      newPass = '';
      newPassConfirm = '';
    } catch (err) {
      errorMsg = err?.message || 'ตั้งรหัสผ่านใหม่ไม่สำเร็จ';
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
        <p class="auth-subtitle">Liquid Glass Post-it Workspace · หลายบอร์ด · ซิงค์ทีมอัตโนมัติ</p>
      </div>
    </div>

    {#if store.pendingInviteCode}
      <div class="invite-pending-banner">
        🔑 เข้าสู่ระบบหรือสมัครสมาชิกเพื่อเข้าร่วมบอร์ด <strong>{store.pendingInviteCode}</strong>
      </div>
    {/if}

    {#if store.authRecoveryMode}
      <div class="auth-section-title">🔐 ตั้งรหัสผ่านใหม่</div>

      {#if errorMsg}
        <div class="auth-error" role="alert">{errorMsg}</div>
      {/if}

      <form class="auth-form" onsubmit={onRecoverySubmit}>
        <div class="form-field">
          <label for="newPassInp">รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)</label>
          <div class="password-input-wrap">
            <input
              id="newPassInp"
              type={showPass ? 'text' : 'password'}
              bind:value={newPass}
              placeholder="ตั้งรหัสผ่านใหม่"
              minlength="6"
              required
              autocomplete="new-password"
            />
            <button
              type="button"
              class="pass-toggle-btn"
              aria-label={showPass ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
              onclick={() => (showPass = !showPass)}
            >
              {showPass ? '🙈' : '👁️'}
            </button>
          </div>
        </div>
        <div class="form-field">
          <label for="newPassConfirmInp">ยืนยันรหัสผ่านใหม่</label>
          <input
            id="newPassConfirmInp"
            type={showPass ? 'text' : 'password'}
            bind:value={newPassConfirm}
            placeholder="พิมพ์รหัสผ่านใหม่อีกครั้ง"
            minlength="6"
            required
            autocomplete="new-password"
          />
        </div>
        <button type="submit" class="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'กำลังบันทึก...' : '✅ บันทึกรหัสผ่านใหม่ & เข้าใช้งาน'}
        </button>
        <button type="button" class="btn btn-glass btn-block" onclick={() => store.cancelPasswordReset()}>
          ยกเลิก
        </button>
      </form>
    {:else}
      {#if tab !== 'forgot'}
        <div class="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            class="auth-tab"
            class:active={tab === 'login'}
            onclick={() => switchTab('login')}
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'register'}
            class="auth-tab"
            class:active={tab === 'register'}
            onclick={() => switchTab('register')}
          >
            สมัครสมาชิกใหม่
          </button>
        </div>
      {/if}

      {#if successMsg}
        <div class="auth-success" role="status">{successMsg}</div>
      {/if}

      {#if errorMsg}
        <div class="auth-error" role="alert">{errorMsg}</div>
      {/if}

      {#if pendingConfirmEmail && store.cloud.configured}
        <div class="auth-resend-bar">
          <span>ยังไม่ได้รับอีเมลยืนยัน?</span>
          <button
            type="button"
            class="btn-link"
            disabled={resendCooldown > 0 || busy}
            onclick={onResendConfirm}
          >
            {resendCooldown > 0 ? `ส่งอีกครั้งได้ใน ${resendCooldown} วิ` : '📧 ส่งอีเมลยืนยันอีกครั้ง'}
          </button>
        </div>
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
            <div class="label-row">
              <label for="loginPass">รหัสผ่าน</label>
              {#if store.cloud.configured}
                <button
                  type="button"
                  class="btn-link"
                  onclick={() => { forgotEmail = loginEmail; switchTab('forgot'); }}
                >
                  ลืมรหัสผ่าน?
                </button>
              {/if}
            </div>
            <div class="password-input-wrap">
              <input
                id="loginPass"
                type={showPass ? 'text' : 'password'}
                bind:value={loginPass}
                placeholder="รหัสผ่านของคุณ"
                required
                autocomplete="current-password"
              />
              <button
                type="button"
                class="pass-toggle-btn"
                aria-label={showPass ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                onclick={() => (showPass = !showPass)}
              >
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'กำลังเข้าสู่ระบบ...' : '🔐 เข้าสู่ระบบ'}
          </button>
        </form>
      {:else if tab === 'register'}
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

          <div class="form-grid">
            <div class="form-field">
              <label for="regPass">รหัสผ่าน (≥ 6 ตัว)</label>
              <div class="password-input-wrap">
                <input
                  id="regPass"
                  type={showPass ? 'text' : 'password'}
                  bind:value={regPass}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  minlength="6"
                  required
                  autocomplete="new-password"
                />
                <button
                  type="button"
                  class="pass-toggle-btn"
                  aria-label={showPass ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                  onclick={() => (showPass = !showPass)}
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <div class="form-field">
              <label for="regPassConfirm">ยืนยันรหัสผ่าน</label>
              <input
                id="regPassConfirm"
                type={showPass ? 'text' : 'password'}
                bind:value={regPassConfirm}
                placeholder="พิมพ์อีกครั้ง"
                minlength="6"
                required
                autocomplete="new-password"
              />
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'กำลังสร้างบัญชี...' : '✨ สมัครสมาชิก & เริ่มใช้งาน'}
          </button>
        </form>
      {:else}
        <form class="auth-form" onsubmit={onForgotSubmit}>
          <div class="auth-section-title">🔑 รีเซ็ตรหัสผ่าน</div>
          <p class="sync-hint">กรอกอีเมลที่ใช้สมัครสมาชิก ระบบจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้ทางอีเมล</p>
          <div class="form-field">
            <label for="forgotEmail">อีเมล</label>
            <input
              id="forgotEmail"
              type="email"
              bind:value={forgotEmail}
              placeholder="name@example.com"
              required
              autocomplete="email"
            />
          </div>
          <button type="submit" class="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'กำลังส่งอีเมล...' : '📧 ส่งลิงก์รีเซ็ตรหัสผ่าน'}
          </button>
          <button type="button" class="btn btn-glass btn-block" onclick={() => switchTab('login')}>
            ← กลับไปหน้าเข้าสู่ระบบ
          </button>
        </form>
      {/if}

      {#if tab !== 'forgot' && store.cloud.configured}
        <div class="auth-divider"><span>หรือ</span></div>
        <button
          type="button"
          class="btn btn-oauth btn-block"
          disabled={busy}
          onclick={onGoogleLogin}
        >
          <svg class="oauth-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z" />
            <path fill="#FBBC05" d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29V6.61H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1z" />
            <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z" />
          </svg>
          <span>ดำเนินการต่อด้วย Google</span>
        </button>
      {/if}
    {/if}

    <div class="auth-mode-footer">
      <span class="auth-mode-dot" class:online={store.cloud.configured}></span>
      <span>{store.cloud.configured ? 'เชื่อมต่อฐานข้อมูล Cloud พร้อมใช้งาน' : 'โหมด Local (เก็บข้อมูลบนอุปกรณ์นี้)'}</span>
      {#if pwa.showInstallButton}
        <span>·</span>
        <button type="button" class="btn-link" onclick={() => pwa.triggerInstall()}>📲 บันทึกเป็นแอพ</button>
      {/if}
    </div>
  </div>
</div>
