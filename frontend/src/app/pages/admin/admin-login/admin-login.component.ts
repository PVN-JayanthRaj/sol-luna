import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SHARED_ASSETS } from '@shared/assets/shared-assets';
import { AuthService } from '@shared/services';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="login-wrap">
      <div class="login-card">
        <img [src]="logo" alt="Sol & Luna" width="32" height="32" class="login-logo" />
        <p class="eyebrow">Author Desk</p>
        <h1>Sign In to Write</h1>
        <p class="login-sub">Draft articles, link classical references, and publish when ready.</p>

        @if (error()) {
          <div class="alert">{{ error() }}</div>
        }

        <form (ngSubmit)="submit()" class="login-form">
          <label>
            <span>Username</span>
            <input type="text" [(ngModel)]="username" name="username" required autocomplete="username" />
          </label>

          <label>
            <span>Password</span>
            <input type="password" [(ngModel)]="password" name="password" required autocomplete="current-password" />
          </label>

          <button type="submit" class="btn btn--dark submit-btn" [disabled]="loading()">
            {{ loading() ? 'Signing in...' : 'Open Author Desk' }}
          </button>
        </form>

        <p class="dev-hint">
          Local dev default: <code>admin</code> / <code>admin123</code> (change in <code>backend/.env</code> before production).
        </p>
        <a routerLink="/" class="back">&larr; Back to public blog</a>
      </div>
    </div>
  `,
  styles: [`
    .login-wrap {
      min-height: calc(100vh - 200px);
      display: grid;
      place-items: center;
      padding: 3rem 1.25rem;
    }
    .login-card {
      width: min(440px, 100%);
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line-frame);
      padding: 2.35rem 2rem;
      box-shadow: var(--shadow-plate);
      text-align: center;
    }
    .login-logo {
      margin-bottom: 0.75rem;
    }
    h1 {
      font-family: var(--font-serif);
      font-size: 2.1rem;
      margin: 0 0 0.45rem;
    }
    .login-sub {
      margin: 0 0 1.5rem;
      color: var(--ink-muted);
      font-size: 0.92rem;
    }
    .alert {
      background: #fdf0ef;
      color: #a12722;
      border: 1px solid #f3c4c2;
      border-radius: 10px;
      padding: 0.65rem 0.9rem;
      font-size: 0.86rem;
      margin-bottom: 1rem;
      text-align: left;
    }
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      text-align: left;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--ink);
    }
    input {
      padding: 0.7rem 0.9rem;
      border: 1px solid #d6cdbc;
      border-radius: 10px;
      font-size: 0.95rem;
      font-family: inherit;
    }
    input:focus {
      outline: 2px solid rgba(200, 122, 25, 0.35);
      border-color: var(--accent-vedic);
    }
    .submit-btn {
      margin-top: 0.35rem;
      width: 100%;
    }
    .dev-hint {
      margin: 1.4rem 0 0.9rem;
      font-size: 0.78rem;
      color: var(--color-muted);
      background: var(--color-sage);
      border: 1px solid var(--color-line);
      padding: 0.65rem 0.8rem;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-weight: 600;
      color: var(--ink);
    }
    .back {
      font-size: 0.86rem;
      color: var(--accent-western);
      text-decoration: none;
      font-weight: 600;
    }
  `],
})
export class AdminLoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly logo = SHARED_ASSETS.logo;
  username = '';
  password = '';
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  submit(): void {
    this.loading.set(true);
    this.error.set(null);
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/admin']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.detail || 'Invalid username or password.');
      },
    });
  }
}
