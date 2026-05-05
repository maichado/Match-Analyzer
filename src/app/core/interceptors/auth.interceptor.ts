import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.footballDataBaseUrl)) {
    return next(req);
  }

  const token = environment.footballDataApiToken?.trim();
  if (!token) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        'X-Auth-Token': token,
      },
    }),
  );
};
