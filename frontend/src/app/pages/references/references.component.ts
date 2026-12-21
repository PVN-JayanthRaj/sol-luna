import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SHARED_ASSETS } from '@shared/assets/shared-assets';
import { SystemBadgeComponent } from '@shared/components';
import { ExternalLinkDirective } from '@shared/directives/external-link.directive';
import {
  REFERENCE_CATEGORY_LABELS,
  Reference,
  ReferenceCategory,
  SystemType,
} from '@shared/models';
import { ReferenceService, SeoService } from '@shared/services';

@Component({
  selector: 'app-references',
  standalone: true,
  imports: [FormsModule, SystemBadgeComponent, ExternalLinkDirective],
  template: `
    <section class="page-hero">
      <div class="container">
        <p class="eyebrow">Curated Library</p>
        <h1>References, Classical Texts &amp; Tools</h1>
        <p class="page-lead">
          A living directory automatically synced with every essay published on Sol &amp; Luna. Filter by category, tradition, or keyword to verify sources and cast accurate charts.
        </p>
      </div>
    </section>

    <section class="container refs-content">
      <div class="toolbar">
        <div class="category-tabs">
          <button type="button" class="pill" [class.pill--active]="selectedCategory() === null" (click)="setCategory(null)">
            All Categories
          </button>
          @for (cat of categories; track cat.key) {
            <button type="button" class="pill" [class.pill--active]="selectedCategory() === cat.key" (click)="setCategory(cat.key)">
              {{ cat.label }}
            </button>
          }
        </div>

        <div class="toolbar-right">
          <select class="select" [ngModel]="selectedSystem() ?? ''" (ngModelChange)="setSystem($event)" aria-label="Filter by astrological system">
            <option value="">All Systems</option>
            <option value="VEDIC">Vedic (Jyotish)</option>
            <option value="WESTERN">Western</option>
            <option value="BOTH">Both / Comparative</option>
          </select>

          <input
            type="search"
            class="search-input"
            placeholder="Search texts, authors, tools..."
            [ngModel]="searchText()"
            (ngModelChange)="onSearch($event)"
          />
        </div>
      </div>

      @if (loading()) {
        <div class="state-box">Loading reference library...</div>
      } @else if (error()) {
        <div class="state-box">{{ error() }}</div>
      } @else if (references().length === 0) {
        <div class="state-box">No references match your current filter.</div>
      } @else {
        <div class="refs-grid">
          @for (ref of references(); track ref.id) {
            <article class="ref-card">
              <div class="ref-card__top">
                <span class="ref-card__cat">{{ categoryLabel(ref.category) }}</span>
                <app-system-badge [system]="ref.system_type" [compact]="true" />
              </div>

              @if (ref.url) {
                <h2>
                  <a [href]="ref.url" appExternalLink class="ref-card__link">
                    {{ ref.title }}
                    <img [src]="externalIcon" alt="" width="14" height="14" />
                  </a>
                </h2>
              } @else {
                <h2>{{ ref.title }}</h2>
              }

              @if (ref.author_or_source) {
                <p class="ref-card__author">{{ ref.author_or_source }}</p>
              }

              <p class="ref-card__notes">{{ ref.notes }}</p>

              <div class="ref-card__foot">
                <span class="cite-count">
                  Cited in {{ ref.article_count }} {{ ref.article_count === 1 ? 'article' : 'articles' }}
                </span>
                @if (ref.url) {
                  <a [href]="ref.url" appExternalLink class="visit-link">Visit resource &rarr;</a>
                } @else {
                  <span class="print-tag">Print / Classical Edition</span>
                }
              </div>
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
      line-height: 0.98;
      letter-spacing: -0.04em;
      margin: 0.65rem 0 0;
      color: var(--color-ink);
    }
    .page-lead {
      max-width: 64ch;
      color: var(--color-muted);
      margin: 1rem 0 0;
      font-size: 1rem;
      line-height: 1.7;
    }
    .refs-content {
      padding: 2.5rem 0 4rem;
    }
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1.75rem;
    }
    .category-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }
    .pill {
      min-height: 44px;
      padding: 0 1rem;
      border-radius: 999px;
      border: 1px solid var(--color-line);
      background: transparent;
      color: var(--color-muted);
      font-family: inherit;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
    }
    .pill:hover {
      background: var(--color-sage);
    }
    .pill--active {
      background: var(--color-ink);
      color: var(--color-paper);
      border-color: var(--color-ink);
    }
    .toolbar-right {
      display: flex;
      gap: 0.65rem;
      flex-wrap: wrap;
    }
    .select, .search-input {
      min-height: 44px;
      padding: 0 0.85rem;
      border: 1px solid var(--color-line-frame);
      background: var(--color-paper-soft);
      color: var(--color-ink);
      font-family: inherit;
      font-size: 0.88rem;
      border-radius: 3px;
    }
    .search-input {
      min-width: 240px;
    }
    .refs-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.25rem;
    }
    .ref-card {
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line);
      padding: 1.35rem 1.45rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .ref-card__top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }
    .ref-card__cat {
      font-size: 0.72rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--color-eyebrow);
    }
    h2 {
      font-family: var(--font-serif);
      font-size: 1.55rem;
      font-weight: 400;
      line-height: 1.15;
      margin: 0.2rem 0 0;
    }
    .ref-card__link {
      text-decoration: none;
      color: var(--color-ink);
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }
    .ref-card__link:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .ref-card__author {
      margin: 0;
      font-size: 0.85rem;
      font-style: italic;
      color: var(--color-muted);
    }
    .ref-card__notes {
      margin: 0.2rem 0 0.75rem;
      font-size: 0.92rem;
      line-height: 1.6;
      color: var(--color-muted);
      flex: 1;
    }
    .ref-card__foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 0.85rem;
      border-top: 1px solid var(--color-line);
      font-size: 0.82rem;
    }
    .cite-count {
      color: var(--color-eyebrow);
      font-weight: 600;
    }
    .visit-link {
      color: var(--color-ink);
      font-weight: 600;
      text-decoration: underline;
      text-decoration-color: #6b765d;
      text-underline-offset: 4px;
    }
    .print-tag {
      color: var(--color-muted);
      font-style: italic;
    }
    .state-box {
      padding: 2.5rem;
      text-align: center;
      background: var(--color-paper-soft);
      border: 1px dashed var(--color-line-frame);
      color: var(--color-muted);
    }
    @media (max-width: 768px) {
      .refs-grid {
        grid-template-columns: 1fr;
      }
      .search-input {
        min-width: 100%;
      }
    }
  `],
})
export class ReferencesComponent implements OnInit {
  private readonly referenceService = inject(ReferenceService);
  private readonly seo = inject(SeoService);

  readonly externalIcon = SHARED_ASSETS.externalLinkIcon;

  readonly categories: { key: ReferenceCategory; label: string }[] = [
    { key: 'SCRIPTURE', label: 'Classical Texts' },
    { key: 'BOOK', label: 'Books' },
    { key: 'TOOL', label: 'Chart Tools' },
    { key: 'LINK', label: 'Sky Links' },
  ];

  readonly references = signal<Reference[]>([]);
  readonly selectedCategory = signal<ReferenceCategory | null>(null);
  readonly selectedSystem = signal<SystemType | null>(null);
  readonly searchText = signal('');
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.seo.update({
      title: 'References, Classical Texts & Tools',
      description: 'Curated directory of Vedic scriptures, Hellenistic classics, recommended books, free birth chart calculators, and astronomy links.',
    });
    this.loadReferences();
  }

  setCategory(cat: ReferenceCategory | null): void {
    this.selectedCategory.set(cat);
    this.loadReferences();
  }

  setSystem(val: string): void {
    this.selectedSystem.set((val || null) as SystemType | null);
    this.loadReferences();
  }

  onSearch(val: string): void {
    this.searchText.set(val);
    this.loadReferences();
  }

  categoryLabel(cat: ReferenceCategory): string {
    return REFERENCE_CATEGORY_LABELS[cat] ?? cat;
  }

  private loadReferences(): void {
    this.loading.set(true);
    this.error.set(null);
    this.referenceService
      .list({
        category: this.selectedCategory(),
        system: this.selectedSystem(),
        q: this.searchText(),
      })
      .subscribe({
        next: (data) => {
          this.references.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Could not load references from the API.');
          this.loading.set(false);
        },
      });
  }
}
