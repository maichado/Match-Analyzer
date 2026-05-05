import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Insight } from '../../../core/services/match-insight.engine';

@Component({
  selector: 'ma-insight-card',
  standalone: true,
  imports: [NgClass],
  template: `
    @if (insight) {
      <article
        class="glass-panel relative overflow-hidden rounded-2xl p-5 transition duration-300 hover:-translate-y-0.5"
      >
        <div
          class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-70"
        ></div>
        <p class="text-xs uppercase tracking-[0.28em] text-ma-muted">{{ insight.title }}</p>
        <p class="mt-3 text-sm leading-relaxed text-white/90">
          {{ insight.body }}
        </p>
        <div class="mt-4 h-1 w-full rounded-full bg-white/5" [ngClass]="accentBarClass()"></div>
      </article>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InsightCardComponent {
  @Input({ required: true }) insight!: Insight;

  accentBarClass(): string {
    switch (this.insight?.tone) {
      case 'accent':
        return 'bg-gradient-to-r from-ma-accent via-emerald-300 to-ma-accent';
      case 'danger':
        return 'bg-gradient-to-r from-ma-danger via-rose-300 to-ma-danger';
      case 'info':
        return 'bg-gradient-to-r from-ma-info via-sky-300 to-ma-info';
      default:
        return 'bg-gradient-to-r from-white/30 via-white/60 to-white/30';
    }
  }
}
