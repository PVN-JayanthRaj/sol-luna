import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginResponse } from '@shared/models';

const TOKEN_KEY = 'astrology_blog_admin_token';
const USER_KEY = 'astrology_blog_admin_user';

export interface StoredAdminUser {
  username: string;
  display_name: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly tokenSignal = signal<string | null>(this.readStorage(TOKEN_KEY));
  private readonly userSignal = signal<StoredAdminUser | null>(this.readUser());

  readonly token = this.tokenSignal.asReadonly();
  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this.tokenSignal()));

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiBaseUrl}/auth/login`, { username, password })
      .pipe(
        tap((res) => {
          const user: StoredAdminUser = {
            username: res.username,
            display_name: res.display_name,
            role: res.role,
          };
          this.tokenSignal.set(res.access_token);
          this.userSignal.set(user);
          if (this.isBrowser) {
            localStorage.setItem(TOKEN_KEY, res.access_token);
            localStorage.setItem(USER_KEY, JSON.stringify(user));
          }
        })
      );
  }

  logout(): void {
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    if (this.isBrowser) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  private readStorage(key: string): string | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private readUser(): StoredAdminUser | null {
    const raw = this.readStorage(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as StoredAdminUser;
    } catch {
      return null;
    }
  }
}
