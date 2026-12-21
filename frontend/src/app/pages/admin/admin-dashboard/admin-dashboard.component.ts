import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SystemBadgeComponent } from '@shared/components';
import {
  ArticleSummary,
  REFERENCE_CATEGORY_LABELS,
  Reference,
  ReferenceCategory,
  ReferencePayload,
  SystemType,
} from '@shared/models';
import { ArticleService, AuthService, ReferenceService } from '@shared/services';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule, SystemBadgeComponent],
  template: `
    <div class="container admin-page">
      <header class="admin-head">
        <div>
          <p class="eyebrow">Author Desk</p>
          <h1>Welcome back, {{ auth.currentUser()?.display_name || 'Author' }}</h1>
          <p class="sub">Write articles, save drafts quietly, manage references, and publish with one click.</p>
        </div>

        <div class="head-actions">
          <a routerLink="/admin/editor/new" class="btn btn--primary">+ New Article</a>
          <button type="button" class="btn btn--outline" (click)="logout()">Sign Out</button>
        </div>
      </header>

      <div class="stats-row">
        <div class="stat-card">
          <span class="stat-num">{{ publishedCount() }}</span>
          <span class="stat-label">Published Articles</span>
        </div>
        <div class="stat-card">
          <span class="stat-num">{{ draftCount() }}</span>
          <span class="stat-label">Drafts In Progress</span>
        </div>
        <div class="stat-card">
          <span class="stat-num">{{ references().length }}</span>
          <span class="stat-label">Library References</span>
        </div>
      </div>

      <div class="tab-bar">
        <button type="button" class="tab" [class.tab--active]="activeTab() === 'ARTICLES'" (click)="activeTab.set('ARTICLES')">
          Articles ({{ articles().length }})
        </button>
        <button type="button" class="tab" [class.tab--active]="activeTab() === 'REFERENCES'" (click)="activeTab.set('REFERENCES')">
          References &amp; Tools ({{ references().length }})
        </button>
      </div>

      @if (notice()) {
        <div class="notice">{{ notice() }}</div>
      }

      @if (activeTab() === 'ARTICLES') {
        <div class="panel">
          @if (loadingArticles()) {
            <div class="empty">Loading your articles...</div>
          } @else if (articles().length === 0) {
            <div class="empty">No articles yet. Click <strong>+ New Article</strong> to write your first post.</div>
          } @else {
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>System</th>
                    <th>Status</th>
                    <th>Sources</th>
                    <th>Updated</th>
                    <th class="right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (article of articles(); track article.id) {
                    <tr>
                      <td>
                        <div class="title-cell">
                          <a [routerLink]="['/admin/editor', article.id]" class="row-title">{{ article.title }}</a>
                          @if (article.is_bridge_series) {
                            <span class="mini-flag">Bridge Series</span>
                          }
                        </div>
                      </td>
                      <td><app-system-badge [system]="article.system_type" [compact]="true" /></td>
                      <td>
                        <span class="status-pill" [class.status-pill--pub]="article.status === 'PUBLISHED'">
                          {{ article.status }}
                        </span>
                      </td>
                      <td>{{ article.reference_count }}</td>
                      <td class="muted">{{ article.updated_at | date: 'MMM d, y' }}</td>
                      <td class="right actions-cell">
                        <button type="button" class="chip-btn" (click)="toggleStatus(article)">
                          {{ article.status === 'PUBLISHED' ? 'Unpublish' : 'Publish' }}
                        </button>
                        <a [routerLink]="['/admin/editor', article.id]" class="chip-btn">Edit</a>
                        @if (article.status === 'PUBLISHED') {
                          <a [routerLink]="['/articles', article.slug]" class="chip-btn chip-btn--link">View</a>
                        }
                        <button type="button" class="chip-btn chip-btn--danger" (click)="deleteArticle(article)">Delete</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      }

      @if (activeTab() === 'REFERENCES') {
        <div class="panel">
          <form (ngSubmit)="saveReference()" class="ref-form">
            <h3>{{ editingRefId() ? 'Edit Reference' : 'Add Reusable Reference / Tool' }}</h3>
            <div class="form-grid">
              <label>
                <span>Title *</span>
                <input type="text" [(ngModel)]="refForm.title" name="title" required placeholder="e.g. Surya Siddhanta" />
              </label>
              <label>
                <span>Author / Source</span>
                <input type="text" [(ngModel)]="refForm.author_or_source" name="author_or_source" placeholder="Optional author or site" />
              </label>
              <label>
                <span>Category</span>
                <select [(ngModel)]="refForm.category" name="category">
                  <option value="SCRIPTURE">Classical Text</option>
                  <option value="BOOK">Book</option>
                  <option value="TOOL">Chart Calculator / Tool</option>
                  <option value="LINK">Astronomy / Sky Link</option>
                </select>
              </label>
              <label>
                <span>System</span>
                <select [(ngModel)]="refForm.system_type" name="system_type">
                  <option value="VEDIC">Vedic (Jyotish)</option>
                  <option value="WESTERN">Western</option>
                  <option value="BOTH">Both / Comparative</option>
                </select>
              </label>
              <label class="span-2">
                <span>URL (optional for print books &amp; scriptures)</span>
                <input type="url" [(ngModel)]="refForm.url" name="url" placeholder="https://..." />
              </label>
              <label class="span-2">
                <span>Short Note</span>
                <textarea [(ngModel)]="refForm.notes" name="notes" rows="2" placeholder="Why is this reference helpful for readers?"></textarea>
              </label>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn--dark">
                {{ editingRefId() ? 'Update Reference' : '+ Add to Library' }}
              </button>
              @if (editingRefId()) {
                <button type="button" class="btn btn--outline" (click)="resetRefForm()">Cancel</button>
              }
            </div>
          </form>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>System</th>
                  <th>Citations</th>
                  <th class="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (ref of references(); track ref.id) {
                  <tr>
                    <td>
                      <div class="row-title">{{ ref.title }}</div>
                      <div class="muted small">{{ ref.author_or_source || ref.url || '—' }}</div>
                    </td>
                    <td>{{ categoryLabel(ref.category) }}</td>
                    <td><app-system-badge [system]="ref.system_type" [compact]="true" /></td>
                    <td>{{ ref.article_count }}</td>
                    <td class="right actions-cell">
                      <button type="button" class="chip-btn" (click)="startEditRef(ref)">Edit</button>
                      <button type="button" class="chip-btn chip-btn--danger" (click)="deleteRef(ref)">Delete</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-page {
      padding: 2.5rem 0 1rem;
    }
    .admin-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 1.25rem;
      margin-bottom: 1.75rem;
    }
    h1 {
      font-family: var(--font-serif);
      font-size: clamp(2rem, 3.6vw, 2.7rem);
      margin: 0;
      line-height: 1.1;
    }
    .sub {
      margin: 0.35rem 0 0;
      color: var(--ink-muted);
    }
    .head-actions {
      display: flex;
      gap: 0.65rem;
      flex-wrap: wrap;
    }
    .stats-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      margin-bottom: 1.75rem;
    }
    .stat-card {
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line);
      padding: 1.25rem 1.4rem;
      display: flex;
      flex-direction: column;
    }
    .stat-num {
      font-family: var(--font-serif);
      font-size: 2.3rem;
      font-weight: 700;
      color: var(--ink);
      line-height: 1;
    }
    .stat-label {
      margin-top: 0.3rem;
      font-size: 0.85rem;
      color: var(--ink-muted);
      font-weight: 500;
    }
    .tab-bar {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
    .tab {
      padding: 0.55rem 1.15rem;
      border-radius: 999px;
      border: 1px solid #d6cdbc;
      background: #ffffff;
      font-weight: 600;
      font-size: 0.9rem;
      color: var(--ink-muted);
      cursor: pointer;
    }
    .tab--active {
      background: var(--color-ink);
      color: var(--color-paper);
      border-color: var(--color-ink);
    }
    .notice {
      background: #eef7f0;
      border: 1px solid #bfe0c6;
      color: #1e6232;
      padding: 0.7rem 1rem;
      border-radius: 12px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
      font-weight: 500;
    }
    .panel {
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line);
      overflow: hidden;
    }
    .table-wrap {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 680px;
    }
    th {
      text-align: left;
      padding: 0.85rem 1.15rem;
      background: var(--color-sage);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-eyebrow);
      border-bottom: 1px solid var(--color-line-strong);
    }
    td {
      padding: 0.95rem 1.15rem;
      border-bottom: 1px solid #f0eae0;
      vertical-align: middle;
      font-size: 0.91rem;
    }
    .right {
      text-align: right;
    }
    .title-cell {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .row-title {
      font-weight: 600;
      color: var(--ink);
      text-decoration: none;
    }
    a.row-title:hover {
      color: var(--accent-vedic-dark);
      text-decoration: underline;
    }
    .mini-flag {
      display: inline-block;
      width: fit-content;
      font-size: 0.68rem;
      font-weight: 700;
      color: #4f3176;
      background: #f2ecfa;
      padding: 0.1rem 0.45rem;
      border-radius: 999px;
      text-transform: uppercase;
    }
    .status-pill {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 700;
      padding: 0.22rem 0.6rem;
      border-radius: 999px;
      background: #f2ece1;
      color: #5c5344;
    }
    .status-pill--pub {
      background: #e9f6ec;
      color: #1f6a37;
    }
    .muted {
      color: var(--ink-muted);
    }
    .small {
      font-size: 0.8rem;
    }
    .actions-cell {
      white-space: nowrap;
    }
    .chip-btn {
      display: inline-block;
      padding: 0.32rem 0.68rem;
      margin-left: 0.35rem;
      border-radius: 8px;
      border: 1px solid #d6cdbc;
      background: #ffffff;
      color: var(--ink);
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
    }
    .chip-btn:hover {
      background: #f5efe3;
    }
    .chip-btn--link {
      color: var(--accent-western);
      border-color: #c6d7f5;
    }
    .chip-btn--danger {
      color: #a12722;
      border-color: #f0c2c0;
    }
    .chip-btn--danger:hover {
      background: #fdf0ef;
    }
    .empty {
      padding: 2.5rem;
      text-align: center;
      color: var(--ink-muted);
    }
    .ref-form {
      padding: 1.5rem;
      border-bottom: 1px solid var(--color-line);
      background: var(--color-sage-frame);
    }
    .ref-form h3 {
      font-family: var(--font-serif);
      font-size: 1.45rem;
      margin: 0 0 1rem;
    }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.9rem;
    }
    .span-2 {
      grid-column: span 2;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      font-size: 0.82rem;
      font-weight: 600;
    }
    input, select, textarea {
      padding: 0.58rem 0.78rem;
      border: 1px solid #d6cdbc;
      border-radius: 9px;
      background: #ffffff;
      font-family: inherit;
      font-size: 0.9rem;
    }
    .form-actions {
      display: flex;
      gap: 0.65rem;
      margin-top: 1rem;
    }
    @media (max-width: 768px) {
      .stats-row, .form-grid {
        grid-template-columns: 1fr;
      }
      .span-2 {
        grid-column: span 1;
      }
    }
  `],
})
export class AdminDashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly articleService = inject(ArticleService);
  private readonly referenceService = inject(ReferenceService);
  private readonly router = inject(Router);

  readonly activeTab = signal<'ARTICLES' | 'REFERENCES'>('ARTICLES');
  readonly articles = signal<ArticleSummary[]>([]);
  readonly references = signal<Reference[]>([]);
  readonly loadingArticles = signal(true);
  readonly notice = signal<string | null>(null);
  readonly editingRefId = signal<number | null>(null);

  readonly publishedCount = computed(
    () => this.articles().filter((a) => a.status === 'PUBLISHED').length
  );
  readonly draftCount = computed(
    () => this.articles().filter((a) => a.status === 'DRAFT').length
  );

  refForm: ReferencePayload = this.emptyRefForm();

  ngOnInit(): void {
    this.loadData();
  }

  toggleStatus(article: ArticleSummary): void {
    const nextStatus = article.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    this.articleService.updateAdmin(article.id, { status: nextStatus }).subscribe({
      next: () => {
        this.flash(nextStatus === 'PUBLISHED' ? `"${article.title}" is now live.` : `"${article.title}" moved to drafts.`);
        this.loadArticles();
      },
      error: (err) => this.handleApiError(err),
    });
  }

  deleteArticle(article: ArticleSummary): void {
    if (!confirm(`Delete "${article.title}" permanently?`)) {
      return;
    }
    this.articleService.deleteAdmin(article.id).subscribe({
      next: () => {
        this.flash('Article deleted.');
        this.loadData();
      },
      error: (err) => this.handleApiError(err),
    });
  }

  saveReference(): void {
    const editId = this.editingRefId();
    const request$ = editId
      ? this.referenceService.update(editId, this.refForm)
      : this.referenceService.create(this.refForm);

    request$.subscribe({
      next: () => {
        this.flash(editId ? 'Reference updated.' : 'Reference added to library.');
        this.resetRefForm();
        this.loadReferences();
      },
      error: (err) => this.handleApiError(err),
    });
  }

  startEditRef(ref: Reference): void {
    this.editingRefId.set(ref.id);
    this.refForm = {
      title: ref.title,
      author_or_source: ref.author_or_source ?? '',
      url: ref.url ?? '',
      category: ref.category,
      system_type: ref.system_type,
      notes: ref.notes,
    };
  }

  deleteRef(ref: Reference): void {
    if (!confirm(`Remove "${ref.title}" from the reference library?`)) {
      return;
    }
    this.referenceService.delete(ref.id).subscribe({
      next: () => {
        this.flash('Reference removed.');
        this.loadReferences();
      },
      error: (err) => this.handleApiError(err),
    });
  }

  resetRefForm(): void {
    this.editingRefId.set(null);
    this.refForm = this.emptyRefForm();
  }

  categoryLabel(cat: ReferenceCategory): string {
    return REFERENCE_CATEGORY_LABELS[cat] ?? cat;
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/admin/login']);
  }

  private loadData(): void {
    this.loadArticles();
    this.loadReferences();
  }

  private loadArticles(): void {
    this.loadingArticles.set(true);
    this.articleService.listAdmin().subscribe({
      next: (list) => {
        this.articles.set(list);
        this.loadingArticles.set(false);
      },
      error: (err) => {
        this.loadingArticles.set(false);
        this.handleApiError(err);
      },
    });
  }

  private loadReferences(): void {
    this.referenceService.list().subscribe({
      next: (list) => this.references.set(list),
      error: (err) => this.handleApiError(err),
    });
  }

  private emptyRefForm(): ReferencePayload {
    return {
      title: '',
      author_or_source: '',
      url: '',
      category: 'TOOL',
      system_type: 'BOTH' as SystemType,
      notes: '',
    };
  }

  private flash(msg: string): void {
    this.notice.set(msg);
    setTimeout(() => this.notice.set(null), 4000);
  }

  private handleApiError(err: { status?: number }): void {
    if (err?.status === 401) {
      this.auth.logout();
      this.router.navigate(['/admin/login']);
    }
  }
}
