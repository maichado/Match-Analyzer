import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, tap } from 'rxjs/operators';
import { of } from 'rxjs';
import { FOOTBALL_DATA_DEFAULT_COMPETITION_IDS } from '../football-data.constants';
import { Match, MatchesResponse } from '../models/football-data.models';
import { ApiService } from './api.service';

export interface MatchesQuery {
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  competitions?: string;
}

@Injectable({ providedIn: 'root' })
export class MatchesService {
  private readonly api = inject(ApiService);

  private readonly matchesSignal = signal<Match[]>([]);
  readonly matches = this.matchesSignal.asReadonly();

  readonly loading = signal(false);

  private readonly errorSignal = signal<string | null>(null);
  readonly error = this.errorSignal.asReadonly();

  readonly liveMatches = computed(() =>
    this.matchesSignal().filter((m) => m.status === 'IN_PLAY' || m.status === 'PAUSED'),
  );

  readonly upcomingMatches = computed(() =>
    this.matchesSignal().filter((m) => m.status === 'SCHEDULED' || m.status === 'TIMED'),
  );

  readonly finishedMatches = computed(() =>
    this.matchesSignal().filter((m) => m.status === 'FINISHED'),
  );

  loadMatches(query: MatchesQuery): void {
    this.loading.set(true);
    this.errorSignal.set(null);
    const competitions =
      query.competitions?.trim() || FOOTBALL_DATA_DEFAULT_COMPETITION_IDS;

    this.api
      .get<MatchesResponse>(
        '/matches',
        {
          dateFrom: query.dateFrom,
          dateTo: query.dateTo,
          status: query.status,
          competitions,
        },
        { skipCache: true },
      )
      .pipe(
        tap((res) => this.matchesSignal.set(res.matches ?? [])),
        catchError((err: unknown) => {
          this.matchesSignal.set([]);
          const httpErr = err instanceof HttpErrorResponse ? err : undefined;
          const bodyMsg =
            httpErr?.error &&
            typeof httpErr.error === 'object' &&
            httpErr.error !== null &&
            'message' in httpErr.error &&
            typeof (httpErr.error as { message?: unknown }).message === 'string'
              ? (httpErr.error as { message: string }).message
              : undefined;

          let msg =
            bodyMsg ??
            (httpErr?.status === 403
              ? 'Acesso negado (403). Confira se o token esta correto e se seu plano permite essas competicoes.'
              : httpErr?.status === 429
                ? 'Limite de requisicoes (429). Aguarde um minuto e atualize a pagina.'
                : 'Nao foi possivel carregar as partidas.');

          if (!bodyMsg && httpErr?.status && httpErr.status >= 500) {
            msg = `Erro no servidor Football-Data (${httpErr.status}). Tente novamente em instantes.`;
          }

          this.errorSignal.set(msg);
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe();
  }

  fetchMatch(id: number) {
    return this.api.get<Match>(`/matches/${id}`).pipe(
      catchError(() => {
        this.errorSignal.set('Partida indisponivel.');
        return of(undefined);
      }),
    );
  }
}
