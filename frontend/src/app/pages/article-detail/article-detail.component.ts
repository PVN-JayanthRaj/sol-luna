import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SHARED_ASSETS } from '@shared/assets/shared-assets';
import { ReferenceBoxComponent, SystemBadgeComponent } from '@shared/components';
import { FallbackImageDirective } from '@shared/directives/fallback-image.directive';
import { ARTICLE_CATEGORY_LABELS, ArticleDetail } from '@shared/models';
import { ReadingTimePipe } from '@shared/pipes/reading-time.pipe';
import { ArticleService, SeoService } from '@shared/services';

@Component({
  selector: 'app-article-detail',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    SystemBadgeComponent,
    ReferenceBoxComponent,
    ReadingTimePipe,
    FallbackImageDirective,
  ],
  template: `
    <div class="container--narrow article-page">
      <a routerLink="/" class="back-link">&larr; Back to The Journal</a>

      @if (loading()) {
        <div class="state-box">Loading article...</div>
      } @else if (error() || !article()) {
        <div class="state-box">
          <h2>Article not found</h2>
          <p>{{ error() || 'This post may have been moved or is still in draft.' }}</p>
          <a routerLink="/" class="btn btn--dark">Return Home</a>
        </div>
      } @else {
        @let post = article()!;
        <article>
          <header class="article-header">
            <div class="article-meta">
              <app-system-badge [system]="post.system_type" />
              <span class="meta-dot">&middot;</span>
              <span class="meta-cat">{{ categoryLabel(post) }}</span>
              <span class="meta-dot">&middot;</span>
              <span class="meta-time">{{ post.content_html | readingTime }}</span>
            </div>

            <h1>{{ post.title }}</h1>
            <p class="article-summary">{{ post.summary }}</p>

            <div class="byline">
              <span>By <strong>{{ post.author_name }}</strong></span>
              @if (post.published_at) {
                <span>Published {{ post.published_at | date: 'MMMM d, y' }}</span>
              }
            </div>
          </header>

          @if (post.cover_image_url) {
            <figure class="cover-frame">
              <img
                [src]="post.cover_image_url"
                [alt]="post.title"
                [appFallbackImage]="fallbackCover"
                class="cover-img"
              />
            </figure>
          }

          @if (post.key_takeaways && post.key_takeaways.length > 0) {
            <aside class="takeaways" aria-label="Key Takeaways">
              <h2>Key Takeaways</h2>
              <ul>
                @for (item of post.key_takeaways; track $index) {
                  <li>{{ item }}</li>
                }
              </ul>
            </aside>
          }

          <div class="article-prose" [innerHTML]="post.content_html"></div>

          <app-reference-box [references]="post.references" />
        </article>
      }
    </div>
  `,
  styles: [`
    .article-page {
      padding: 2.5rem 0 4rem;
    }
    .back-link {
      display: inline-block;
      margin-bottom: 1.5rem;
      color: var(--color-muted);
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 600;
    }
    .back-link:hover {
      color: var(--color-ink);
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .article-header {
      margin-bottom: 1.85rem;
    }
    .article-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.55rem;
      margin-bottom: 1.1rem;
    }
    .meta-dot {
      color: var(--color-line-frame);
    }
    .meta-cat, .meta-time {
      font-size: 0.85rem;
      color: var(--color-muted);
      font-weight: 500;
    }
    h1 {
      font-family: var(--font-serif);
      font-size: clamp(2.4rem, 5vw, 3.65rem);
      font-weight: 400;
      line-height: 1.02;
      letter-spacing: -0.04em;
      margin: 0 0 0.95rem;
      color: var(--color-ink);
    }
    .article-summary {
      font-size: 1.12rem;
      line-height: 1.65;
      color: var(--color-muted);
      margin: 0 0 1.25rem;
    }
    .byline {
      display: flex;
      flex-wrap: wrap;
      gap: 1.25rem;
      padding-top: 0.95rem;
      border-top: 1px solid var(--color-line);
      font-size: 0.88rem;
      color: var(--color-muted);
    }
    .cover-frame {
      margin: 0 0 2rem;
      border: 1px solid var(--color-line-frame);
      background: var(--color-sage-frame);
      padding: 6px;
      box-shadow: var(--shadow-plate);
    }
    .cover-img {
      width: 100%;
      aspect-ratio: 360 / 192;
      object-fit: cover;
      display: block;
    }
    .takeaways {
      background: var(--color-sage);
      border: 1px solid var(--color-line-strong);
      border-left: 3px solid var(--color-ink);
      padding: 1.25rem 1.5rem;
      margin-bottom: 2rem;
    }
    .takeaways h2 {
      font-family: var(--font-serif);
      font-size: 1.45rem;
      font-weight: 500;
      margin: 0 0 0.65rem;
      color: var(--color-ink);
    }
    .takeaways ul {
      margin: 0;
      padding-left: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      color: var(--color-ink);
      font-size: 0.94rem;
    }
    .state-box {
      background: var(--color-paper-soft);
      border: 1px dashed var(--color-line-frame);
      padding: 3rem 2rem;
      text-align: center;
      color: var(--color-muted);
    }
    .state-box h2 {
      font-family: var(--font-serif);
      font-size: 2rem;
      font-weight: 400;
      color: var(--color-ink);
      margin: 0 0 0.5rem;
    }
  `],
})
export class ArticleDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly articleService = inject(ArticleService);
  private readonly seo = inject(SeoService);

  readonly fallbackCover = SHARED_ASSETS.fallbackCover;
  readonly article = signal<ArticleDetail | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      if (!slug) {
        this.error.set('Missing article slug.');
        this.loading.set(false);
        return;
      }
      this.fetchArticle(slug);
    });
  }

  categoryLabel(article: ArticleDetail): string {
    return ARTICLE_CATEGORY_LABELS[article.category] ?? article.category;
  }

  private fetchArticle(slug: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.articleService.getBySlug(slug).subscribe({
      next: (post) => {
        this.article.set(post);
        this.loading.set(false);
        this.seo.update({
          title: post.title,
          description: post.summary,
          image: post.cover_image_url,
          type: 'article',
        });
      },
      error: () => {
        this.article.set(null);
        this.error.set('We could not find a published article at this address.');
        this.loading.set(false);
      },
    });
  }
}
