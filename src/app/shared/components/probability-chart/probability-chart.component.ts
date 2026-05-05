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
import { WinProbability } from '../../../core/services/match-insight.engine';
import { ensureChartDefaults } from '../../chart/chart-registry';

@Component({
  selector: 'ma-probability-chart',
  standalone: true,
  template: `
    <div class="glass-panel rounded-3xl p-5">
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.28em] text-ma-muted">Probabilidade</p>
          <p class="mt-2 text-lg font-semibold">Cenario heuristico</p>
        </div>
      </div>
      <div class="relative mx-auto mt-4 h-72 max-w-md">
        <canvas #canvas></canvas>
      </div>
      <div class="mt-6 grid grid-cols-3 gap-3 text-center text-sm">
        <div class="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p class="text-xs text-ma-muted">Mandante</p>
          <p class="mt-1 text-xl font-semibold text-ma-accent">{{ probability.home }}%</p>
        </div>
        <div class="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p class="text-xs text-ma-muted">Empate</p>
          <p class="mt-1 text-xl font-semibold text-white">{{ probability.draw }}%</p>
        </div>
        <div class="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p class="text-xs text-ma-muted">Visitante</p>
          <p class="mt-1 text-xl font-semibold text-ma-info">{{ probability.away }}%</p>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProbabilityChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) probability!: WinProbability;

  @ViewChild('canvas') private readonly canvasRef?: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;

  ngAfterViewInit(): void {
    this.render();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['probability'] && !changes['probability'].firstChange) {
      this.render();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private render(): void {
    if (!this.probability || !this.canvasRef) return;
    ensureChartDefaults();
    const ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart?.destroy();

    this.chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Mandante', 'Empate', 'Visitante'],
        datasets: [
          {
            data: [this.probability.home, this.probability.draw, this.probability.away],
            backgroundColor: ['#22c55e', 'rgba(148,163,184,0.35)', '#3b82f6'],
            borderWidth: 0,
            hoverOffset: 12,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 900,
          easing: 'easeOutQuart',
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 12, boxHeight: 12 },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.raw}%`,
            },
          },
        },
      },
    });
  }
}
