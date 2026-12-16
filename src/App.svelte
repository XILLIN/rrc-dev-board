<script>
  import { onMount } from 'svelte';
  import { store, BOARD_TEMPLATES } from './lib/store.svelte.js';
  import { pwa } from './lib/pwa.svelte.js';
  import AuthScreen from './components/AuthScreen.svelte';
  import Sidebar from './components/Sidebar.svelte';
  import Topbar from './components/Topbar.svelte';
  import KanbanBoard from './components/KanbanBoard.svelte';
  import CardModal from './components/CardModal.svelte';
  import ThemeStudio from './components/ThemeStudio.svelte';
  import BoardModals from './components/BoardModals.svelte';
  import InstallModal from './components/InstallModal.svelte';

  onMount(() => {
    pwa.init();
    store.bootstrap();
  });

  function onKeydown(e) {
    if (e.key === 'Escape') {
      store.ui.cardModal.open = false;
      store.ui.boardModal = { open: false, editBoardId: null };
      store.ui.joinModalOpen = false;
      store.ui.membersModalOpen = false;
      if (store.ui.themeStudioOpen) {
        store.ui.themeStudioOpen = false;
        store.syncBodyTheme();
      }
      store.ui.columnModal.open = false;
      store.ui.activityModalOpen = false;
      store.ui.profileModalOpen = false;
      pwa.guideOpen = false;
    }
  }

  function openSidebar() {
    if (window.innerWidth <= 960) {
      store.mobileSidebarOpen = true;
    } else {
      store.workspace.sidebarCollapsed = false;
      store.savePrefs();
    }
  }

  $effect(() => {
    document.body.classList.toggle('compact-mode', Boolean(store.workspace.compactMode));
  });
</script>

<svelte:window onkeydown={onKeydown} />

<!-- Ambient Liquid Glass Refraction Orbs -->
<div class="ambient-orbs" aria-hidden="true">
  <div class="orb orb-1"></div>
  <div class="orb orb-2"></div>
  <div class="orb orb-3"></div>
</div>

{#if !store.ready}
  <div class="boot-screen">
    <div class="boot-pill liquid-glass-strong">
      <span>📌</span> กำลังโหลด GlassBoard...
    </div>
  </div>
{:else if !store.currentUser || store.authRecoveryMode}
  <AuthScreen />
{:else}
  <div
    class="app-shell"
    class:sidebar-collapsed={store.workspace.sidebarCollapsed}
    class:sidebar-mobile-open={store.mobileSidebarOpen}
  >
    {#if store.mobileSidebarOpen}
      <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
      <div class="sidebar-overlay" onclick={() => (store.mobileSidebarOpen = false)}></div>
    {/if}

    <Sidebar />

    <div class="app-main">
      {#if store.activeBoard}
        <Topbar />
        <KanbanBoard />
      {:else}
        <div class="welcome-hub">
          <div class="welcome-topbar">
            <button
              type="button"
              class="btn btn-glass btn-icon-sq"
              title="เปิดแถบด้านข้าง"
              aria-label="เปิดแถบด้านข้าง"
              onclick={openSidebar}
            >
              ☰
            </button>
          </div>

          <div class="welcome-card liquid-glass-strong">
            <div class="welcome-avatar" style="background: {store.currentUser.avatarColor || 'var(--accent-primary)'}">
              {#if store.currentUser.avatarUrl}
                <img src={store.currentUser.avatarUrl} alt={store.currentUser.displayName} referrerpolicy="no-referrer" />
              {:else}
                {store.currentUser.avatarEmoji || '✨'}
              {/if}
            </div>
            <h1 class="welcome-title">ยินดีต้อนรับ, {store.currentUser.displayName}!</h1>
            <p class="welcome-subtitle">
              เริ่มต้นสร้างบอร์ด Post-it แรกของคุณ หรือเข้าร่วมบอร์ดของทีมด้วยรหัสเชิญได้เลย
            </p>

            <div class="welcome-actions">
              <button
                type="button"
                class="btn btn-primary"
                onclick={() => (store.ui.boardModal = { open: true, editBoardId: null })}
              >
                ＋ สร้างบอร์ดแรกของคุณ
              </button>
              <button
                type="button"
                class="btn btn-glass"
                onclick={() => (store.ui.joinModalOpen = true)}
              >
                🔑 เข้าร่วมบอร์ดด้วยรหัสเชิญ
              </button>
            </div>

            <div class="welcome-templates-section">
              <div class="welcome-templates-label">หรือเลือกเริ่มจากเทมเพลตสำเร็จรูป</div>
              <div class="welcome-templates">
                {#each Object.entries(BOARD_TEMPLATES) as [key, tpl] (key)}
                  <button
                    type="button"
                    class="welcome-tpl-card"
                    onclick={() => (store.ui.boardModal = { open: true, editBoardId: null, defaultTemplate: key })}
                  >
                    <div class="welcome-tpl-emojis">
                      {#each tpl.columns.slice(0, 4) as c}
                        <span>{c.emoji}</span>
                      {/each}
                    </div>
                    <strong>{tpl.name}</strong>
                    <small>{tpl.description}</small>
                  </button>
                {/each}
              </div>
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>

  <CardModal />
  <ThemeStudio />
{/if}

<BoardModals />
<InstallModal />

<div class="toast-container" aria-live="polite">
  {#each store.toasts as t (t.id)}
    <div class="toast">{t.message}</div>
  {/each}
</div>
