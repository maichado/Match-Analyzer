import { Injectable, computed, effect, signal } from '@angular/core';

const STORAGE_KEY = 'ma.favorites';

@Injectable({ providedIn: 'root' })
export class FavoritesStore {
  private readonly ids = signal<Set<number>>(new Set());

  readonly favoriteIds = this.ids.asReadonly();

  readonly count = computed(() => this.ids().size);

  constructor() {
    this.ids.set(this.readInitial());

    effect(() => {
      const serialized = JSON.stringify([...this.ids()]);
      try {
        localStorage.setItem(STORAGE_KEY, serialized);
      } catch {
        /* ignore */
      }
    });
  }

  isFavorite(matchId: number): boolean {
    return this.ids().has(matchId);
  }

  toggle(matchId: number): void {
    this.ids.update((current) => {
      const next = new Set(current);
      if (next.has(matchId)) next.delete(matchId);
      else next.add(matchId);
      return next;
    });
  }

  private readInitial(): Set<number> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.filter((x): x is number => typeof x === 'number'));
    } catch {
      return new Set();
    }
  }
}
