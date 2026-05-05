import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ErrorStore } from '../../store/error.store';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const errors = inject(ErrorStore);
  return next(req).pipe(
    catchError((err: unknown) => {
      const httpErr = err instanceof HttpErrorResponse ? err : undefined;
      const payload = httpErr?.error as { message?: string } | undefined;
      const msg =
        typeof payload?.message === 'string'
          ? payload.message
          : httpErr?.message ?? 'Erro de rede';
      errors.report(msg);
      return throwError(() => err);
    }),
  );
};
