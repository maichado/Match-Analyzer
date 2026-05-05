import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export interface StatComparisonRow {
  label: string;
  home: number;
  away: number;
}

@Component({
  selector: 'ma-stats-comparison',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="glass-panel rounded-3xl p-5">
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.28em] text-ma-muted">Comparacao</p>
          <p class="mt-2 text-lg font-semibold">Metricas da amostra</p>
        </div>
      </div>

      <div class="mt-6 space-y-6">
        @for (row of rows; track row.label) {
          <div class="space-y-3">
            <div class="flex items-center justify-between text-xs text-ma-muted">
              <span>{{ row.label }}</span>
              <span>{{ row.home | number: '1.1-1' }} vs {{ row.away | number: '1.1-1' }}</span>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <div class="flex justify-between text-[11px] text-ma-muted">
                  <span>Mandante</span>
                  <span>{{ pct(row.home, row) }}%</span>
                </div>
                <div class="h-2 rounded-full bg-white/5">
                  <div
                    class="h-2 rounded-full bg-gradient-to-r from-ma-accent to-emerald-300 transition-all duration-700"
                    [style.width.%]="pct(row.home, row)"
                  ></div>
                </div>
              </div>
              <div class="space-y-2">
                <div class="flex justify-between text-[11px] text-ma-muted">
                  <span>Visitante</span>
                  <span>{{ pct(row.away, row) }}%</span>
                </div>
                <div class="h-2 rounded-full bg-white/5">
                  <div
                    class="h-2 rounded-full bg-gradient-to-r from-ma-info to-sky-300 transition-all duration-700"
                    [style.width.%]="pct(row.away, row)"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatsComparisonComponent {
  @Input({ required: true }) rows: StatComparisonRow[] = [];

  pct(value: number, row: StatComparisonRow): number {
    const max = Math.max(row.home, row.away, 0.0001);
    return Math.round((value / max) * 100);
  }
}
