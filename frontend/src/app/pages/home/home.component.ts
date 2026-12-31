import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ArticleCardComponent, SystemBadgeComponent } from '@shared/components';
import { ExternalLinkDirective } from '@shared/directives/external-link.directive';
import {
  ArticleCategory,
  ArticleSummary,
  Reference,
  SkySnapshot,
  SystemType,
} from '@shared/models';
import { ArticleService, ReferenceService, SeoService, SkyService } from '@shared/services';
import { HOME_ASSETS } from './home.assets';

type FeedFilter = 'ALL' | 'VEDIC' | 'WESTERN' | 'BOTH' | 'TRANSITS';

interface ZodiacSign {
  symbol: string;
  name: string;
  dates: string;
  element: string;
  modality: string;
  prompt: string;
}

interface Planet {
  symbol: string;
  name: string;
  vedicName: string;
  domain: string;
  prompt: string;
}

interface CelestialDialogItem {
  eyebrow: string;
  symbol: string;
  name: string;
  meta: string;
  prompt: string;
}

const ZODIAC_SIGNS: ZodiacSign[] = [
  { symbol: '♈', name: 'Aries', dates: 'Mar 21 – Apr 19', element: 'Fire', modality: 'Cardinal', prompt: 'Notice what you are eager to begin. What would a small, brave first step look like?' },
  { symbol: '♉', name: 'Taurus', dates: 'Apr 20 – May 20', element: 'Earth', modality: 'Fixed', prompt: 'Make time for something that grounds you. What feels worth tending slowly?' },
  { symbol: '♊', name: 'Gemini', dates: 'May 21 – Jun 20', element: 'Air', modality: 'Mutable', prompt: 'Follow one of your questions a little further. What changes when you listen before answering?' },
  { symbol: '♋', name: 'Cancer', dates: 'Jun 21 – Jul 22', element: 'Water', modality: 'Cardinal', prompt: 'Think about where you feel most at home. What would help you carry that feeling into your day?' },
  { symbol: '♌', name: 'Leo', dates: 'Jul 23 – Aug 22', element: 'Fire', modality: 'Fixed', prompt: 'Make something just for the joy of it. What would you try if nobody needed to see the result?' },
  { symbol: '♍', name: 'Virgo', dates: 'Aug 23 – Sep 22', element: 'Earth', modality: 'Mutable', prompt: 'Choose one small routine to simplify. Where would “good enough” give you more room to breathe?' },
  { symbol: '♎', name: 'Libra', dates: 'Sep 23 – Oct 22', element: 'Air', modality: 'Cardinal', prompt: 'Consider a choice you have been weighing. What do you want before you factor in everyone else?' },
  { symbol: '♏', name: 'Scorpio', dates: 'Oct 23 – Nov 21', element: 'Water', modality: 'Fixed', prompt: 'Name one feeling you have been avoiding. What becomes clearer when you give it your attention?' },
  { symbol: '♐', name: 'Sagittarius', dates: 'Nov 22 – Dec 21', element: 'Fire', modality: 'Mutable', prompt: 'Change up a familiar route or routine. What might you notice from a different vantage point?' },
  { symbol: '♑', name: 'Capricorn', dates: 'Dec 22 – Jan 19', element: 'Earth', modality: 'Cardinal', prompt: 'Look back on a goal you have made progress toward. How could you make the next step sustainable?' },
  { symbol: '♒', name: 'Aquarius', dates: 'Jan 20 – Feb 18', element: 'Air', modality: 'Fixed', prompt: 'Share an unusual idea with someone you trust. What could you learn by trying it together?' },
  { symbol: '♓', name: 'Pisces', dates: 'Feb 19 – Mar 20', element: 'Water', modality: 'Mutable', prompt: 'Leave a little unstructured time today. What shows up when you are not asking yourself to be productive?' },
];

const PLANETS: Planet[] = [
  { symbol: '☉', name: 'Sun', vedicName: 'Surya', domain: 'Vitality & Purpose', prompt: 'Where do you feel most energized and unmistakably yourself? What deserves your steady, warm attention today?' },
  { symbol: '☽', name: 'Moon', vedicName: 'Chandra', domain: 'Mind & Emotion', prompt: 'Check in with your emotional tide without judging it. What would help your nervous system feel nourished right now?' },
  { symbol: '☿', name: 'Mercury', vedicName: 'Budha', domain: 'Intellect & Speech', prompt: 'Notice the stories your mind is repeating. Is there a conversation or idea that needs clearer, gentler words?' },
  { symbol: '♀', name: 'Venus', vedicName: 'Shukra', domain: 'Love & Harmony', prompt: 'What brings quiet beauty or ease into your day? How can you share appreciation with someone—or yourself?' },
  { symbol: '♂', name: 'Mars', vedicName: 'Mangala', domain: 'Drive & Courage', prompt: 'Where is your energy asking for clear direction? Choose one honest action rather than scattering your effort.' },
  { symbol: '♃', name: 'Jupiter', vedicName: 'Guru', domain: 'Wisdom & Growth', prompt: 'What teacher, book, or perspective is widening your horizon? Where can you offer generosity without overextending?' },
  { symbol: '♄', name: 'Saturn', vedicName: 'Shani', domain: 'Discipline & Time', prompt: 'Which slow, unglamorous commitment is quietly building your foundation? What boundary would protect your focus?' },
  { symbol: '☊', name: 'Rahu', vedicName: 'North Node', domain: 'Desire & Horizon', prompt: 'Where are you feeling pulled toward unfamiliar territory? Notice the difference between curiosity and restlessness.' },
  { symbol: '☋', name: 'Ketu', vedicName: 'South Node', domain: 'Release & Insight', prompt: 'What habit or attachment have you already outgrown? What opens up when you let it fall away quietly?' },
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ArticleCardComponent, SystemBadgeComponent, ExternalLinkDirective],
  template: `
    <!-- HERO (Sol & Luna Figma design) -->
    <section aria-labelledby="hero-title" class="hero">
      <div class="container hero__grid">
        <div class="hero__copy">
          <p class="eyebrow">A Vedic &amp; Western astrology journal</p>
          <h1 id="hero-title">
            As above,<br />
            <em>so below.</em>
          </h1>
          <p class="hero__lead">
            A quiet corner of the cosmos for the curious. Explore classical Jyotish and Western astrology side by side, follow the moon, and verify every idea at the source.
          </p>
          <div class="hero__actions">
            <button type="button" class="btn btn--primary" (click)="scrollTo('journal')">
              Explore the journal
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 12h17m-6-6 6 6-6 6" />
              </svg>
            </button>
            <button type="button" class="btn btn--ghost-light" (click)="scrollTo('zodiac')">
              Meet the zodiac
            </button>
          </div>
        </div>

        <figure class="plate-figure">
          <div class="plate-frame">
            <img [src]="skyPlate" alt="Vintage celestial engraving of a sun and crescent moon" class="plate-img" width="560" height="414" />
          </div>
          <figcaption class="plate-caption">
            <span>Plate 01</span>
            <span>The sun &amp; the moon</span>
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- THE TWELVE SIGNS (Interactive Figma Zodiac Strip) -->
    <section id="zodiac" aria-labelledby="zodiac-title" class="zodiac-section">
      <div class="container">
        <div class="zodiac-head">
          <p class="eyebrow">The twelve signs</p>
          <h2 id="zodiac-title">Find your zodiac sign</h2>
        </div>

        <div class="zodiac-grid">
          @for (sign of signs; track sign.name) {
            <button
              type="button"
              class="zodiac-btn"
              aria-haspopup="dialog"
              (click)="openSign(sign)"
            >
              <span class="zodiac-circle" aria-hidden="true">{{ sign.symbol + '\uFE0E' }}</span>
              <span class="zodiac-name">{{ sign.name }}</span>
            </button>
          }
        </div>
      </div>
    </section>

    <!-- THE NINE PLANETS (Under Zodiac Strip) -->
    <section id="planets" aria-labelledby="planets-title" class="zodiac-section">
      <div class="container">
        <div class="zodiac-head">
          <p class="eyebrow">The nava grahas</p>
          <h2 id="planets-title">Meet the planets</h2>
        </div>

        <div class="planets-grid">
          @for (planet of planets; track planet.name) {
            <button
              type="button"
              class="zodiac-btn"
              aria-haspopup="dialog"
              (click)="openPlanet(planet)"
            >
              <span class="zodiac-circle" aria-hidden="true">{{ planet.symbol + '\uFE0E' }}</span>
              <span class="zodiac-name">{{ planet.name }}</span>
            </button>
          }
        </div>
      </div>
    </section>

    <!-- CURRENT SKY STRIP (Powered by FastAPI /sky-snapshot) -->
    @if (sky(); as snapshot) {
      <section aria-label="Current Sky Snapshot" class="sky-band">
        <div class="container sky-grid">
          <div class="sky-moon">
            <span class="sky-glyph" aria-hidden="true">{{ snapshot.moon.glyph }}</span>
            <div>
              <p class="sky-kicker">Current Sky &middot; {{ snapshot.date }}</p>
              <h2 class="sky-title">{{ snapshot.moon.name }}</h2>
              <p class="sky-sub">{{ snapshot.moon.vedic_paksha }} &middot; {{ snapshot.moon.illumination_pct }}% illuminated</p>
              <p class="sky-guidance">{{ snapshot.moon.guidance }}</p>
            </div>
          </div>

          <div class="sky-notes">
            @for (note of snapshot.highlights; track note.id) {
              <div class="sky-note">
                <div class="sky-note__top">
                  <span class="sky-note__badge">{{ note.badge }}</span>
                  <app-system-badge [system]="note.system_type" [compact]="true" />
                </div>
                <h3>{{ note.headline }}</h3>
                <p>{{ note.detail }}</p>
              </div>
            }
          </div>
        </div>
      </section>
    }

    <!-- THE JOURNAL (Filterable Feed from FastAPI) -->
    <section id="journal" aria-labelledby="journal-title" class="container journal-section">
      <p class="eyebrow">Notes from the cosmos</p>
      <div class="journal-head">
        <h2 id="journal-title" class="section-heading">The Journal</h2>

        <div role="group" aria-label="Filter articles" class="filter-pills">
          @for (tab of filterTabs; track tab.key) {
            <button
              type="button"
              class="pill"
              [class.pill--active]="activeFilter() === tab.key"
              [attr.aria-pressed]="activeFilter() === tab.key"
              (click)="selectFilter(tab.key)"
            >
              {{ tab.label }}
            </button>
          }
        </div>
      </div>

      @if (loading()) {
        <div class="state-box">Loading essays from the journal...</div>
      } @else if (error()) {
        <div class="state-box state-box--error">{{ error() }}</div>
      } @else if (articles().length === 0) {
        <div class="state-box">No published essays match this filter yet.</div>
      } @else {
        <div class="articles-grid">
          @for (article of articles(); track article.id) {
            <app-article-card [article]="article" [highlight]="article.is_bridge_series" />
          }
        </div>
        @if (currentPage() < totalPages()) {
          <div style="margin-top: 2.25rem; text-align: center;">
            <button type="button" class="btn btn--outline" [disabled]="loadingMore()" (click)="loadMore()">
              {{ loadingMore() ? 'Loading more...' : 'Load more essays' }}
            </button>
          </div>
        }
      }
    </section>

    <!-- REFERENCES & RESOURCE LIBRARY PREVIEW -->
    @if (previewRefs().length > 0) {
      <section aria-labelledby="refs-preview-title" class="refs-section">
        <div class="container">
          <div class="refs-head">
            <div>
              <p class="eyebrow">Sources &amp; Calculators</p>
              <h2 id="refs-preview-title" class="section-heading">The Resource Library</h2>
            </div>
            <a routerLink="/references" class="btn btn--outline">
              Browse all references
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 12h17m-6-6 6 6-6 6" />
              </svg>
            </a>
          </div>

          <div class="refs-grid">
            @for (ref of previewRefs(); track ref.id) {
              <article class="ref-mini">
                <div class="ref-mini__top">
                  <span class="ref-mini__cat">{{ ref.category }}</span>
                  <app-system-badge [system]="ref.system_type" [compact]="true" />
                </div>
                @if (ref.url) {
                  <a [href]="ref.url" appExternalLink class="ref-mini__title">{{ ref.title }} &#8599;</a>
                } @else {
                  <span class="ref-mini__title">{{ ref.title }}</span>
                }
                <p class="ref-mini__note">{{ ref.notes }}</p>
              </article>
            }
          </div>
        </div>
      </section>
    }

    <!-- ABOUT SOL & LUNA (Figma closing band) -->
    <section id="about" aria-labelledby="about-title" class="about-band">
      <div class="about-inner">
        <p class="eyebrow">About Sol &amp; Luna</p>
        <h2 id="about-title">There’s room for wonder.</h2>
        <p>
          Sol &amp; Luna is a family-run astrology journal bridging classical Vedic (Jyotish) and Western traditions. We look to the sky for prompts, not predictions, and ground every essay in classical texts and open astronomical tools.
        </p>
        <div class="about-links">
          <a routerLink="/about" class="btn btn--dark">Meet the Author</a>
          <a routerLink="/glossary" class="btn btn--ghost-light">Read the A–Z Glossary</a>
        </div>
      </div>
    </section>

    <!-- ZODIAC & PLANET REFLECTION DIALOG (Native <dialog> from Figma) -->
    <dialog
      #signDialog
      aria-labelledby="dialog-title"
      class="sign-dialog"
      (close)="selectedItem.set(null)"
      (click)="onDialogBackdropClick($event)"
    >
      @if (selectedItem(); as item) {
        <div class="sign-dialog__body">
          <button type="button" class="dialog-close" aria-label="Close details" (click)="closeDialog()">
            &times;
          </button>
          <p class="eyebrow">{{ item.eyebrow }}</p>
          <h2 id="dialog-title" class="dialog-title">
            <span class="dialog-symbol" aria-hidden="true">{{ item.symbol + '\uFE0E' }}</span>
            {{ item.name }}
          </h2>
          <p class="dialog-meta">{{ item.meta }}</p>
          <h3 class="dialog-sub">A moment to reflect</h3>
          <p class="dialog-prompt">{{ item.prompt }}</p>
        </div>
      }
    </dialog>
  `,
  styles: [`
    /* Hero Band */
    .hero {
      border-bottom: 1px solid var(--color-line-strong);
      background: var(--color-sage);
    }
    .hero__grid {
      display: grid;
      align-items: center;
      gap: 2.5rem;
      padding-block: 2.75rem;
    }
    @media (min-width: 768px) {
      .hero__grid {
        grid-template-columns: 0.95fr 1.05fr;
        gap: 2.25rem;
        padding-block: 3.5rem;
      }
    }
    @media (min-width: 1024px) {
      .hero__grid {
        padding-block: 3.9rem;
      }
    }
    .hero__copy {
      max-width: 570px;
    }
    h1 {
      margin: 1.25rem 0 0;
      font-family: var(--font-serif);
      font-size: clamp(3.4rem, 6.3vw, 6.15rem);
      font-weight: 400;
      line-height: 0.88;
      letter-spacing: -0.055em;
      color: var(--color-ink);
    }
    h1 em {
      font-weight: 400;
      font-style: italic;
      color: #4b5d43;
    }
    .hero__lead {
      margin: 1.5rem 0 0;
      max-width: 410px;
      font-size: 1.0625rem;
      line-height: 1.75;
      color: var(--color-muted);
    }
    .hero__actions {
      margin-top: 1.75rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.65rem 1.25rem;
    }
    .plate-figure {
      margin: 0;
      min-width: 0;
    }
    .plate-frame {
      border: 1px solid var(--color-line-frame);
      background: var(--color-sage-frame);
      padding: 7px;
      box-shadow: var(--shadow-plate);
    }
    .plate-img {
      display: block;
      width: 100%;
      height: auto;
    }
    .plate-caption {
      margin-top: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      color: var(--color-eyebrow);
    }

    /* Twelve Signs Strip */
    .zodiac-section {
      border-bottom: 1px solid var(--color-line);
      padding: 2.25rem 0 2.5rem;
    }
    .zodiac-head {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    .zodiac-head h2 {
      margin: 0.4rem 0 0;
      font-family: var(--font-serif);
      font-size: clamp(2.4rem, 4vw, 3.15rem);
      font-weight: 400;
      line-height: 1;
      letter-spacing: -0.04em;
    }
    .zodiac-grid {
      margin-top: 1.75rem;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem 0.75rem;
    }
    @media (min-width: 640px) {
      .zodiac-grid {
        grid-template-columns: repeat(6, 1fr);
      }
    }
    @media (min-width: 1200px) {
      .zodiac-grid {
        grid-template-columns: repeat(12, 1fr);
      }
    }
    .planets-grid {
      margin-top: 1.75rem;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem 0.75rem;
    }
    @media (min-width: 640px) {
      .planets-grid {
        grid-template-columns: repeat(5, 1fr);
      }
    }
    @media (min-width: 1024px) {
      .planets-grid {
        grid-template-columns: repeat(9, 1fr);
      }
    }
    .zodiac-btn {
      display: flex;
      min-height: 44px;
      cursor: pointer;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      background: transparent;
      border: none;
      padding: 0.25rem;
      font-family: inherit;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-ink);
    }
    .zodiac-circle {
      display: grid;
      width: 52px;
      height: 52px;
      place-items: center;
      border-radius: 999px;
      border: 1px solid var(--color-line-circle);
      background: var(--color-sage-frame);
      font-family: var(--font-symbol);
      font-size: 26px;
      line-height: 1;
      color: #42533d;
      transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
    }
    .zodiac-btn:hover .zodiac-circle {
      border-color: var(--color-ink);
      background: var(--color-ink);
      color: var(--color-paper);
    }

    /* Current Sky Strip */
    .sky-band {
      border-bottom: 1px solid var(--color-line);
      background: var(--color-paper-soft);
      padding: 1.75rem 0;
    }
    .sky-grid {
      display: grid;
      grid-template-columns: 1fr 2fr;
      gap: 1.75rem;
      align-items: start;
    }
    .sky-moon {
      display: flex;
      gap: 0.9rem;
      align-items: flex-start;
      padding-right: 1.25rem;
      border-right: 1px solid var(--color-line);
    }
    .sky-glyph {
      font-size: 2.3rem;
      line-height: 1;
      margin-top: 0.15rem;
    }
    .sky-kicker {
      margin: 0;
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--color-eyebrow);
    }
    .sky-title {
      margin: 0.15rem 0 0;
      font-family: var(--font-serif);
      font-size: 1.65rem;
      font-weight: 400;
      line-height: 1.1;
    }
    .sky-sub {
      margin: 0.25rem 0 0.3rem;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--color-muted);
    }
    .sky-guidance {
      margin: 0;
      font-size: 0.84rem;
      color: var(--color-muted);
      line-height: 1.45;
    }
    .sky-notes {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.9rem;
    }
    .sky-note {
      border: 1px solid var(--color-line);
      background: var(--color-paper);
      padding: 0.85rem 1rem;
    }
    .sky-note__top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.35rem;
      flex-wrap: wrap;
      margin-bottom: 0.45rem;
    }
    .sky-note__badge {
      font-size: 0.68rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-eyebrow);
    }
    .sky-note h3 {
      margin: 0 0 0.25rem;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--color-ink);
    }
    .sky-note p {
      margin: 0;
      font-size: 0.8rem;
      color: var(--color-muted);
      line-height: 1.45;
    }

    /* Journal Section */
    .journal-section {
      padding: 2.75rem 0 3.75rem;
    }
    .journal-head {
      margin: 0.5rem 0 1.65rem;
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
    }
    .filter-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .pill {
      min-height: 44px;
      cursor: pointer;
      border-radius: 999px;
      border: 1px solid var(--color-line);
      background: transparent;
      padding: 0 1.05rem;
      font-family: inherit;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-muted);
      transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
    }
    .pill:hover {
      background: var(--color-sage);
    }
    .pill--active {
      border-color: var(--color-ink);
      background: var(--color-ink);
      color: var(--color-paper);
    }
    .articles-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2rem 1.5rem;
    }
    .state-box {
      border: 1px dashed var(--color-line-frame);
      background: var(--color-paper-soft);
      padding: 2.5rem;
      text-align: center;
      color: var(--color-muted);
    }
    .state-box--error {
      color: #7c382e;
      border-color: #c9a199;
    }

    /* References Preview */
    .refs-section {
      border-top: 1px solid var(--color-line);
      padding: 3rem 0 3.75rem;
    }
    .refs-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.75rem;
    }
    .refs-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
    }
    .ref-mini {
      border: 1px solid var(--color-line);
      background: var(--color-paper-soft);
      padding: 1.15rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .ref-mini__top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }
    .ref-mini__cat {
      font-size: 0.7rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-eyebrow);
    }
    .ref-mini__title {
      font-family: var(--font-serif);
      font-size: 1.25rem;
      font-weight: 500;
      color: var(--color-ink);
      text-decoration: none;
      line-height: 1.2;
    }
    a.ref-mini__title:hover {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .ref-mini__note {
      margin: 0;
      font-size: 0.85rem;
      color: var(--color-muted);
      line-height: 1.5;
    }

    /* About Closing Band */
    .about-band {
      border-top: 1px solid var(--color-line);
      background: var(--color-sage);
    }
    .about-inner {
      max-width: 850px;
      margin-inline: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 3.5rem 1.5rem 4rem;
    }
    .about-inner h2 {
      margin: 0.55rem 0 0;
      font-family: var(--font-serif);
      font-size: clamp(2.8rem, 5vw, 3.65rem);
      font-weight: 400;
      line-height: 1;
      letter-spacing: -0.04em;
    }
    .about-inner p:not(.eyebrow) {
      margin: 1rem 0 0;
      max-width: 560px;
      line-height: 1.75;
      color: var(--color-muted);
    }
    .about-links {
      margin-top: 1.75rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.75rem 1.25rem;
    }

    /* Native Reflection Dialog */
    .sign-dialog {
      position: fixed;
      inset: 0;
      margin: auto;
      max-height: 85dvh;
      width: min(calc(100% - 2rem), 40rem);
      overflow-y: auto;
      border: 1px solid #a8af95;
      background: var(--color-paper);
      padding: 0;
      color: var(--color-ink);
      box-shadow: 0 24px 55px rgba(23, 37, 25, 0.28);
    }
    .sign-dialog::backdrop {
      background: rgba(23, 37, 25, 0.65);
    }
    .sign-dialog__body {
      position: relative;
      padding: 2rem 2.25rem 2.25rem;
    }
    .dialog-close {
      position: absolute;
      top: 0.5rem;
      right: 0.5rem;
      display: grid;
      width: 44px;
      height: 44px;
      cursor: pointer;
      place-items: center;
      border-radius: 999px;
      border: none;
      background: transparent;
      font-size: 1.65rem;
      color: var(--color-ink);
    }
    .dialog-close:hover {
      background: var(--color-sage);
    }
    .dialog-title {
      margin: 1rem 0 0;
      font-family: var(--font-serif);
      font-size: 3.4rem;
      font-weight: 400;
      line-height: 1;
    }
    .dialog-symbol {
      margin-right: 0.65rem;
      font-family: var(--font-symbol);
      font-size: 2.3rem;
    }
    .dialog-meta {
      margin: 1rem 0 0;
      font-size: 1rem;
      font-weight: 500;
      color: var(--color-muted);
    }
    .dialog-sub {
      margin: 1.5rem 0 0;
      font-family: var(--font-serif);
      font-size: 1.85rem;
      font-weight: 400;
    }
    .dialog-prompt {
      margin: 0.5rem 0 0;
      line-height: 1.7;
      color: var(--color-muted);
    }

    @media (max-width: 1024px) {
      .sky-grid {
        grid-template-columns: 1fr;
      }
      .sky-moon {
        border-right: none;
        border-bottom: 1px solid var(--color-line);
        padding-right: 0;
        padding-bottom: 1rem;
      }
      .sky-notes {
        grid-template-columns: 1fr;
      }
      .articles-grid, .refs-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    @media (max-width: 640px) {
      .articles-grid, .refs-grid {
        grid-template-columns: 1fr;
      }
      .sign-dialog__body {
        padding: 1.75rem 1.5rem 2rem;
      }
    }
  `],
})
export class HomeComponent implements OnInit {
  private readonly articleService = inject(ArticleService);
  private readonly referenceService = inject(ReferenceService);
  private readonly skyService = inject(SkyService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);

  @ViewChild('signDialog') signDialog?: ElementRef<HTMLDialogElement>;

  readonly skyPlate = HOME_ASSETS.skyPlate;
  readonly signs = ZODIAC_SIGNS;
  readonly planets = PLANETS;

  readonly filterTabs: { key: FeedFilter; label: string }[] = [
    { key: 'ALL', label: 'All Posts' },
    { key: 'VEDIC', label: 'Vedic' },
    { key: 'WESTERN', label: 'Western' },
    { key: 'BOTH', label: 'Comparative' },
    { key: 'TRANSITS', label: 'Planetary Transits' },
  ];

  readonly activeFilter = signal<FeedFilter>('ALL');
  readonly selectedItem = signal<CelestialDialogItem | null>(null);
  readonly articles = signal<ArticleSummary[]>([]);
  readonly previewRefs = signal<Reference[]>([]);
  readonly sky = signal<SkySnapshot | null>(null);
  readonly loading = signal(true);
  readonly loadingMore = signal(false);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.seo.update({
      title: 'An Astrology Journal — Vedic & Western',
      description: 'Sol & Luna is an astrology journal for the curious. Explore Vedic (Jyotish) and Western astrology, lunar phases, the zodiac, and curated classical references.',
    });

    this.route.queryParamMap.subscribe((params) => {
      const sys = params.get('system')?.toUpperCase();
      if (sys === 'VEDIC' || sys === 'WESTERN' || sys === 'BOTH') {
        this.selectFilter(sys);
      } else {
        this.loadFeed('ALL');
      }
    });

    this.loadSkySnapshot();
    this.loadPreviewReferences();
  }

  openSign(sign: ZodiacSign): void {
    this.openDialogItem({
      eyebrow: 'The zodiac',
      symbol: sign.symbol,
      name: sign.name,
      meta: `${sign.dates} · ${sign.element} · ${sign.modality}`,
      prompt: sign.prompt,
    });
  }

  openPlanet(planet: Planet): void {
    this.openDialogItem({
      eyebrow: 'The nine grahas',
      symbol: planet.symbol,
      name: planet.name,
      meta: `${planet.vedicName} · ${planet.domain}`,
      prompt: planet.prompt,
    });
  }

  private openDialogItem(item: CelestialDialogItem): void {
    this.selectedItem.set(item);
    setTimeout(() => {
      const el = this.signDialog?.nativeElement;
      if (el && !el.open) {
        el.showModal();
      }
    });
  }

  closeDialog(): void {
    this.signDialog?.nativeElement.close();
  }

  onDialogBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeDialog();
    }
  }

  scrollTo(id: string): void {
    if (typeof document === 'undefined') return;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  selectFilter(filter: FeedFilter): void {
    this.activeFilter.set(filter);
    this.loadFeed(filter, 1);
  }

  loadMore(): void {
    if (this.loadingMore() || this.currentPage() >= this.totalPages()) {
      return;
    }
    this.loadFeed(this.activeFilter(), this.currentPage() + 1, true);
  }

  private loadFeed(filter: FeedFilter, page = 1, append = false): void {
    if (append) {
      this.loadingMore.set(true);
    } else {
      this.loading.set(true);
    }
    this.error.set(null);

    const query =
      filter === 'TRANSITS'
        ? { category: 'TRANSITS' as ArticleCategory, page, page_size: 12 }
        : filter === 'ALL'
          ? { page, page_size: 12 }
          : { system: filter as SystemType, page, page_size: 12 };

    this.articleService.listPublic(query).subscribe({
      next: (res) => {
        this.articles.update((prev) => (append ? [...prev, ...res.items] : res.items));
        this.currentPage.set(res.page);
        this.totalPages.set(res.total_pages);
        this.loading.set(false);
        this.loadingMore.set(false);
      },
      error: () => {
        this.error.set('Unable to reach the journal API. Start the FastAPI backend at http://localhost:8000 to view articles.');
        this.loading.set(false);
        this.loadingMore.set(false);
      },
    });
  }

  private loadSkySnapshot(): void {
    this.skyService.getSkySnapshot().subscribe({
      next: (data) => this.sky.set(data),
      error: () => this.sky.set(null),
    });
  }

  private loadPreviewReferences(): void {
    this.referenceService.list().subscribe({
      next: (refs) => this.previewRefs.set(refs.slice(0, 6)),
      error: () => this.previewRefs.set([]),
    });
  }
}
