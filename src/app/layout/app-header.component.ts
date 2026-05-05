import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ErrorStore } from '../store/error.store';
import { FavoritesStore } from '../store/favorites.store';
import { SearchStore } from '../store/search.store';
import { ThemeStore } from '../store/theme.store';

@Component({
  selector: 'ma-app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header
      class="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-ma-bg/70 backdrop-blur-2xl transition-colors light:bg-white/75 light:border-zinc-200"
    >
      <div class="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center">
        <a routerLink="/" class="group flex flex-col gap-1 md:min-w-[240px]">
          <span class="text-[11px] uppercase tracking-[0.38em] text-ma-muted light:text-zinc-500"
            >Football intelligence</span
          >
          <span
            class="text-xl font-semibold tracking-tight text-white light:text-zinc-900 sm:text-2xl"
          >
            Match Analyzer <span class="text-gradient-accent">Pro</span>
          </span>
        </a>

        <div class="flex w-full flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-end">
          <div class="relative w-full md:max-w-md">
            <span
              class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ma-muted"
              >⌕</span
            >
            <input
              class="w-full rounded-2xl border border-white/10 bg-white/5 py-2 pl-10 pr-10 text-sm outline-none ring-ma-accent/40 transition placeholder:text-ma-muted focus:ring-2 light:border-zinc-200 light:bg-white"
              type="search"
              placeholder="Buscar times ou competicoes..."
              [value]="search.query()"
              (input)="onSearch($event)"
            />
            @if (search.query().trim()) {
              <button
                type="button"
                class="absolute inset-y-0 right-2 my-auto flex h-8 w-8 items-center justify-center rounded-full text-ma-muted transition hover:bg-white/10 hover:text-white"
                aria-label="Limpar busca"
                (click)="clearSearch()"
              >
                ✕
              </button>
            }
          </div>

          <div class="flex flex-wrap justify-end gap-2 md:flex-none md:items-center">
            <button
              type="button"
              class="tap-scale rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium transition hover:bg-white/10 light:border-zinc-200 light:bg-white light:hover:bg-zinc-50"
              (click)="theme.toggle()"
            >
              {{ theme.theme() === 'dark' ? 'Modo claro' : 'Modo escuro' }}
            </button>

            <div
              class="rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 px-4 py-2 text-sm font-semibold light:border-zinc-200 light:from-white light:to-zinc-50"
            >
              ★ {{ favorites.count() }}
            </div>
          </div>
        </div>
      </div>

      @if (errors.message(); as msg) {
        <div
          class="flex items-center justify-between gap-4 border-t border-white/10 bg-ma-danger/15 px-4 py-3 text-sm text-rose-50 light:bg-rose-500/10 light:text-rose-900"
        >
          <span>{{ msg }}</span>
          <button type="button" class="rounded-full bg-white/10 px-3 py-1 text-xs" (click)="errors.clear()">
            Fechar
          </button>
        </div>
      }
    </header>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppHeaderComponent {
  protected readonly search = inject(SearchStore);
  protected readonly theme = inject(ThemeStore);
  protected readonly favorites = inject(FavoritesStore);
  protected readonly errors = inject(ErrorStore);

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.search.setQuery(value);
  }

  clearSearch(): void {
    this.search.clear();
  }
}
