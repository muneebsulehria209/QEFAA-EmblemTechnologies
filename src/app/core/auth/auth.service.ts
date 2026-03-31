import { Injectable, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../api/api.service';
import { API_ENDPOINTS } from '../api/endpoints';
import { tap } from 'rxjs';

interface LoginPayload {
  email: string;
  password: string;
}

// interface LoginResponse {
//   access_token: string;
//   refresh_token?: string;
//   expires_in?: number;
// }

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

  private setSession(res: any): void {
    localStorage.setItem(this.TOKEN_KEY, res.data.tokens.access_token);
    console.log('setSession', res)
    if (res.data.tokens.refresh_token) {
      localStorage.setItem(this.REFRESH_TOKEN_KEY, res.data.tokens.refresh_token);
    }
    this._isAuthenticated.set(true);
  }

  login(payload: LoginPayload) {
    return this.api.post<any>(
      API_ENDPOINTS.auth.login,
      payload
    ).pipe(
      tap(res => this.setSession(res))
    );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    this._isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  refreshToken() {
    return this.api.post<any>(
      API_ENDPOINTS.auth.refresh,
      { refresh_token: this.getRefreshToken() }
    ).pipe(
      tap(res => this.setSession(res))
    );
  }

  saveToken(res: any): void {
    localStorage.setItem('access_token', res.data.tokens.access_token);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, res.data.tokens.refresh_token);
  }
}