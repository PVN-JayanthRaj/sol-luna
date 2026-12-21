import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SystemBadgeComponent } from '@shared/components';
import { GlossaryTerm, SystemType } from '@shared/models';
import { SeoService, SkyService } from '@shared/services';

@Component({
  selector: 'app-glossary',
  standalone: true,
  imports: [FormsModule, SystemBadgeComponent],
  template: `
    <section class="page-hero">
      <div class="container">
        <p class="eyebrow">Plain-Language Dictionary</p>
        <h1>A–Z Astrology Glossary</h1>
        <p class="page-lead">
          Clear definitions of core Vedic (Sanskrit) and Western astrological terms so you never feel lost mid-essay.
        </p>
      </div>
    </section>

    <section class="container glossary-wrap">
      <div class="toolbar">
        <div class="system-pills">
          <button type="button" class="pill" [class.pill--active]="systemFilter() === null" (click)="setSystem(null)">All</button>
          <button type="button" class="pill" [class.pill--active]="systemFilter() === 'VEDIC'" (click)="setSystem('VEDIC')">Vedic</button>
          <button type="button" class="pill" [class.pill--active]="systemFilter() === 'WESTERN'" (click)="setSystem('WESTERN')">Western</button>
          <button type="button" class="pill" [class.pill--active]="systemFilter() === 'BOTH'" (click)="setSystem('BOTH')">Both</button>
        </div>

        <input
          type="search"
          class="search-input"
          placeholder="Search terms (e.g. Dasha, Trine)..."
          [ngModel]="query()"
          (ngModelChange)="onSearch($event)"
        />
      </div>

      @if (loading()) {
        <div class="state-box">Loading glossary...</div>
      } @else if (terms().length === 0) {
        <div class="state-box">No glossary entries match your search.</div>
      } @else {
        <div class="terms-grid">
          @for (item of terms(); track item.id) {
            <article class="term-card" [id]="item.slug">
              <div class="term-card__top">
                <h2>{{ item.term }}</h2>
                <app-system-badge [system]="item.system_type" [compact]="true" />
              </div>
              @if (item.sanskrit_or_origin) {
                <p class="term-origin">{{ item.sanskrit_or_origin }}</p>
              }
              <p class="term-def">{{ item.definition }}</p>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .page-hero {
      background: var(--color-sage);
      border-bottom: 1px solid var(--color-line-strong);
      padding: 3rem 0 2.75rem;
    }
    h1 {
      font-family: var(--font-serif);
      font-size: clamp(2.5rem, 4.8vw, 3.85rem);
      font-weight: 400;
      margin: 0.65rem 0 0;
      line-height: 0.98;
      letter-spacing: -0.04em;
    }
    .page-lead {
      max-width: 60ch;
      color: var(--color-muted);
      margin: 1rem 0 0;
    }
    .glossary-wrap {
      padding: 2.5rem 0 4rem;
    }
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.75rem;
    }
    .system-pills {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
    }
    .pill {
      min-height: 44px;
      padding: 0 1rem;
      border-radius: 999px;
      border: 1px solid var(--color-line);
      background: transparent;
      color: var(--color-muted);
      font-family: inherit;
      font-weight: 500;
      font-size: 0.875rem;
      cursor: pointer;
    }
    .pill--active {
      background: var(--color-ink);
      color: var(--color-paper);
      border-color: var(--color-ink);
    }
    .search-input {
      min-height: 44px;
      padding: 0 0.9rem;
      border: 1px solid var(--color-line-frame);
      background: var(--color-paper-soft);
      min-width: 260px;
      font-family: inherit;
      border-radius: 3px;
    }
    .terms-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.15rem;
    }
    .term-card {
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line);
      padding: 1.3rem 1.4rem;
    }
    .term-card__top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;
    }
    h2 {
      font-family: var(--font-serif);
      font-size: 1.55rem;
      font-weight: 400;
      margin: 0;
      color: var(--color-ink);
    }
    .term-origin {
      font-size: 0.8rem;
      color: var(--color-eyebrow);
      font-weight: 600;
      margin: 0.25rem 0 0.55rem;
    }
    .term-def {
      margin: 0;
      font-size: 0.94rem;
      color: var(--color-muted);
      line-height: 1.6;
    }
    .state-box {
      padding: 2.5rem;
      text-align: center;
      background: var(--color-paper-soft);
      border: 1px dashed var(--color-line-frame);
      color: var(--color-muted);
    }
    @media (max-width: 768px) {
      .terms-grid {
        grid-template-columns: 1fr;
      }
      .search-input {
        min-width: 100%;
      }
    }
  `],
})
export class GlossaryComponent implements OnInit {
  private readonly skyService = inject(SkyService);
  private readonly seo = inject(SeoService);

  readonly terms = signal<GlossaryTerm[]>([]);
  readonly systemFilter = signal<SystemType | null>(null);
  readonly query = signal('');
  readonly loading = signal(true);

  ngOnInit(): void {
    this.seo.update({
      title: 'A–Z Astrology Glossary',
      description: 'Plain-language glossary of Vedic (Jyotish) and Western astrological terms including Ascendant, Ayanamsha, Dasha, Nakshatra, and Trine.',
    });
    this.loadTerms();
  }

  setSystem(sys: SystemType | null): void {
    this.systemFilter.set(sys);
    this.loadTerms();
  }

  onSearch(val: string): void {
    this.query.set(val);
    this.loadTerms();
  }

  private loadTerms(): void {
    this.loading.set(true);
    this.skyService.getGlossary(this.systemFilter(), this.query()).subscribe({
      next: (items) => {
        this.terms.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.terms.set([]);
        this.loading.set(false);
      },
    });
  }
}
