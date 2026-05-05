import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription, filter, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { Match } from '../../core/models/football-data.models';
import {
  Insight,
  MomentumPoint,
  TeamForm,
  WinProbability,
  buildMatchInsights,
  buildSyntheticMomentumSeries,
  deriveTeamForm,
  estimateWinProbability,
} from '../../core/services/match-insight.engine';
import { MatchesService } from '../../core/services/matches.service';
import { TeamsService } from '../../core/services/teams.service';
import { InsightCardComponent } from '../../shared/components/insight-card/insight-card.component';
import { MomentumChartComponent } from '../../shared/components/momentum-chart/momentum-chart.component';
import { ProbabilityChartComponent } from '../../shared/components/probability-chart/probability-chart.component';
import {
  StatComparisonRow,
  StatsComparisonComponent,
} from '../../shared/components/stats-comparison/stats-comparison.component';
import { LiveBadgeComponent } from '../../shared/components/ui/live-badge/live-badge.component';
import { SkeletonLoaderComponent } from '../../shared/components/ui/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'ma-match-details',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    LiveBadgeComponent,
    SkeletonLoaderComponent,
    MomentumChartComponent,
    ProbabilityChartComponent,
    StatsComparisonComponent,
    InsightCardComponent,
  ],
  template: `
    @if (loading()) {
      <div class="space-y-6">
        <ma-skeleton-loader height="180px" />
        <div class="grid gap-4 lg:grid-cols-2">
          <ma-skeleton-loader height="320px" />
          <ma-skeleton-loader height="320px" />
        </div>
      </div>
    } @else if (match(); as m) {
      <div class="space-y-10">
        <div class="flex flex-wrap items-center gap-4 text-sm text-ma-muted">
          <a routerLink="/" class="rounded-full border border-white/10 px-4 py-2 hover:bg-white/5"
            >← Voltar</a
          >
          @if (m.competition?.name) {
            <span class="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.28em]">{{
              m.competition?.name
            }}</span>
          }
          <ma-live-badge [live]="isLive(m)" />
        </div>

        <section class="glass-panel relative overflow-hidden rounded-[32px] p-8 md:p-10">
          <div
            class="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-br from-ma-accent/25 via-transparent to-ma-info/15 blur-3xl"
          ></div>

          <div class="relative grid gap-10 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
            <div class="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
              <img [src]="m.homeTeam.crest" class="h-24 w-24 object-contain drop-shadow-xl" [alt]="m.homeTeam.name" />
              <div>
                <p class="text-xs uppercase tracking-[0.32em] text-ma-muted">Mandante</p>
                <p class="text-3xl font-semibold">{{ m.homeTeam.name }}</p>
              </div>
            </div>

            <div class="flex flex-col items-center gap-3 text-center">
              <p class="text-xs uppercase tracking-[0.32em] text-ma-muted">{{ m.utcDate | date: 'EEE dd MMM • HH:mm' }}</p>
              <div class="flex items-baseline gap-4 text-6xl font-semibold tracking-tight md:text-7xl">
                <span>{{ scoreHome(m) }}</span>
                <span class="text-white/30">:</span>
                <span>{{ scoreAway(m) }}</span>
              </div>
              <p class="text-xs uppercase tracking-[0.32em] text-ma-accent">{{ statusLabel(m) }}</p>
            </div>

            <div class="flex flex-col items-center gap-4 text-center lg:items-end lg:text-right">
              <img [src]="m.awayTeam.crest" class="h-24 w-24 object-contain drop-shadow-xl" [alt]="m.awayTeam.name" />
              <div>
                <p class="text-xs uppercase tracking-[0.32em] text-ma-muted">Visitante</p>
                <p class="text-3xl font-semibold">{{ m.awayTeam.name }}</p>
              </div>
            </div>
          </div>
        </section>

        @if (momentum().length) {
          <ma-momentum-chart [points]="momentum()" />
        }

        @if (probability(); as prob) {
          <ma-probability-chart [probability]="prob" />
        }

        @if (statsRows().length) {
          <ma-stats-comparison [rows]="statsRows()" />
        }

        <section class="space-y-4">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-ma-muted">Insights dinamicos</p>
            <h3 class="text-2xl font-semibold">Match Insight Engine</h3>
          </div>
          <div class="grid gap-4 md:grid-cols-2">
            @for (insight of insights(); track insight.id) {
              <ma-insight-card [insight]="insight" />
            }
          </div>
        </section>

        <section class="glass-panel rounded-3xl p-6 md:p-8">
          <div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p class="text-xs uppercase tracking-[0.28em] text-ma-muted">Forma recente</p>
              <h3 class="text-2xl font-semibold">Analise W / D / L</h3>
            </div>
            <p class="text-xs text-ma-muted">Baseado nos ultimos jogos disponibilizados pela API.</p>
          </div>

          <div class="mt-8 grid gap-8 md:grid-cols-2">
            <div class="space-y-3">
              <p class="text-sm font-semibold">{{ m.homeTeam.shortName ?? m.homeTeam.name }}</p>
              <div class="flex flex-wrap gap-2">
                @for (letter of homeForm().sequence; track $index) {
                  <span
                    class="flex h-10 w-10 items-center justify-center rounded-full border text-xs font-semibold uppercase"
                    [class.border-emerald-400/60]="letter === 'W'"
                    [class.bg-emerald-500/15]="letter === 'W'"
                    [class.border-white/15]="letter === 'D'"
                    [class.bg-white/5]="letter === 'D'"
                    [class.border-rose-400/60]="letter === 'L'"
                    [class.bg-rose-500/15]="letter === 'L'"
                  >
                    {{ letter }}
                  </span>
                }
              </div>
            </div>
            <div class="space-y-3">
              <p class="text-sm font-semibold">{{ m.awayTeam.shortName ?? m.awayTeam.name }}</p>
              <div class="flex flex-wrap gap-2">
                @for (letter of awayForm().sequence; track $index) {
                  <span
                    class="flex h-10 w-10 items-center justify-center rounded-full border text-xs font-semibold uppercase"
                    [class.border-emerald-400/60]="letter === 'W'"
                    [class.bg-emerald-500/15]="letter === 'W'"
                    [class.border-white/15]="letter === 'D'"
                    [class.bg-white/5]="letter === 'D'"
                    [class.border-rose-400/60]="letter === 'L'"
                    [class.bg-rose-500/15]="letter === 'L'"
                  >
                    {{ letter }}
                  </span>
                }
              </div>
            </div>
          </div>
        </section>
      </div>
    } @else {
      <div class="glass-panel rounded-3xl p-10 text-center text-sm text-ma-muted">
        Partida nao encontrada ou sem permissao na API.
        <div class="mt-6">
          <a routerLink="/" class="text-ma-accent underline-offset-4 hover:underline">Voltar ao painel</a>
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MatchDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly matchesService = inject(MatchesService);
  private readonly teamsService = inject(TeamsService);

  private subscription?: Subscription;

  readonly loading = signal(true);
  readonly match = signal<Match | undefined>(undefined);
  readonly insights = signal<Insight[]>([]);
  readonly probability = signal<WinProbability | undefined>(undefined);
  readonly momentum = signal<MomentumPoint[]>([]);
  readonly statsRows = signal<StatComparisonRow[]>([]);
  readonly homeForm = signal<TeamForm>({
    sequence: [],
    played: 0,
    points: 0,
    unbeatenRun: 0,
    goalsForAvg: 0,
    goalsAgainstAvg: 0,
  });
  readonly awayForm = signal<TeamForm>({
    sequence: [],
    played: 0,
    points: 0,
    unbeatenRun: 0,
    goalsForAvg: 0,
    goalsAgainstAvg: 0,
  });

  ngOnInit(): void {
    this.subscription = this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        filter((id) => !Number.isNaN(id)),
        tap(() => this.loading.set(true)),
        switchMap((id) =>
          this.matchesService.fetchMatch(id).pipe(
            switchMap((match) => {
              if (!match) {
                return of(null);
              }
              return forkJoin({
                match: of(match),
                homeMatches: this.teamsService.getRecentMatches$(match.homeTeam.id),
                awayMatches: this.teamsService.getRecentMatches$(match.awayTeam.id),
              });
            }),
          ),
        ),
      )
      .subscribe((bundle) => {
        if (!bundle?.match) {
          this.match.set(undefined);
          this.loading.set(false);
          return;
        }

        const { match, homeMatches, awayMatches } = bundle;
        const homeForm = deriveTeamForm(homeMatches, match.homeTeam.id);
        const awayForm = deriveTeamForm(awayMatches, match.awayTeam.id);
        const probability = estimateWinProbability(match, homeForm, awayForm);
        const insights = buildMatchInsights(match, homeForm, awayForm, probability);
        const momentum = buildSyntheticMomentumSeries(match);

        this.match.set(match);
        this.homeForm.set(homeForm);
        this.awayForm.set(awayForm);
        this.probability.set(probability);
        this.insights.set(insights);
        this.momentum.set(momentum);
        this.statsRows.set([
          { label: 'Pontos (forma)', home: homeForm.points, away: awayForm.points },
          { label: 'Media gols marcados', home: homeForm.goalsForAvg, away: awayForm.goalsForAvg },
          { label: 'Media gols sofridos', home: homeForm.goalsAgainstAvg, away: awayForm.goalsAgainstAvg },
        ]);
        this.loading.set(false);
      });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  isLive(match: Match): boolean {
    return match.status === 'IN_PLAY' || match.status === 'PAUSED';
  }

  scoreHome(match: Match): string | number {
    if (match.status === 'SCHEDULED' || match.status === 'TIMED') return '–';
    return match.score.fullTime.home ?? '–';
  }

  scoreAway(match: Match): string | number {
    if (match.status === 'SCHEDULED' || match.status === 'TIMED') return '–';
    return match.score.fullTime.away ?? '–';
  }

  statusLabel(match: Match): string {
    switch (match.status) {
      case 'IN_PLAY':
      case 'PAUSED':
        return `Ao vivo · ${match.minute ?? '?'}'`;
      case 'FINISHED':
        return 'Finalizado';
      default:
        return 'Agendado';
    }
  }
}
