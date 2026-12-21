import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SHARED_ASSETS } from '@shared/assets/shared-assets';
import { ExternalLinkDirective } from '@shared/directives/external-link.directive';
import { REFERENCE_CATEGORY_LABELS, Reference } from '@shared/models';
import { SystemBadgeComponent } from '../system-badge/system-badge.component';

@Component({
  selector: 'app-reference-box',
  standalone: true,
  imports: [RouterLink, ExternalLinkDirective, SystemBadgeComponent],
  template: `
    @if (references.length > 0) {
      <section class="ref-box" aria-label="Sources and Further Reading">
        <div class="ref-box__header">
          <div>
            <p class="eyebrow">Citations &amp; Tools</p>
            <h3>Sources &amp; Further Reading</h3>
          </div>
          <a routerLink="/references" class="ref-box__all">View full library &rarr;</a>
        </div>

        <ul class="ref-list">
          @for (ref of references; track ref.id) {
            <li class="ref-item">
              <div class="ref-item__top">
                <div class="ref-item__title-row">
                  @if (ref.url) {
                    <a [href]="ref.url" appExternalLink class="ref-item__link">
                      {{ ref.title }}
                      <img [src]="externalIcon" alt="" width="13" height="13" class="ext-icon" />
                    </a>
                  } @else {
                    <span class="ref-item__title">{{ ref.title }}</span>
                  }
                  <span class="ref-item__cat">{{ categoryLabel(ref) }}</span>
                </div>
                <app-system-badge [system]="ref.system_type" [compact]="true" />
              </div>
              @if (ref.author_or_source) {
                <p class="ref-item__author">{{ ref.author_or_source }}</p>
              }
              @if (ref.notes) {
                <p class="ref-item__notes">{{ ref.notes }}</p>
              }
            </li>
          }
        </ul>
      </section>
    }
  `,
  styles: [`
    .ref-box {
      background: var(--color-sage);
      border: 1px solid var(--color-line-strong);
      padding: 1.75rem;
      margin-top: 2.75rem;
    }
    .ref-box__header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1.25rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--color-line-circle);
    }
    h3 {
      font-family: var(--font-serif);
      font-size: 1.85rem;
      font-weight: 400;
      letter-spacing: -0.025em;
      margin: 0.3rem 0 0;
      color: var(--color-ink);
    }
    .ref-box__all {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--color-ink);
      text-decoration: underline;
      text-decoration-color: #6b765d;
      text-underline-offset: 4px;
    }
    .ref-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .ref-item {
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line);
      padding: 1rem 1.15rem;
    }
    .ref-item__top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .ref-item__title-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.55rem;
    }
    .ref-item__link, .ref-item__title {
      font-weight: 600;
      color: var(--color-ink);
      font-size: 0.98rem;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }
    .ref-item__link:hover {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .ext-icon {
      opacity: 0.7;
    }
    .ref-item__cat {
      font-size: 0.72rem;
      background: var(--color-sage-frame);
      color: var(--color-eyebrow);
      padding: 0.16rem 0.55rem;
      border: 1px solid var(--color-line);
      font-weight: 600;
    }
    .ref-item__author {
      margin: 0.25rem 0 0;
      font-size: 0.84rem;
      font-style: italic;
      color: var(--color-muted);
    }
    .ref-item__notes {
      margin: 0.35rem 0 0;
      font-size: 0.9rem;
      line-height: 1.55;
      color: var(--color-muted);
    }
  `],
})
export class ReferenceBoxComponent {
  @Input() references: Reference[] = [];
  readonly externalIcon = SHARED_ASSETS.externalLinkIcon;

  categoryLabel(ref: Reference): string {
    return REFERENCE_CATEGORY_LABELS[ref.category] ?? ref.category;
  }
}
