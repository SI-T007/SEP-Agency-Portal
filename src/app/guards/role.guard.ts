import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isLoggedIn()) {
        router.navigate(['/login']);
        return false;
    }

    const expectedRole = route.data['role'] as string;
    const userRole = authService.getRole();

    if (userRole === expectedRole) {
        return true;
    }

    // Redirect to appropriate dashboard based on actual role
    switch (userRole) {
        case 'Admin':
            router.navigate(['/admin/dashboard']);
            break;
        case 'Agent':
            router.navigate(['/agent/dashboard']);
            break;
        case 'Seller':
            router.navigate(['/seller/dashboard']);
            break;
        default:
            router.navigate(['/']);
    }

    return false;
};
