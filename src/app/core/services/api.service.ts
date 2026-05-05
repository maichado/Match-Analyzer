import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SKIP_HTTP_CACHE } from '../http/http-context.tokens';

export type ApiParams = Record<string, string | number | boolean | undefined | null>;

export interface ApiGetOptions {
  /** Evita resposta antiga em cache ao mudar token ou filtros. */
  skipCache?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.footballDataBaseUrl;

  get<T>(path: string, params?: ApiParams, options?: ApiGetOptions): Observable<T> {
    let httpParams = new HttpParams();
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === '') continue;
        httpParams = httpParams.set(key, String(value));
      }
    }

    const context =
      options?.skipCache === true ? new HttpContext().set(SKIP_HTTP_CACHE, true) : undefined;

    return this.http.get<T>(`${this.baseUrl}${path}`, {
      params: httpParams,
      ...(context ? { context } : {}),
    });
  }
}
