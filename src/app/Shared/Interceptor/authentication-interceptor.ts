import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap, catchError, throwError } from 'rxjs';
import { AuthService } from '../Services/AuthService/auth-service';
import { Router } from '@angular/router';

export const authenticationInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const authToken = authService.getToken();
  const router = inject(Router);
  // Clone request and add authorization header
  let authReq = req;
  if (authToken) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authToken}`,
        // 'Content-Type': 'application/json',
      },
    });
  }

  // Log outgoing request
  console.log('Outgoing request:', authReq.url);

  // Handle the request
  return next(authReq).pipe(
    tap((event) => {
      console.log('Response received:', event);
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('HTTP Error:', error);

      if (error.status === 401) {
        // Handle unauthorized - you can inject router if needed
        console.log('Unauthorized access detected');
        // authService.clearSession();
        authService.clearToken();
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
