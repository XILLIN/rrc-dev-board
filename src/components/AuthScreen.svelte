<script>
  import { store, AVATAR_PRESETS, ROLE_PRESETS } from '../lib/store.svelte.js';
  import { pwa } from '../lib/pwa.svelte.js';
  import Icon from './Icon.svelte';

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
  let regRolePreset = $state('student');
  let regCustomRole = $state('');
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

  function resolvedRegisterRole() {
    if (regRolePreset === 'member') {
      return regCustomRole.trim() || 'สมาชิกทีม';
    }
    const found = ROLE_PRESETS.find((r) => r.id === regRolePreset);
    return found ? found.label : 'นักศึกษา';
  }

  async function onResendConfirm() {
    if (!pendingConfirmEmail || resendCooldown > 0 || busy) return;
    errorMsg = '';
    busy = true;
    try {
      await store.resendConfirmationEmail(pendingConfirmEmail);
      successMsg = `ส่งลิงก์ยืนยันใหม่ไปที่ ${pendingConfirmEmail} แล้ว กรุณาตรวจสอบกล่องจดหมายหรือโฟลเดอร์สแปม`;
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
      errorMsg = 'กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน';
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
        roleTag: resolvedRegisterRole(),
        avatarEmoji: regName.trim().slice(0, 2).toUpperCase(),
        avatarColor: regAvatar.color
      });
      if (result?.needsEmailConfirmation) {
        pendingConfirmEmail = email;
        loginEmail = email;
        regPass = '';
        regPassConfirm = '';
        tab = 'login';
        successMsg = `สมัครสมาชิกสำเร็จ ส่งลิงก์ยืนยันไปที่ ${email} แล้ว กรุณากดยืนยันในอีเมลก่อนเข้าสู่ระบบ`;
        startResendCooldown();
      } else {
        regName = '';
        regCustomRole = '';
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
      successMsg = `ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่ ${email} เรียบร้อยแล้ว กรุณาตรวจสอบกล่องจดหมายของคุณ`;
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
  <div class="auth-card liquid-glass-strong">
    <div class="auth-brand">
      <div class="brand-mark" aria-hidden="true">
        <Icon name="layers" size={21} strokeWidth={2} />
      </div>
      <div>
        <h1 class="auth-title">GlassBoard</h1>
        <p class="auth-subtitle">บอร์ดห้องเรียนและงานกลุ่ม สำหรับอาจารย์และนักศึกษา</p>
      </div>
    </div>

    {#if store.pendingInviteCode}
      <div class="invite-pending-banner">
        <Icon name="key" size={16} />
        <span>เข้าสู่ระบบหรือสมัครสมาชิกเพื่อเข้าร่วมห้องเรียนรหัส <strong class="tabular-nums">{store.pendingInviteCode}</strong></span>
      </div>
    {/if}

    {#if store.authRecoveryMode}
      <div class="auth-section-title">
        <Icon name="lock" size={18} />
        <span>ตั้งรหัสผ่านใหม่</span>
      </div>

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
              <Icon name={showPass ? 'eyeOff' : 'eye'} size={16} />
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
          <Icon name="check" size={16} />
          <span>{busy ? 'กำลังบันทึก...' : 'บันทึกรหัสผ่านใหม่และเข้าใช้งาน'}</span>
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
            <Icon name="mail" size={14} />
            <span>{resendCooldown > 0 ? `ส่งอีกครั้งใน ${resendCooldown} วิ` : 'ส่งอีเมลยืนยันอีกครั้ง'}</span>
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
              placeholder="name@university.ac.th"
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
                placeholder="กรอกรหัสผ่านของคุณ"
                required
                autocomplete="current-password"
              />
              <button
                type="button"
                class="pass-toggle-btn"
                aria-label={showPass ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                onclick={() => (showPass = !showPass)}
              >
                <Icon name={showPass ? 'eyeOff' : 'eye'} size={16} />
              </button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block" disabled={busy}>
            <span>{busy ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}</span>
          </button>
        </form>
      {:else if tab === 'register'}
        <form class="auth-form" onsubmit={onRegister}>
          <div class="form-field">
            <label for="regName">ชื่อที่แสดงในห้องเรียน</label>
            <input
              id="regName"
              type="text"
              bind:value={regName}
              placeholder="เช่น อ.สมชาย หรือ นศ.ณัฐพล (รหัส 6601...)"
              maxlength="32"
              required
            />
          </div>

          <div class="form-field">
            <span class="field-label">บทบาทของคุณ</span>
            <div class="role-preset-grid">
              {#each ROLE_PRESETS as r (r.id)}
                <button
                  type="button"
                  class="role-preset-btn"
                  class:active={regRolePreset === r.id}
                  onclick={() => (regRolePreset = r.id)}
                >
                  <Icon name={r.isInstructor ? 'graduationCap' : r.id === 'student' ? 'bookOpen' : 'user'} size={15} />
                  <span>{r.label}</span>
                </button>
              {/each}
            </div>
          </div>

          {#if regRolePreset === 'member'}
            <div class="form-field">
              <label for="regCustomRole">ระบุตำแหน่งหรือกลุ่ม</label>
              <input
                id="regCustomRole"
                type="text"
                bind:value={regCustomRole}
                placeholder="เช่น กลุ่ม 3, Developer, Designer"
                maxlength="28"
              />
            </div>
          {/if}

          <div class="form-field">
            <span class="field-label">สีประจำตัว</span>
            <div class="avatar-preset-row">
              {#each AVATAR_PRESETS as av (av.color)}
                <button
                  type="button"
                  class="avatar-color-dot"
                  class:active={regAvatar.color === av.color}
                  style="--av-color: {av.color}"
                  aria-label="เลือกสี {av.label}"
                  onclick={() => (regAvatar = av)}
                >
                  {#if regAvatar.color === av.color}
                    <Icon name="check" size={14} strokeWidth={2.4} />
                  {/if}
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
              placeholder="name@university.ac.th"
              required
              autocomplete="email"
            />
          </div>

          <div class="form-grid">
            <div class="form-field">
              <label for="regPass">รหัสผ่าน (อย่างน้อย 6 ตัว)</label>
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
                  <Icon name={showPass ? 'eyeOff' : 'eye'} size={16} />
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
            <span>{busy ? 'กำลังสร้างบัญชี...' : 'สมัครสมาชิกและเริ่มใช้งาน'}</span>
          </button>
        </form>
      {:else}
        <form class="auth-form" onsubmit={onForgotSubmit}>
          <div class="auth-section-title">
            <Icon name="key" size={18} />
            <span>รีเซ็ตรหัสผ่าน</span>
          </div>
          <p class="sync-hint">กรอกอีเมลที่ใช้สมัครสมาชิก ระบบจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้ทางอีเมล</p>
          <div class="form-field">
            <label for="forgotEmail">อีเมล</label>
            <input
              id="forgotEmail"
              type="email"
              bind:value={forgotEmail}
              placeholder="name@university.ac.th"
              required
              autocomplete="email"
            />
          </div>
          <button type="submit" class="btn btn-primary btn-block" disabled={busy}>
            <Icon name="mail" size={15} />
            <span>{busy ? 'กำลังส่งอีเมล...' : 'ส่งลิงก์รีเซ็ตรหัสผ่าน'}</span>
          </button>
          <button type="button" class="btn btn-glass btn-block" onclick={() => switchTab('login')}>
            <Icon name="arrowLeft" size={15} />
            <span>กลับไปหน้าเข้าสู่ระบบ</span>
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
      <span class="auth-mode-status">
        <span class="auth-mode-dot" class:online={store.cloud.configured}></span>
        <span>{store.cloud.configured ? 'ซิงค์ห้องเรียนผ่าน Cloud พร้อมใช้งาน' : 'โหมด Local (บันทึกบนอุปกรณ์นี้)'}</span>
      </span>
      {#if pwa.showInstallButton}
        <button type="button" class="btn-link" onclick={() => pwa.triggerInstall()}>
          <Icon name="smartphone" size={13} />
          <span>ติดตั้งเป็นแอพ</span>
        </button>
      {/if}
    </div>
  </div>
</div>
