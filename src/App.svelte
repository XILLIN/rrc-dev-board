<script>
  import { onMount } from 'svelte';
  import { store, BOARD_TEMPLATES, isInstructorRole, getAvatarInitials } from './lib/store.svelte.js';
  import { pwa } from './lib/pwa.svelte.js';
  import Icon from './components/Icon.svelte';
  import AuthScreen from './components/AuthScreen.svelte';
  import Sidebar from './components/Sidebar.svelte';
  import Topbar from './components/Topbar.svelte';
  import KanbanBoard from './components/KanbanBoard.svelte';
  import CardModal from './components/CardModal.svelte';
  import ThemeStudio from './components/ThemeStudio.svelte';
  import BoardModals from './components/BoardModals.svelte';
  import ClassroomOverlays from './components/ClassroomOverlays.svelte';
  import InstallModal from './components/InstallModal.svelte';

  const featuredTemplates = [
    'classroom_brainstorm',
    'classroom_lab',
    'classroom_qa',
    'kanban'
  ];

  const userIsInstructor = $derived(isInstructorRole(store.currentUser?.roleTag));

  onMount(() => {
    pwa.init();
    store.bootstrap();
  });

  function anyModalOpen() {
    return (
      Boolean(store.ui.lightboxImage) ||
      store.ui.confirmDialog.open ||
      store.ui.codeOverlayOpen ||
      store.ui.spotlight.open ||
      store.ui.summaryModalOpen ||
      store.ui.cardModal.open ||
      store.ui.boardModal.open ||
      store.ui.joinModalOpen ||
      store.ui.membersModalOpen ||
      store.ui.themeStudioOpen ||
      store.ui.columnModal.open ||
      store.ui.activityModalOpen ||
      store.ui.profileModalOpen ||
      pwa.guideOpen
    );
  }

  function onKeydown(e) {
    if (e.key === 'Escape') {
      if (store.ui.lightboxImage) {
        store.ui.lightboxImage = '';
        return;
      }
      if (store.ui.confirmDialog.open) {
        store.resolveConfirm(false);
        return;
      }
      if (store.ui.spotlight.open) {
        store.closeSpotlight();
        return;
      }
      if (store.ui.codeOverlayOpen) {
        store.ui.codeOverlayOpen = false;
        return;
      }
      if (store.ui.summaryModalOpen) {
        store.ui.summaryModalOpen = false;
        return;
      }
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
      return;
    }

    if (!store.activeBoard || anyModalOpen()) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === '/') {
      e.preventDefault();
      document.getElementById('boardSearchInput')?.focus();
    } else if ((e.key === 'n' || e.key === 'N') && store.canEditActiveBoard) {
      e.preventDefault();
      store.ui.cardModal = { open: true, cardId: null, mode: 'create', defaultColId: null };
    } else if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      store.toggleProjectorMode();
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

  $effect(() => {
    document.body.classList.toggle('projector-mode', Boolean(store.workspace.projectorMode));
  });

  $effect(() => {
    void store.activeClassroom.timer.running;
    void store.activeClassroom.timer.endsAt;
    store.syncTimerTicker();
  });
</script>

<svelte:window onkeydown={onKeydown} />

<!-- Ambient Studio Light Refraction Backdrop -->
<div class="ambient-orbs" aria-hidden="true">
  <div class="orb orb-1"></div>
  <div class="orb orb-2"></div>
  <div class="orb orb-3"></div>
</div>

{#if !store.ready}
  <div class="boot-screen">
    <div class="boot-pill liquid-glass-strong">
      <Icon name="layers" size={18} />
      <span>กำลังโหลด GlassBoard...</span>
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
      <div class="sidebar-overlay" role="presentation" onclick={() => (store.mobileSidebarOpen = false)}></div>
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
              <Icon name="sidebar" size={17} />
            </button>
          </div>

          <div class="welcome-card liquid-glass-strong">
            <div class="welcome-avatar" style="background: {store.currentUser.avatarColor || 'var(--accent-primary)'}">
              {#if store.currentUser.avatarUrl}
                <img src={store.currentUser.avatarUrl} alt={store.currentUser.displayName} referrerpolicy="no-referrer" />
              {:else}
                {getAvatarInitials(store.currentUser.displayName)}
              {/if}
            </div>

            {#if userIsInstructor}
              <span class="role-badge-instructor">
                <Icon name="graduationCap" size={13} />
                <span>{store.currentUser.roleTag}</span>
              </span>
            {/if}

            <h1 class="welcome-title">สวัสดี, {store.currentUser.displayName}</h1>
            <p class="welcome-subtitle">
              {#if userIsInstructor}
                สร้างบอร์ดห้องเรียนเพื่อระดมสมอง ติดตามงานกลุ่ม หรือเปิดช่วงถาม-ตอบ แล้วแชร์รหัสเข้าห้องให้นักศึกษาได้ทันที
              {:else}
                กรอกรหัสเชิญจากอาจารย์เพื่อเข้าร่วมห้องเรียน หรือสร้างบอร์ดส่วนตัวสำหรับวางแผนงานกลุ่มของคุณได้เลย
              {/if}
            </p>

            <div class="welcome-actions">
              {#if userIsInstructor}
                <button
                  type="button"
                  class="btn btn-primary"
                  onclick={() => (store.ui.boardModal = { open: true, editBoardId: null, defaultTemplate: 'classroom_brainstorm' })}
                >
                  <Icon name="plus" size={16} />
                  <span>สร้างห้องเรียน / บอร์ดใหม่</span>
                </button>
                <button
                  type="button"
                  class="btn btn-glass"
                  onclick={() => (store.ui.joinModalOpen = true)}
                >
                  <Icon name="key" size={15} />
                  <span>เข้าร่วมด้วยรหัสห้อง</span>
                </button>
              {:else}
                <button
                  type="button"
                  class="btn btn-primary"
                  onclick={() => (store.ui.joinModalOpen = true)}
                >
                  <Icon name="key" size={15} />
                  <span>เข้าร่วมห้องเรียนด้วยรหัสเชิญ</span>
                </button>
                <button
                  type="button"
                  class="btn btn-glass"
                  onclick={() => (store.ui.boardModal = { open: true, editBoardId: null, defaultTemplate: 'classroom_lab' })}
                >
                  <Icon name="plus" size={16} />
                  <span>สร้างบอร์ดงานกลุ่มใหม่</span>
                </button>
              {/if}
            </div>

            <div class="welcome-templates-section">
              <div class="welcome-templates-label">เริ่มต้นอย่างรวดเร็วด้วยเทมเพลตห้องเรียนและโปรเจกต์</div>
              <div class="welcome-templates">
                {#each featuredTemplates as key (key)}
                  {@const tpl = BOARD_TEMPLATES[key]}
                  {#if tpl}
                    <button
                      type="button"
                      class="welcome-tpl-card"
                      onclick={() => (store.ui.boardModal = { open: true, editBoardId: null, defaultTemplate: key })}
                    >
                      <div class="welcome-tpl-top">
                        <span class="welcome-tpl-tag">{tpl.tag}</span>
                        <span class="welcome-tpl-dots" aria-hidden="true">
                          {#each tpl.columns.slice(0, 4) as c}
                            <span class="welcome-tpl-dot" style="background: {c.accent}"></span>
                          {/each}
                        </span>
                      </div>
                      <strong>{tpl.name}</strong>
                      <small>{tpl.description}</small>
                    </button>
                  {/if}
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
<ClassroomOverlays />
<InstallModal />

<div class="toast-container" aria-live="polite">
  {#each store.toasts as t (t.id)}
    <div class="toast">{t.message}</div>
  {/each}
</div>
