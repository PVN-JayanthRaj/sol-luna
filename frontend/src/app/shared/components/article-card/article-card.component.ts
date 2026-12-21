import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SHARED_ASSETS } from '@shared/assets/shared-assets';
import { FallbackImageDirective } from '@shared/directives/fallback-image.directive';
import { ARTICLE_CATEGORY_LABELS, ArticleSummary } from '@shared/models';
import { ReadingTimePipe } from '@shared/pipes/reading-time.pipe';
import { SystemBadgeComponent } from '../system-badge/system-badge.component';

@Component({
  selector: 'app-article-card',
  standalone: true,
  imports: [RouterLink, SystemBadgeComponent, ReadingTimePipe, FallbackImageDirective],
  template: `
    <article class="card" [class.card--bridge]="highlight">
      <a [routerLink]="['/articles', article.slug]" class="card__media">
        <img
          [src]="article.cover_image_url || fallbackCover"
          [alt]="article.title"
          [appFallbackImage]="fallbackCover"
          loading="lazy"
          class="card__img"
        />
      </a>

      <div class="card__body">
        <div class="card__meta-row">
          <p class="card__meta">
            <span class="card__cat">{{ categoryLabel }}</span>
            <span aria-hidden="true">&middot;</span>
            <span>{{ article.content_html | readingTime }}</span>
          </p>
          <app-system-badge [system]="article.system_type" [compact]="true" />
        </div>

        <h3 class="card__title">
          <a [routerLink]="['/articles', article.slug]">{{ article.title }}</a>
        </h3>

        <p class="card__summary">{{ article.summary }}</p>

        <div class="card__footer">
          <a [routerLink]="['/articles', article.slug]" class="card__read">
            Read article
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12h17m-6-6 6 6-6 6" />
            </svg>
          </a>
          @if (article.reference_count > 0) {
            <span class="card__refs">
              {{ article.reference_count }} {{ article.reference_count === 1 ? 'source' : 'sources' }}
            </span>
          }
        </div>
      </div>
    </article>
  `,
  styles: [`
    .card {
      display: flex;
      min-width: 0;
      flex-direction: column;
      border: 1px solid var(--color-line);
      background: var(--color-paper-soft);
      height: 100%;
      transition: border-color 0.18s ease, transform 0.18s ease;
    }
    .card:hover {
      border-color: var(--color-line-frame);
      transform: translateY(-2px);
    }
    .card--bridge {
      border-color: var(--color-line-circle);
    }
    .card__media {
      display: block;
      aspect-ratio: 360 / 192;
      background: var(--color-forest-plate);
      overflow: hidden;
    }
    .card__img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .card__body {
      display: flex;
      flex: 1;
      flex-direction: column;
      padding: 1.25rem 1.25rem 0.75rem;
    }
    .card__meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.45rem;
    }
    .card__meta {
      margin: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.84rem;
      color: var(--color-muted);
    }
    .card__cat {
      font-weight: 600;
    }
    .card__title {
      margin: 0.65rem 0 0;
      font-family: var(--font-serif);
      font-size: 1.95rem;
      font-weight: 400;
      line-height: 1.06;
      letter-spacing: -0.025em;
    }
    .card__title a {
      color: var(--color-ink);
      text-decoration: none;
    }
    .card__title a:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
      text-decoration-thickness: 1px;
    }
    .card__summary {
      margin: 0.8rem 0 0.75rem;
      font-size: 0.9rem;
      line-height: 1.6;
      color: var(--color-muted);
    }
    .card__footer {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding-top: 0.35rem;
    }
    .card__read {
      display: inline-flex;
      min-height: 44px;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--color-ink);
      text-decoration: none;
    }
    .card__read:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .card__refs {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--color-eyebrow);
      letter-spacing: 0.04em;
    }
  `],
})
export class ArticleCardComponent {
  @Input({ required: true }) article!: ArticleSummary;
  @Input() highlight = false;
  readonly fallbackCover = SHARED_ASSETS.fallbackCover;

  get categoryLabel(): string {
    return ARTICLE_CATEGORY_LABELS[this.article.category] ?? this.article.category;
  }
}
