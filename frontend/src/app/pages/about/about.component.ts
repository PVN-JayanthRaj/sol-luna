import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '@shared/services';
import { ABOUT_ASSETS } from './about.assets';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-hero">
      <div class="container hero-inner">
        <div class="portrait-frame">
          <img [src]="portrait" alt="Author portrait illustration" width="136" height="136" class="portrait" />
        </div>
        <div>
          <p class="eyebrow">About Sol &amp; Luna</p>
          <h1>There’s room for wonder.</h1>
          <p class="lead">
            A family-built collaboration: years of classical Vedic and Western astrology study, paired with calm, source-backed publishing.
          </p>
        </div>
      </div>
    </section>

    <section class="container--narrow about-body">
      <div class="about-card">
        <h2>Why Both Vedic &amp; Western Astrology?</h2>
        <p>
          Too many beginners bounce between websites and feel confused when their Sun or Moon sign shifts overnight. Rather than picking sides, <strong>Sol &amp; Luna</strong> teaches both systems openly—clearly labeling every essay as <em>Vedic</em>, <em>Western</em>, or <em>Both / Comparative</em>.
        </p>
        <p>
          When you understand the astronomical anchor behind each zodiac (the equinoxes for Tropical Western, the fixed stars for Sidereal Vedic), the apparent contradiction turns into genuine depth.
        </p>
      </div>

      <div class="pillars-grid">
        <div class="pillar">
          <h3>Grounded &amp; Fear-Free</h3>
          <p>Retrogrades, eclipses, and challenging transits are framed as prompts for reflection—never doom-laden headlines.</p>
        </div>
        <div class="pillar">
          <h3>Always Source-Backed</h3>
          <p>Every essay links directly to classical treatises (<em>BPHS</em>, <em>Tetrabiblos</em>), books, and free ephemeris calculators.</p>
        </div>
        <div class="pillar">
          <h3>Built to Last</h3>
          <p>The author writes calmly through the Author Desk while the platform handles layout, references, and speed automatically.</p>
        </div>
      </div>

      <div class="credits-section">
        <h2>Credits</h2>
        <div class="credits-grid">
          <div class="credit-card">
            <p class="credit-role">Blog Owner</p>
            <h3>Author &amp; Astrologer</h3>
            <p class="credit-bio">
              Classical Vedic and Western astrology researcher curating source-backed essays and sky notes for Sol &amp; Luna.
            </p>
          </div>

          <div class="credit-card">
            <p class="credit-role">Application Designer and Developer</p>
            <h3>PVN Jayanth Raj</h3>
            <p class="credit-bio">
              Designed and built the Sol &amp; Luna platform for Astrology.
            </p>
            <div class="credit-links">
              <a href="https://jayanthrajstudio.vercel.app/" target="_blank" rel="noopener noreferrer">Portfolio</a>
              <a href="mailto:jayanth.prata@gmail.com">jayanth.prata&#64;gmail.com</a>
            </div>
          </div>
        </div>
      </div>

      <div class="cta-row">
        <a routerLink="/" class="btn btn--dark">Explore the journal</a>
        <a routerLink="/references" class="btn btn--outline">Browse resource library</a>
      </div>
    </section>
  `,
  styles: [`
    .page-hero {
      background: var(--color-sage);
      border-bottom: 1px solid var(--color-line-strong);
      padding: 3.25rem 0;
    }
    .hero-inner {
      display: flex;
      align-items: center;
      gap: 2.25rem;
    }
    .portrait-frame {
      border: 1px solid var(--color-line-frame);
      background: var(--color-sage-frame);
      padding: 6px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .portrait {
      width: 132px;
      height: 132px;
      border-radius: 50%;
      display: block;
    }
    h1 {
      font-family: var(--font-serif);
      font-size: clamp(2.5rem, 4.8vw, 3.85rem);
      font-weight: 400;
      line-height: 0.98;
      letter-spacing: -0.04em;
      margin: 0.65rem 0 0.85rem;
    }
    .lead {
      max-width: 58ch;
      color: var(--color-muted);
      margin: 0;
      font-size: 1.02rem;
    }
    .about-body {
      padding: 2.75rem 0 4rem;
    }
    .about-card {
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line);
      padding: 2rem;
      margin-bottom: 1.5rem;
    }
    h2 {
      font-family: var(--font-serif);
      font-size: 2rem;
      font-weight: 400;
      margin: 0 0 0.9rem;
      letter-spacing: -0.025em;
    }
    .about-card p {
      color: var(--color-muted);
      line-height: 1.75;
      margin: 0 0 1rem;
    }
    .about-card p:last-child {
      margin-bottom: 0;
    }
    .pillars-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.15rem;
      margin-bottom: 2rem;
    }
    .pillar {
      background: var(--color-sage);
      border: 1px solid var(--color-line-strong);
      padding: 1.35rem;
    }
    .pillar h3 {
      font-family: var(--font-serif);
      font-size: 1.4rem;
      font-weight: 400;
      margin: 0 0 0.45rem;
    }
    .pillar p {
      margin: 0;
      font-size: 0.9rem;
      color: var(--color-muted);
      line-height: 1.55;
    }
    .credits-section {
      margin-bottom: 2rem;
    }
    .credits-section h2 {
      margin-bottom: 1rem;
    }
    .credits-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.15rem;
    }
    .credit-card {
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line);
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .credit-role {
      margin: 0;
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-muted);
    }
    .credit-card h3 {
      font-family: var(--font-serif);
      font-size: 1.45rem;
      font-weight: 400;
      margin: 0;
    }
    .credit-bio {
      margin: 0.2rem 0 0;
      font-size: 0.92rem;
      color: var(--color-muted);
      line-height: 1.6;
    }
    .credit-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1.1rem;
      margin-top: 0.65rem;
    }
    .credit-links a {
      font-size: 0.875rem;
      color: var(--color-ink);
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .credit-links a:hover {
      color: var(--color-muted);
    }
    .cta-row {
      display: flex;
      gap: 0.85rem;
      flex-wrap: wrap;
    }
    @media (max-width: 768px) {
      .hero-inner {
        flex-direction: column;
        text-align: center;
      }
      .pillars-grid,
      .credits-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class AboutComponent implements OnInit {
  private readonly seo = inject(SeoService);
  readonly portrait = ABOUT_ASSETS.authorPortrait;

  ngOnInit(): void {
    this.seo.update({
      title: 'About Sol & Luna',
      description: 'Learn about the dual-system philosophy behind Sol & Luna—bridging classical Vedic and Western astrology with verified sources.',
    });
  }
}
