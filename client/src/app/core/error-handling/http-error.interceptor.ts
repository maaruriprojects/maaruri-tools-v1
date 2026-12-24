import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/**
 * Logs HTTP failures and rethrows them so the calling service/component
 * can decide how to handle missing data or navigation. The loadingInterceptor
 * owns the loading counter via finalize(), so this interceptor must not stop it.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 0) {
        console.error('Network error:', error.message, req.url);
      } else {
        console.error(`HTTP ${error.status}:`, error.message, req.url);
      }

      return throwError(() => error);
    }),
  );
