import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { addDays, format, subDays } from 'date-fns';
import { MatchesService } from '../../core/services/matches.service';
import { SearchStore } from '../../store/search.store';
import { MatchCardComponent } from '../../shared/components/match-card/match-card.component';
import { SkeletonLoaderComponent } from '../../shared/components/ui/skeleton-loader/skeleton-loader.component';

function normalizeForSearch(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
}

@Component({
  selector: 'ma-home',
  standalone: true,
  imports: [MatchCardComponent, SkeletonLoaderComponent],
  template: `
    <section class="space-y-10">
      <div class="space-y-4">
        <p class="text-xs uppercase tracking-[0.38em] text-ma-muted">Visao operacional</p>
        <h1 class="text-4xl font-semibold tracking-tight md:text-5xl">
          Painel premium para decisoes baseadas em
          <span class="text-gradient-accent"> contexto de partida</span>.
        </h1>
        <p class="max-w-2xl text-sm text-ma-muted md:text-base">
          Ao vivo, agendadas e recentes — com scoring heuristico, visual cinematico e micro UX nivel SaaS.
        </p>
      </div>

      @if (matches.error(); as errMsg) {
        <div
          class="glass-panel rounded-3xl border border-ma-danger/35 bg-ma-danger/10 p-5 text-sm text-rose-50 light:border-rose-300 light:bg-rose-500/10 light:text-rose-950"
          role="alert"
        >
          {{ errMsg }}
        </div>
      }

      <section class="space-y-4">
        <div class="flex items-center justify-between gap-4">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-ma-muted">Carrossel ao vivo</p>
            <h2 class="text-2xl font-semibold">Partidas em andamento</h2>
          </div>
          <div class="hidden rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-ma-muted md:flex">
            Scroll lateral • hover glow
          </div>
        </div>

        @if (matches.loading()) {
          <ma-skeleton-loader height="220px" hostClass="w-full" />
        } @else if (matches.error()) {
          <div class="glass-panel rounded-3xl p-8 text-sm text-ma-muted">
            Ao vivo indisponivel ate a API responder — verifique o alerta acima.
          </div>
        } @else if (!liveCarousel().length && matches.matches().length && search.query().trim()) {
          <div class="glass-panel rounded-3xl p-8 text-sm text-ma-muted">
            Nenhuma partida ao vivo corresponde ao filtro atual. Limpe a busca ou confira a grade abaixo.
          </div>
        } @else if (!liveCarousel().length) {
          <div class="glass-panel rounded-3xl p-8 text-sm text-ma-muted">
            Sem jogos ao vivo neste recorte — a API gratuita pode nao incluir ligas ao vivo no momento.
          </div>
        } @else {
          <div
            class="scrollbar-thin flex gap-4 overflow-x-auto pb-4 pt-2 [scrollbar-color:rgba(255,255,255,0.18)_transparent]"
          >
            @for (match of liveCarousel(); track trackByMatch($index, match)) {
              <div
                class="min-w-[300px] max-w-[360px] flex-shrink-0 snap-start rounded-[28px] p-[1px] shadow-[0_0_45px_rgba(34,197,94,0.22)] ring-1 ring-ma-accent/30 transition hover:shadow-[0_0_55px_rgba(59,130,246,0.35)]"
              >
                <ma-match-card [match]="match" />
              </div>
            }
          </div>
        }
      </section>

      <section class="space-y-6">
        <div class="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p class="text-xs uppercase tracking-[0.28em] text-ma-muted">Grade intelligence</p>
            <h2 class="text-2xl font-semibold">Todas no intervalo</h2>
          </div>
          <p class="text-xs text-ma-muted">
            {{ gridMatches().length }} partidas • trackBy + filtros em tempo real
            @if (search.query().trim()) {
              <span class="text-ma-accent"> · filtro: "{{ search.query().trim() }}" </span>
            }
          </p>
        </div>

        @if (matches.loading()) {
          <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            @for (s of skeletonPlaceholders; track s) {
              <ma-skeleton-loader height="220px" />
            }
          </div>
        } @else if (!gridMatches().length && matches.matches().length && search.query().trim()) {
          <div class="glass-panel rounded-3xl p-10 text-center">
            <p class="text-lg font-semibold text-white">Nenhuma partida encontrada</p>
            <p class="mt-2 text-sm text-ma-muted">
              Nao ha jogos no intervalo carregado que correspondam a "{{ search.query().trim() }}". Tente o nome
              oficial do clube, sigla (TLA) ou competicao — ou limpe a busca.
            </p>
          </div>
        } @else if (
          !gridMatches().length && !matches.matches().length && !matches.loading() && matches.error()
        ) {
          <div class="glass-panel rounded-3xl p-10 text-center text-sm text-ma-muted">
            Sem dados na grade. Corrija o problema indicado no alerta acima e atualize a pagina.
          </div>
        } @else if (!gridMatches().length && !matches.matches().length && !matches.loading()) {
          <div class="glass-panel rounded-3xl p-10 text-center text-sm text-ma-muted">
            <p class="text-lg font-semibold text-white light:text-zinc-900">
              A API devolveu zero jogos neste intervalo
            </p>
            <p class="mt-3">
              Intervalo carregado:
              <span class="font-medium text-white/90 light:text-zinc-800">{{ dateFrom }} — {{ dateTo }}</span>
              (ligas principais por defeito). No plano gratuito pode nao ha jogos agendados ou as competicoes podem
              estar restritas — confira o seu painel em football-data.org.
            </p>
            <p class="mt-3">
              Use <code class="rounded bg-white/10 px-1.5 py-0.5 text-xs text-ma-accent">ng serve</code> com perfil
              development para o token em <code class="rounded bg-white/10 px-1.5 py-0.5 text-xs">environment.development.ts</code>.
            </p>
          </div>
        } @else {
          <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            @for (match of gridMatches(); track trackByMatch($index, match)) {
              <div class="h-full">
                <ma-match-card [match]="match" />
              </div>
            }
          </div>
        }
      </section>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  protected readonly matches = inject(MatchesService);
  /** Exposto ao template: leitura direta do signal garante atualização com OnPush. */
  protected readonly search = inject(SearchStore);

  /** Intervalo enviado ao loadMatches (para empty state informativo). */
  protected dateFrom = '';
  protected dateTo = '';

  readonly skeletonPlaceholders = [1, 2, 3, 4, 5, 6];

  readonly filteredMatches = computed(() => {
    const q = normalizeForSearch(this.search.query());
    const list = this.matches.matches();
    if (!q) return list;
    const tokens = q.split(/\s+/).filter(Boolean);
    return list.filter((m) => {
      const blob = normalizeForSearch(
        [
          m.homeTeam.name,
          m.awayTeam.name,
          m.homeTeam.shortName,
          m.awayTeam.shortName,
          m.homeTeam.tla,
          m.awayTeam.tla,
          m.competition?.name,
          m.competition?.code,
        ]
          .filter(Boolean)
          .join(' '),
      );
      return tokens.every((t) => blob.includes(t));
    });
  });

  readonly liveCarousel = computed(() =>
    this.filteredMatches().filter((m) => m.status === 'IN_PLAY' || m.status === 'PAUSED'),
  );

  readonly gridMatches = computed(() => this.filteredMatches());

  ngOnInit(): void {
    this.dateFrom = format(subDays(new Date(), 14), 'yyyy-MM-dd');
    this.dateTo = format(addDays(new Date(), 21), 'yyyy-MM-dd');
    this.matches.loadMatches({ dateFrom: this.dateFrom, dateTo: this.dateTo });
  }

  trackByMatch(_index: number, match: { id: number }): number {
    return match.id;
  }
}
