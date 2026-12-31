import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="container footer-inner">
        <a routerLink="/" class="footer-brand">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 1c0 7.4 3.6 11 11 11-7.4 0-11 3.6-11 11 0-7.4-3.6-11-11-11 7.4 0 11-3.6 11-11Z" fill="currentColor" />
          </svg>
          <span>Sol &amp; Luna</span>
        </a>

        <nav aria-label="Footer navigation" class="footer-links">
          <a routerLink="/references">References</a>
          <a routerLink="/glossary">Glossary</a>
          <a routerLink="/about">About</a>
          <a routerLink="/admin">Author Desk</a>
        </nav>

        <p class="footer-meta">
          For educational and reflective purposes &middot; {{ year }} &middot;
          Built by <a href="https://jayanthrajstudio.vercel.app/" target="_blank" rel="noopener noreferrer" class="footer-credit-link">JR Studio</a>
        </p>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      border-top: 1px solid var(--color-line);
      background: var(--color-paper);
      margin-top: auto;
    }
    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem 1.5rem;
      padding: 1.4rem 0;
    }
    .footer-brand {
      display: inline-flex;
      min-height: 44px;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      color: var(--color-ink);
      font-family: var(--font-serif);
      font-size: 1.5rem;
      font-weight: 600;
      letter-spacing: -0.025em;
    }
    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem 1.35rem;
    }
    .footer-links a {
      text-decoration: none;
      font-size: 0.875rem;
      color: var(--color-muted);
    }
    .footer-links a:hover {
      color: var(--color-ink);
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .footer-meta {
      margin: 0;
      font-size: 0.84rem;
      color: var(--color-muted);
    }
    .footer-credit-link {
      color: var(--color-ink);
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .footer-credit-link:hover {
      color: var(--color-muted);
    }
  `],
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
}
