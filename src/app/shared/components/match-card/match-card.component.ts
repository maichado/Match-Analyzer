import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Match } from '../../../core/models/football-data.models';
import { FavoritesStore } from '../../../store/favorites.store';
import { LiveBadgeComponent } from '../ui/live-badge/live-badge.component';

@Component({
  selector: 'ma-match-card',
  standalone: true,
  imports: [RouterLink, DatePipe, LiveBadgeComponent],
  template: `
    <a
      class="glass-panel tilt-hover tap-scale group relative block rounded-3xl p-[1px]"
      [routerLink]="['/match', match.id]"
    >
      <div
        class="rounded-3xl bg-ma-surface/85 p-5 transition duration-300 group-hover:bg-ma-surface"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="flex flex-col gap-1">
            <p class="text-[11px] uppercase tracking-[0.28em] text-ma-muted">
              {{ match.competition?.name ?? 'Competicao' }}
            </p>
            <div class="flex items-center gap-3">
              <ma-live-badge [live]="isLive" />
            </div>
          </div>
          <button
            type="button"
            class="rounded-full border border-white/10 bg-white/5 p-2 text-lg transition hover:bg-white/10"
            (click)="toggleFavorite($event)"
            [attr.aria-pressed]="favorites.isFavorite(match.id)"
          >
            {{ favorites.isFavorite(match.id) ? '★' : '☆' }}
          </button>
        </div>

        <div class="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div class="flex flex-col items-center gap-3 text-center">
            <img
              [src]="match.homeTeam.crest"
              [alt]="match.homeTeam.name"
              class="h-14 w-14 object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
              loading="lazy"
            />
            <p class="text-sm font-semibold">{{ match.homeTeam.shortName ?? match.homeTeam.name }}</p>
          </div>

          <div class="flex flex-col items-center gap-2 px-2">
            <p class="text-xs text-ma-muted">{{ match.utcDate | date: 'dd MMM • HH:mm' }}</p>
            <div class="flex items-baseline gap-2 text-3xl font-semibold tracking-tight">
              <span>{{ displayHome }}</span>
              <span class="text-white/30">:</span>
              <span>{{ displayAway }}</span>
            </div>
            <p class="text-[11px] uppercase tracking-[0.22em] text-ma-muted">{{ statusLabel }}</p>
          </div>

          <div class="flex flex-col items-center gap-3 text-center">
            <img
              [src]="match.awayTeam.crest"
              [alt]="match.awayTeam.name"
              class="h-14 w-14 object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
              loading="lazy"
            />
            <p class="text-sm font-semibold">{{ match.awayTeam.shortName ?? match.awayTeam.name }}</p>
          </div>
        </div>
      </div>
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MatchCardComponent {
  @Input({ required: true }) match!: Match;

  protected readonly favorites = inject(FavoritesStore);

  get isLive(): boolean {
    return this.match.status === 'IN_PLAY' || this.match.status === 'PAUSED';
  }

  get displayHome(): string | number {
    if (this.match.status === 'SCHEDULED' || this.match.status === 'TIMED') return '–';
    return this.match.score.fullTime.home ?? '–';
  }

  get displayAway(): string | number {
    if (this.match.status === 'SCHEDULED' || this.match.status === 'TIMED') return '–';
    return this.match.score.fullTime.away ?? '–';
  }

  get statusLabel(): string {
    switch (this.match.status) {
      case 'IN_PLAY':
      case 'PAUSED':
        return `Ao vivo ${this.match.minute ? this.match.minute + "'" : ''}`;
      case 'FINISHED':
        return 'Finalizado';
      default:
        return 'Agendado';
    }
  }

  toggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.favorites.toggle(this.match.id);
  }
}
