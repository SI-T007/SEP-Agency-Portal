import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<any>(null);
  public user$ = this.userSubject.asObservable();

  constructor(private api: ApiService, private router: Router) {
    this.loadUser();
  }

  private loadUser() {
    const user = localStorage.getItem('user');
    if (user) {
      this.userSubject.next(JSON.parse(user));
    }
  }

  register(data: any): Observable<any> {
    return this.api.post('auth/register', data);
  }

  login(email: string, password: string): Observable<any> {
    return this.api.post('auth/login', { email, password }).pipe(
      tap((response: any) => {
        if (response.token) {
          localStorage.setItem('token', response.token);
          const user = {
            id: response.userId,
            role: response.userRole,
            name: response.fullName
          };
          localStorage.setItem('user', JSON.stringify(user));
          this.userSubject.next(user);
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.userSubject.next(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn();
  }

  getRole(): string | null {
    const user = this.userSubject.value;
    return user ? user.role : null;
  }

  getUserId(): string | null {
    const user = this.userSubject.value;
    return user ? user.id : null;
  }

  changePassword(data: any): Observable<any> {
    return this.api.post('auth/change-password', data);
  }
}
