import { registerSW } from 'virtual:pwa-register';

export class PwaManager {
  constructor() {
    this.deferredPrompt = null;
    this.updateSW = null;

    this.installBtn = document.querySelector('#installPwaButton');
    this.pwaHint = document.querySelector('#pwaHint');
    this.fullscreenBtn = document.querySelector('#fullscreenButton');
    this.offlineBadge = document.querySelector('#offlineBadge');
    this.updateBanner = document.querySelector('#pwaUpdateBanner');
    this.reloadBtn = document.querySelector('#pwaReloadButton');

    this._initSW();
    this._bindInstall();
    this._bindFullscreen();
    this._bindNetwork();
  }

  _isStandalone() {
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  _isIosSafari() {
    const ua = navigator.userAgent || '';
    const isIos = /iphone|ipad|ipod/i.test(ua);
    const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
    return isIos && isSafari;
  }

  _initSW() {
    if (!('serviceWorker' in navigator)) return;
    try {
      this.updateSW = registerSW({
        immediate: true,
        onNeedRefresh: () => {
          if (this.updateBanner) this.updateBanner.hidden = false;
        },
        onOfflineReady: () => {
          // Shell mínimo en caché; los recuerdos se guardan al visitarlos
        }
      });

      this.reloadBtn?.addEventListener('click', () => {
        this.updateSW?.(true);
      });
    } catch {
      // No bloquear si el navegador no soporta SW
    }
  }

  _bindInstall() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this._syncInstallUI();
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this._syncInstallUI();
    });

    this.installBtn?.addEventListener('click', async () => {
      if (!this.deferredPrompt) return;
      this.deferredPrompt.prompt();
      try {
        await this.deferredPrompt.userChoice;
      } catch {
        // Ignora cancelación
      }
      this.deferredPrompt = null;
      this._syncInstallUI();
    });

    this._syncInstallUI();
  }

  _syncInstallUI() {
    if (!this.installBtn || !this.pwaHint) return;

    if (this._isStandalone()) {
      this.installBtn.hidden = true;
      this.pwaHint.textContent = 'Aplicación instalada en modo independiente.';
      return;
    }

    if (this.deferredPrompt) {
      this.installBtn.hidden = false;
      this.pwaHint.textContent = 'Puedes instalar la casa en tu dispositivo.';
      return;
    }

    this.installBtn.hidden = true;
    if (this._isIosSafari()) {
      this.pwaHint.textContent = 'En iPhone/iPad: pulsa Compartir y elige «Añadir a pantalla de inicio».';
    } else {
      this.pwaHint.textContent = '';
    }
  }

  _bindFullscreen() {
    if (!this.fullscreenBtn) return;

    const supported = Boolean(
      document.documentElement.requestFullscreen && document.fullscreenEnabled !== false
    );

    if (this._isStandalone()) {
      this.fullscreenBtn.hidden = true;
      return;
    }

    if (!supported) {
      this.fullscreenBtn.hidden = true;
      if (this._isIosSafari() && this.pwaHint) {
        this.pwaHint.textContent =
          'En iPhone/iPad: pulsa Compartir → «Añadir a pantalla de inicio» para ver sin barra del navegador.';
      }
      return;
    }

    this.fullscreenBtn.hidden = false;
    this.fullscreenBtn.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
          await window.screen?.orientation?.lock?.('landscape').catch(() => {});
        } else {
          await document.exitFullscreen();
        }
      } catch {
        // Evitar errores en consola si el navegador rechaza fullscreen
      }
      this._syncFullscreenLabel();
    });

    document.addEventListener('fullscreenchange', () => this._syncFullscreenLabel());
    this._syncFullscreenLabel();
  }

  _syncFullscreenLabel() {
    if (!this.fullscreenBtn) return;
    const isFs = Boolean(document.fullscreenElement);
    this.fullscreenBtn.textContent = isFs ? 'Salir de pantalla completa' : 'Pantalla completa';
  }

  _bindNetwork() {
    const sync = () => {
      if (this.offlineBadge) {
        this.offlineBadge.hidden = navigator.onLine;
      }
    };
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    sync();
  }
}
