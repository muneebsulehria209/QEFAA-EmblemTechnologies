import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError, switchMap, BehaviorSubject, filter, take } from 'rxjs';
import { AuthService } from './auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

let isRefreshing = false;
const refreshTokenSubject: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);

  const token = authService.getToken();
  let authReq = req;
  
  if (token) {
    authReq = addTokenHeader(req, token);
  }

  return next(authReq).pipe(
    catchError((error) => {
      // 1. If the error is 401 and it's NOT a login attempt
      if (error instanceof HttpErrorResponse && error.status === 401 && !req.url.includes('/auth/login')) {
        
        // 2. If the Refresh Token call itself returns 401, logout immediately
        if (req.url.includes('/auth/refresh')) {
          authService.logout();
          return throwError(() => error);
        }

        return handle401Error(authReq, next, authService, snackBar, router);
      }
      return throwError(() => error);
    })
  );
};

const addTokenHeader = (request: HttpRequest<any>, token: string) => {
  return request.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });
};

const handle401Error = (
  request: HttpRequest<any>, 
  next: HttpHandlerFn, 
  authService: AuthService, 
  snackBar: MatSnackBar,
  router: Router
) => {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    return authService.refreshToken().pipe(
      switchMap((res: any) => {
        isRefreshing = false;
        
        const newToken = res.data.tokens.access_token;
        authService.saveToken(res);
        refreshTokenSubject.next(newToken);
        
        return next(addTokenHeader(request, newToken));
      }),
      catchError((err) => {
        isRefreshing = false;
        authService.logout();
        snackBar.open('Session expired. Please login again.', 'Close', { duration: 3000 });
        router.navigate(['/login']); // Explicitly redirect
        return throwError(() => err);
      })
    );
  } else {
    // Queue subsequent requests while refreshing
    return refreshTokenSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap((token) => next(addTokenHeader(request, token!)))
    );
  }
};