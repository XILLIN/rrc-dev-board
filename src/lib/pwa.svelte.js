// ============================================================================
// PWA Install Helper (Android/Desktop beforeinstallprompt + iOS Safari Guide)
// ============================================================================
function createPwaStore() {
  let deferredPrompt = $state(null);
  let isStandalone = $state(false);
  let isIOS = $state(false);
  let guideOpen = $state(false);
  let initialized = false;

  function init() {
    if (initialized || typeof window === 'undefined') return;
    initialized = true;

    const checkStandalone = () =>
      Boolean(window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true);

    isStandalone = checkStandalone();
    isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
    });

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      isStandalone = true;
      guideOpen = false;
    });

    const mq = window.matchMedia?.('(display-mode: standalone)');
    if (mq?.addEventListener) {
      mq.addEventListener('change', () => {
        isStandalone = checkStandalone();
      });
    }
  }

  async function triggerInstall() {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          deferredPrompt = null;
          return true;
        }
      } catch {}
      return false;
    }
    guideOpen = true;
    return false;
  }

  return {
    init,
    triggerInstall,
    get isStandalone() { return isStandalone; },
    get isIOS() { return isIOS; },
    get canPromptInstall() { return Boolean(deferredPrompt); },
    get showInstallButton() { return !isStandalone; },
    get guideOpen() { return guideOpen; },
    set guideOpen(v) { guideOpen = v; }
  };
}

export const pwa = createPwaStore();
