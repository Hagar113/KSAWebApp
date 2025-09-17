import { inject, Inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../Services/AuthService/auth-service';

export const authorizeGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if(authService.getToken()){
    router.navigate(['/HomePage']);
    return true;
  }
  return false;
};
