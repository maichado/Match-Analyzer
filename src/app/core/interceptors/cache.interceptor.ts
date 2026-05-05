import {
  HttpEvent,
  HttpInterceptorFn,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { SKIP_HTTP_CACHE } from '../http/http-context.tokens';

interface CacheEntry {
  expiresAt: number;
  response: HttpResponse<unknown>;
}

const ttlMs = 90_000;

function cacheStore(): Map<string, CacheEntry> {
  const globalKey = '__maHttpCache';
  const g = globalThis as unknown as Record<string, Map<string, CacheEntry>>;
  if (!g[globalKey]) {
    g[globalKey] = new Map();
  }
  return g[globalKey];
}

export const cacheInterceptor: HttpInterceptorFn = (req, next): Observable<HttpEvent<unknown>> => {
  if (req.method !== 'GET' || req.context.get(SKIP_HTTP_CACHE)) {
    return next(req);
  }

  const key = req.urlWithParams;
  const store = cacheStore();
  const hit = store.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return of(hit.response.clone());
  }

  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse && event.status === 200) {
        store.set(key, { expiresAt: Date.now() + ttlMs, response: event.clone() });
      }
    }),
  );
};
