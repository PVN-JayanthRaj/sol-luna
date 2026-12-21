import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <a href="#main" class="skip-link">Skip to content</a>
    <header class="nav-shell">
      <div class="container nav-inner">
        <a routerLink="/" class="brand">
          <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none">
            <path d="M12 1c0 7.4 3.6 11 11 11-7.4 0-11 3.6-11 11 0-7.4-3.6-11-11-11 7.4 0 11-3.6 11-11Z" fill="currentColor" />
          </svg>
          <span>Sol &amp; Luna</span>
        </a>

        <nav aria-label="Main navigation" class="nav-links">
          <a routerLink="/" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
          <a routerLink="/" fragment="zodiac">Zodiac</a>
          <a routerLink="/references" routerLinkActive="is-active">References</a>
          <a routerLink="/glossary" routerLinkActive="is-active">Glossary</a>
          <a routerLink="/about" routerLinkActive="is-active">About</a>
        </nav>

        <a routerLink="/admin" class="nav-cta">
          Author Desk
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 18 18 6M7 6h11v11" />
          </svg>
        </a>
      </div>
    </header>
  `,
  styles: [`
    .nav-shell {
      position: sticky;
      top: 0;
      z-index: 40;
      background: var(--color-paper);
      border-bottom: 1px solid var(--color-line);
    }
    .nav-inner {
      display: flex;
      min-height: 74px;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0 1.25rem;
    }
    .brand {
      display: flex;
      min-height: 44px;
      align-items: center;
      gap: 0.625rem;
      text-decoration: none;
      color: var(--color-ink);
      font-family: var(--font-serif);
      font-size: 29px;
      font-weight: 600;
      letter-spacing: -0.035em;
      line-height: 1;
    }
    .nav-links {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0 1.9rem;
    }
    .nav-links a {
      position: relative;
      display: flex;
      min-height: 44px;
      align-items: center;
      text-decoration: none;
      font-size: 0.875rem;
      color: var(--color-muted);
      transition: color 0.15s ease;
    }
    .nav-links a:hover {
      color: var(--color-ink);
      text-decoration: underline;
      text-underline-offset: 8px;
    }
    .nav-links a.is-active {
      font-weight: 600;
      color: var(--color-ink);
    }
    .nav-links a.is-active::after {
      content: '';
      position: absolute;
      inset-inline: 0;
      bottom: 6px;
      height: 1px;
      background: var(--color-ink);
    }
    .nav-cta {
      display: inline-flex;
      min-height: 44px;
      align-items: center;
      justify-content: center;
      gap: 0.6rem;
      border-radius: 3px;
      border: 1px solid #526048;
      padding: 0 1.15rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--color-ink);
      text-decoration: none;
      transition: background-color 0.16s ease;
    }
    .nav-cta:hover {
      background: #e8ebdd;
    }
    @media (max-width: 760px) {
      .nav-links {
        order: 3;
        width: 100%;
        justify-content: space-between;
        gap: 0 0.75rem;
        border-top: 1px solid var(--color-line);
        padding-block: 0.2rem;
      }
      .nav-cta {
        padding-inline: 0.75rem;
        font-size: 0.82rem;
      }
    }
  `],
})
export class NavbarComponent {}
