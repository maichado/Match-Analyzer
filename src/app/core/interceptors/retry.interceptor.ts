import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { timer, throwError } from 'rxjs';
import { retry } from 'rxjs/operators';

function shouldRetry(status: number): boolean {
  if (status === 0) return true;
  if (status >= 500) return true;
  if (status === 429) return true;
  return false;
}

export const retryInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    retry({
      count: 2,
      delay: (error: unknown, retryCount: number) => {
        const status = error instanceof HttpErrorResponse ? error.status : 0;
        if (!shouldRetry(status)) {
          return throwError(() => error);
        }
        return timer(Math.min(750, 220 * retryCount));
      },
    }),
  );
};
