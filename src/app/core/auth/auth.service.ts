import { Injectable, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../api/api.service';
import { API_ENDPOINTS } from '../api/endpoints';
import { tap } from 'rxjs';

interface LoginPayload {
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';

  private _isAuthenticated = signal<boolean>(this.hasToken());
  isAuthenticated = computed(() => this._isAuthenticated());

  constructor(
    private api: ApiService,
    private router: Router
  ) { }

  private hasToken(): boolean {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  // Centralized method to save session data
  saveToken(res: any): void {
    if (res?.data?.tokens) {
      localStorage.setItem(this.TOKEN_KEY, res.data.tokens.access_token);
      if (res.data.tokens.refresh_token) {
        localStorage.setItem(this.REFRESH_TOKEN_KEY, res.data.tokens.refresh_token);
      }
      this._isAuthenticated.set(true);
    }
  }

  login(payload: LoginPayload) {
    return this.api.post<any>(API_ENDPOINTS.auth.login, payload).pipe(
      tap(res => this.saveToken(res))
    );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    this._isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  refreshToken() {
    const refreshToken = this.getRefreshToken();
    // If no refresh token exists, we can't refresh; return an error handled by interceptor
    if (!refreshToken) {
      this.logout();
      throw new Error('No refresh token available');
    }

    return this.api.post<any>(
      API_ENDPOINTS.auth.refresh,
      { refresh_token: refreshToken }
    ).pipe(
      tap(res => this.saveToken(res))
    );
  }
}