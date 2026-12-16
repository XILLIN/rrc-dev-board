<script>
  import { onMount } from 'svelte';
  import { store } from './lib/store.svelte.js';
  import AuthScreen from './components/AuthScreen.svelte';
  import Sidebar from './components/Sidebar.svelte';
  import Topbar from './components/Topbar.svelte';
  import KanbanBoard from './components/KanbanBoard.svelte';
  import CardModal from './components/CardModal.svelte';
  import ThemeStudio from './components/ThemeStudio.svelte';
  import BoardModals from './components/BoardModals.svelte';

  onMount(() => {
    store.bootstrap();
  });

  function onKeydown(e) {
    if (e.key === 'Escape') {
      store.ui.cardModal.open = false;
      store.ui.boardModal.open = false;
      store.ui.joinModalOpen = false;
      store.ui.membersModalOpen = false;
      if (store.ui.themeStudioOpen) {
        store.ui.themeStudioOpen = false;
        store.syncBodyTheme();
      }
      store.ui.columnModal.open = false;
      store.ui.cloudModalOpen = false;
      store.ui.activityModalOpen = false;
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

{#if !store.currentUser}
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
      <Topbar />
      <KanbanBoard />
    </div>
  </div>

  <CardModal />
  <ThemeStudio />
{/if}

<BoardModals />

<div class="toast-container" aria-live="polite">
  {#each store.toasts as t (t.id)}
    <div class="toast">{t.message}</div>
  {/each}
</div>
