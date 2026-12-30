export class MemoryViewer {
  constructor(baseFn, audioManager, player, roomState) {
    this.base = baseFn;
    this.audio = audioManager;
    this.player = player;
    this.roomState = roomState;
    this.root = document.querySelector('#memoryViewer');
    this.frame = document.querySelector('#memoryFrame');
    this.closeBtn = document.querySelector('#closeMemory');
    this.isOpen = false;
    this.onUnlockCallback = null;

    this.closeBtn?.addEventListener('click', () => this.close());
    window.addEventListener('message', (e) => {
      if (e.data?.type === 'volver-a-casa' && this.isOpen) {
        this.close();
      }
    });
  }

  open(file, memoryId = null) {
    this.isOpen = true;
    this.player.disable();
    this.audio?.pauseForViewer();
    this.frame.src = this.base(file);
    this.root.hidden = false;

    if (memoryId && this.roomState) {
      const unlockedNow = this.roomState.markMemoryVisited(memoryId);
      if (unlockedNow) {
        this.onUnlockCallback?.();
      }
    }
  }

  close() {
    if (!this.isOpen) return;
    this.root.hidden = true;
    this.frame.src = 'about:blank';
    this.isOpen = false;
    this.audio?.resumeFromViewer();
    this.player.enable();
  }
}
