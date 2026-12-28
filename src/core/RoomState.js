const STORAGE_KEY = 'dayanna-room-state-v1';

export class RoomState {
  constructor(onChange = null) {
    this.onChange = onChange;
    this.discovered = new Set(['hall']);
    this.visitedMemories = new Set();
    this.hasLibraryKey = false;
    this.secretUnlocked = true;
    this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (Array.isArray(data.discovered) && data.discovered.length) {
          this.discovered = new Set(data.discovered);
        }
        if (Array.isArray(data.visitedMemories)) {
          this.visitedMemories = new Set(data.visitedMemories);
        }
        this.hasLibraryKey = Boolean(data.hasLibraryKey);
        this.secretUnlocked = true;
      }
    } catch {
      // Ignora errores de almacenamiento
    }
  }

  save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          discovered: [...this.discovered],
          visitedMemories: [...this.visitedMemories],
          hasLibraryKey: this.hasLibraryKey,
          secretUnlocked: this.secretUnlocked
        })
      );
    } catch {
      // Ignora errores de almacenamiento
    }
  }

  markDiscovered(roomId) {
    if (!roomId || this.discovered.has(roomId)) return false;
    this.discovered.add(roomId);
    this.save();
    this.onChange?.();
    return true;
  }

  collectKey() {
    if (this.hasLibraryKey) return false;
    this.hasLibraryKey = true;
    this._evaluateSecretUnlock();
    this.save();
    this.onChange?.();
    return true;
  }

  markMemoryVisited(id) {
    if (!id) return false;
    const isNew = !this.visitedMemories.has(id);
    if (isNew) {
      this.visitedMemories.add(id);
    }
    const unlockedNow = this._evaluateSecretUnlock();
    if (isNew || unlockedNow) {
      this.save();
      this.onChange?.();
    }
    return unlockedNow;
  }

  _evaluateSecretUnlock() {
    if (this.secretUnlocked) return false;
    if (this.hasLibraryKey && this.visitedMemories.size >= 2) {
      this.secretUnlocked = true;
      return true;
    }
    return false;
  }

  unlockSecretDebug() {
    this.hasLibraryKey = true;
    this.secretUnlocked = true;
    this.save();
    this.onChange?.();
  }

  reset() {
    this.discovered = new Set(['hall']);
    this.visitedMemories = new Set();
    this.hasLibraryKey = false;
    this.secretUnlocked = true;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('dayanna-secret');
    localStorage.removeItem('dayanna-discovered');
    this.onChange?.();
  }
}
