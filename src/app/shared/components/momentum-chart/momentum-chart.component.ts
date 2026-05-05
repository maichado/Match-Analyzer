import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Chart } from 'chart.js';
import { MomentumPoint } from '../../../core/services/match-insight.engine';
import { ensureChartDefaults } from '../../chart/chart-registry';

@Component({
  selector: 'ma-momentum-chart',
  standalone: true,
  template: `
    <div class="glass-panel rounded-3xl p-5">
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.28em] text-ma-muted">Momentum</p>
          <p class="mt-2 text-lg font-semibold">Pressao simulada (mandante)</p>
        </div>
        <span
          class="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-ma-muted"
        >
          Serie sintetica
        </span>
      </div>
      <div class="relative mt-6 h-72 w-full">
        <canvas #canvas class="max-h-72"></canvas>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MomentumChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) points!: MomentumPoint[];

  @ViewChild('canvas') private readonly canvasRef?: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;

  ngAfterViewInit(): void {
    this.render();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['points'] && !changes['points'].firstChange) {
      this.render();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private render(): void {
    if (!this.points?.length || !this.canvasRef) return;
    ensureChartDefaults();
    const ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart?.destroy();

    const gradient = ctx.createLinearGradient(0, 0, 0, 260);
    gradient.addColorStop(0, 'rgba(59,130,246,0.35)');
    gradient.addColorStop(0.5, 'rgba(34,197,94,0.22)');
    gradient.addColorStop(1, 'rgba(34,197,94,0.02)');

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.points.map((p) => p.label),
        datasets: [
          {
            label: 'Dominio mandante',
            data: this.points.map((p) => p.value),
            tension: 0.35,
            fill: true,
            borderWidth: 2,
            borderColor: '#22c55e',
            backgroundColor: gradient,
            pointRadius: 3,
            pointBackgroundColor: '#3b82f6',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 900,
          easing: 'easeOutQuart',
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.y?.toFixed(2) ?? ''}`,
            },
          },
        },
        scales: {
          x: {
            ticks: { maxRotation: 0, autoSkip: true },
            grid: { color: 'rgba(148,163,184,0.08)' },
          },
          y: {
            min: -1,
            max: 1,
            grid: { color: 'rgba(148,163,184,0.08)' },
          },
        },
      },
    });
  }
}
