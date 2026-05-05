import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { ApiService } from './api.service';
import {
  Match,
  TeamDetail,
  TeamMatchesResponse,
} from '../models/football-data.models';

@Injectable({ providedIn: 'root' })
export class TeamsService {
  private readonly api = inject(ApiService);

  getTeam$(id: number): Observable<TeamDetail | undefined> {
    return this.api.get<TeamDetail>(`/teams/${id}`).pipe(
      catchError(() => of(undefined)),
    );
  }

  getRecentMatches$(teamId: number, limit = 10): Observable<Match[]> {
    return this.api
      .get<TeamMatchesResponse>(`/teams/${teamId}/matches`, {
        limit,
      })
      .pipe(
        map((res) => res.matches ?? []),
        catchError(() => of([])),
      );
  }
}
