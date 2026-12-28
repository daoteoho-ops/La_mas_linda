export class CardViewer {
  constructor(cameraDirector, player) {
    this.cameraDirector = cameraDirector;
    this.player = player;
    this.root = document.querySelector('#memoryCard');
    this.eyebrow = document.querySelector('#cardEyebrow');
    this.title = document.querySelector('#cardTitle');
    this.body = document.querySelector('#cardBody');
    this.prevBtn = document.querySelector('#cardPrev');
    this.nextBtn = document.querySelector('#cardNext');
    this.closeBtn = document.querySelector('#cardClose');

    this.pages = [];
    this.index = 0;
    this.isOpen = false;
    this.onCloseAction = null;

    this.prevBtn?.addEventListener('click', () => this.prev());
    this.nextBtn?.addEventListener('click', () => this.next());
    this.closeBtn?.addEventListener('click', () => this.close());
  }

  async open(pages, { focusTarget = null, focusOffset = null, onClose = null } = {}) {
    this.pages = Array.isArray(pages) ? pages : [pages];
    this.index = 0;
    this.isOpen = true;
    this.onCloseAction = onClose;

    if (focusTarget && this.cameraDirector) {
      await this.cameraDirector.focusOn(focusTarget, focusOffset);
    } else {
      this.player.disable();
    }

    this._render();
    this.root.hidden = false;
  }

  _render() {
    const page = this.pages[this.index] || {};
    this.eyebrow.textContent = page.eyebrow || 'Recuerdo';
    this.title.textContent = page.title || '';

    const parts = [page.body || ''];
    if (page.placeholder) {
      parts.push(`\n[${page.placeholder}]`);
    }
    this.body.textContent = parts.filter(Boolean).join('\n');

    const multi = this.pages.length > 1;
    this.prevBtn.hidden = !multi;
    this.nextBtn.hidden = !multi;
    this.prevBtn.disabled = this.index === 0;
    this.nextBtn.disabled = this.index >= this.pages.length - 1;
  }

  prev() {
    if (this.index > 0) {
      this.index--;
      this._render();
    }
  }

  next() {
    if (this.index < this.pages.length - 1) {
      this.index++;
      this._render();
    }
  }

  async close() {
    if (!this.isOpen) return;
    this.root.hidden = true;
    this.isOpen = false;
    if (this.cameraDirector?.active) {
      await this.cameraDirector.restore();
    } else {
      this.player.enable();
    }
    this.onCloseAction?.();
    this.onCloseAction = null;
  }
}
