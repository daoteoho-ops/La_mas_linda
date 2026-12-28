const BIBLE_STORAGE_KEY = 'dayanna-bible-reader-v1';

const PLACEHOLDER_BOOKS = [
  { id: 'salmos', name: 'Salmos', chapters: 150 },
  { id: 'proverbios', name: 'Proverbios', chapters: 31 },
  { id: 'juan', name: 'Evangelio según Juan', chapters: 21 },
  { id: 'romanos', name: 'Romanos', chapters: 16 },
  { id: 'filipenses', name: 'Filipenses', chapters: 4 }
];

const SECTION_META = {
  bible: {
    eyebrow: 'Mesa de la Palabra · Lector bíblico',
    title: 'Biblia de estudio (estructura preparada)',
    notice:
      'Contenido bíblico pendiente de integrar. En una fase posterior se cargará una traducción local/offline con licencia verificada, sin versículos inventados.'
  },
  devotionals: {
    eyebrow: 'Biblioteca · Sección Devocionales',
    title: 'Devocionales y formación cristiana',
    notice:
      'Espacio preparado para devocionales de tradición evangélica Cuadrangular con orientación trinitaria (Padre, Hijo y Espíritu Santo). Pendiente de investigación doctrinal y verificación de fuentes oficiales.'
  },
  plans: {
    eyebrow: 'Biblioteca · Planes de lectura',
    title: 'Planes de lectura bíblica',
    notice:
      'Estructura preparada para seguimiento diario de capítulos. Podrás marcar días completados una vez integrada la traducción offline.'
  },
  notes: {
    eyebrow: 'Rincón de oración y reflexión',
    title: 'Cuaderno personal de notas',
    notice:
      'Guarda aquí tus apuntes personales, peticiones de oración y reflexiones de estudio. Se conservan localmente en este dispositivo.'
  }
};

export class BibleReader {
  constructor(cameraDirector, player) {
    this.cameraDirector = cameraDirector;
    this.player = player;
    this.root = document.querySelector('#bibleReader');
    this.eyebrow = document.querySelector('#bibleEyebrow');
    this.title = document.querySelector('#bibleTitle');
    this.bookSelect = document.querySelector('#bibleBook');
    this.chapterSelect = document.querySelector('#bibleChapter');
    this.prevBtn = document.querySelector('#biblePrev');
    this.nextBtn = document.querySelector('#bibleNext');
    this.fontDecBtn = document.querySelector('#bibleFontDec');
    this.fontIncBtn = document.querySelector('#bibleFontInc');
    this.bookmarkBtn = document.querySelector('#bibleBookmark');
    this.highlightBtn = document.querySelector('#bibleHighlight');
    this.planBtn = document.querySelector('#biblePlanToggle');
    this.continueBtn = document.querySelector('#bibleContinue');
    this.noticeEl = document.querySelector('#bibleNotice');
    this.pageEl = document.querySelector('#biblePageText');
    this.notesInput = document.querySelector('#bibleNotesInput');
    this.closeBtn = document.querySelector('#bibleClose');
    this.controlsRow = document.querySelector('#bibleControls');

    this.isOpen = false;
    this.mode = 'bible';
    this.state = {
      bookId: 'juan',
      chapter: 1,
      fontSize: 18,
      bookmarks: [],
      highlights: [],
      planCompleted: [],
      notes: {}
    };

    this._loadState();
    this._populateSelects();
    this._bindEvents();
  }

  _loadState() {
    try {
      const raw = localStorage.getItem(BIBLE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.state = { ...this.state, ...parsed };
      }
    } catch {
      // Ignora errores de almacenamiento
    }
  }

  _saveState() {
    try {
      localStorage.setItem(BIBLE_STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignora errores de almacenamiento
    }
  }

  _populateSelects() {
    if (!this.bookSelect || !this.chapterSelect) return;
    this.bookSelect.innerHTML = '';
    for (const b of PLACEHOLDER_BOOKS) {
      const opt = document.createElement('option');
      opt.value = b.id;
      opt.textContent = b.name;
      this.bookSelect.appendChild(opt);
    }
    this._populateChapters();
  }

  _populateChapters() {
    const book = PLACEHOLDER_BOOKS.find((b) => b.id === this.state.bookId) || PLACEHOLDER_BOOKS[0];
    this.chapterSelect.innerHTML = '';
    for (let c = 1; c <= book.chapters; c++) {
      const opt = document.createElement('option');
      opt.value = String(c);
      opt.textContent = `Cap. ${c}`;
      this.chapterSelect.appendChild(opt);
    }
    this.state.chapter = Math.min(Math.max(1, this.state.chapter), book.chapters);
    this.bookSelect.value = book.id;
    this.chapterSelect.value = String(this.state.chapter);
  }

  _bindEvents() {
    this.bookSelect?.addEventListener('change', (e) => {
      this.state.bookId = e.target.value;
      this.state.chapter = 1;
      this._populateChapters();
      this._saveState();
      this._render();
    });

    this.chapterSelect?.addEventListener('change', (e) => {
      this.state.chapter = Number(e.target.value) || 1;
      this._saveState();
      this._render();
    });

    this.prevBtn?.addEventListener('click', () => {
      if (this.state.chapter > 1) {
        this.state.chapter--;
        this._saveState();
        this._render();
      }
    });

    this.nextBtn?.addEventListener('click', () => {
      const book = PLACEHOLDER_BOOKS.find((b) => b.id === this.state.bookId) || PLACEHOLDER_BOOKS[0];
      if (this.state.chapter < book.chapters) {
        this.state.chapter++;
        this._saveState();
        this._render();
      }
    });

    this.fontDecBtn?.addEventListener('click', () => {
      this.state.fontSize = Math.max(14, this.state.fontSize - 2);
      this._saveState();
      this._render();
    });

    this.fontIncBtn?.addEventListener('click', () => {
      this.state.fontSize = Math.min(26, this.state.fontSize + 2);
      this._saveState();
      this._render();
    });

    this.bookmarkBtn?.addEventListener('click', () => {
      const key = this._currentKey();
      const idx = this.state.bookmarks.indexOf(key);
      if (idx >= 0) this.state.bookmarks.splice(idx, 1);
      else this.state.bookmarks.push(key);
      this._saveState();
      this._render();
    });

    this.highlightBtn?.addEventListener('click', () => {
      const key = this._currentKey();
      const idx = this.state.highlights.indexOf(key);
      if (idx >= 0) this.state.highlights.splice(idx, 1);
      else this.state.highlights.push(key);
      this._saveState();
      this._render();
    });

    this.planBtn?.addEventListener('click', () => {
      const key = this._currentKey();
      const idx = this.state.planCompleted.indexOf(key);
      if (idx >= 0) this.state.planCompleted.splice(idx, 1);
      else this.state.planCompleted.push(key);
      this._saveState();
      this._render();
    });

    this.continueBtn?.addEventListener('click', () => {
      if (this.state.bookmarks.length) {
        const last = this.state.bookmarks[this.state.bookmarks.length - 1];
        const [bookId, chap] = last.split(':');
        if (bookId && chap) {
          this.state.bookId = bookId;
          this.state.chapter = Number(chap) || 1;
          this._populateChapters();
          this._render();
        }
      }
    });

    this.notesInput?.addEventListener('input', (e) => {
      this.state.notes[this._currentKey()] = e.target.value;
      this._saveState();
    });

    this.closeBtn?.addEventListener('click', () => this.close());
  }

  _currentKey() {
    return `${this.mode}:${this.state.bookId}:${this.state.chapter}`;
  }

  async open(mode = 'bible', focusTarget = null, focusOffset = null) {
    this.mode = SECTION_META[mode] ? mode : 'bible';
    this.isOpen = true;

    if (focusTarget && this.cameraDirector) {
      await this.cameraDirector.focusOn(focusTarget, focusOffset);
    } else {
      this.player.disable();
    }

    this._render();
    this.root.hidden = false;
  }

  _render() {
    const meta = SECTION_META[this.mode] || SECTION_META.bible;
    this.eyebrow.textContent = meta.eyebrow;
    this.title.textContent = meta.title;
    this.noticeEl.textContent = meta.notice;

    const showBibleControls = this.mode === 'bible' || this.mode === 'plans';
    if (this.controlsRow) this.controlsRow.hidden = !showBibleControls;

    const book = PLACEHOLDER_BOOKS.find((b) => b.id === this.state.bookId) || PLACEHOLDER_BOOKS[0];
    this.bookSelect.value = book.id;
    this.chapterSelect.value = String(this.state.chapter);

    const key = this._currentKey();
    const isBookmarked = this.state.bookmarks.includes(key);
    const isHighlighted = this.state.highlights.includes(key);
    const isPlanDone = this.state.planCompleted.includes(key);

    this.bookmarkBtn.textContent = isBookmarked ? '★ Marcado' : '☆ Marcar';
    this.highlightBtn.textContent = isHighlighted ? 'Resaltado ✓' : 'Resaltar';
    this.planBtn.textContent = isPlanDone ? 'Leído ✓' : 'Marcar leído';
    this.continueBtn.hidden = this.state.bookmarks.length === 0;

    this.pageEl.style.fontSize = `${this.state.fontSize}px`;
    this.pageEl.classList.toggle('highlighted', isHighlighted);

    if (this.mode === 'bible') {
      this.pageEl.textContent =
        `${book.name} — Capítulo ${this.state.chapter}\n\n` +
        `[Espacio reservado para el texto bíblico offline]\n\n` +
        `Este lector ya conserva tu progreso, marcadores (${this.state.bookmarks.length}), resaltados y tamaño de letra (${this.state.fontSize}px).`;
    } else if (this.mode === 'devotionals') {
      this.pageEl.textContent =
        `Índice de devocionales (preparación)\n\n` +
        `• Fundamentos trinitarios: Padre, Hijo y Espíritu Santo.\n` +
        `• Vida devocional y oración diaria.\n` +
        `• Referencias oficiales de la Iglesia Cuadrangular (pendiente de carga verificada).`;
    } else if (this.mode === 'plans') {
      this.pageEl.textContent =
        `Seguimiento de lectura\n\n` +
        `Capítulos marcados como leídos en este dispositivo: ${this.state.planCompleted.length}.\n` +
        `Selecciona un libro y capítulo arriba para registrar tu avance.`;
    } else {
      this.pageEl.textContent =
        `Cuaderno de oración y reflexión\n\n` +
        `Escribe tus notas personales en el recuadro inferior. Se guardan automáticamente en este navegador.`;
    }

    this.notesInput.value = this.state.notes[key] || '';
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
  }
}
