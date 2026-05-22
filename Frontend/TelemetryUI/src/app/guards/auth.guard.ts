import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated) {
    // Check if route requires admin role
    if (route.data['role'] === 'Admin' && !authService.isAdmin) {
      // User is not admin, redirect to overview
      router.navigate(['/overview']);
      return false;
    }
    return true;
  }

  // Not logged in, redirect to auth page
  router.navigate(['/auth'], { queryParams: { returnUrl: state.url } });
  return false;
};
