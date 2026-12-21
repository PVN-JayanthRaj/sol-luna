import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReferenceBoxComponent, SystemBadgeComponent } from '@shared/components';
import {
  ArticleCategory,
  ArticlePayload,
  ArticleStatus,
  Reference,
  ReferenceCategory,
  ReferencePayload,
  SystemType,
} from '@shared/models';
import { ArticleService, AuthService, ReferenceService } from '@shared/services';

@Component({
  selector: 'app-article-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, SystemBadgeComponent, ReferenceBoxComponent],
  template: `
    <div class="container editor-page">
      <header class="editor-topbar">
        <div class="left-head">
          <a routerLink="/admin" class="back">&larr; Back to Author Desk</a>
          <h1>{{ isEditMode() ? 'Edit Article' : 'Write New Article' }}</h1>
        </div>

        <div class="top-actions">
          <button type="button" class="btn btn--outline" (click)="togglePreview()">
            {{ previewMode() ? 'Back to Editor' : 'Preview Layout' }}
          </button>
          <button type="button" class="btn btn--outline" [disabled]="saving()" (click)="save('DRAFT')">
            Save Draft
          </button>
          <button type="button" class="btn btn--primary" [disabled]="saving()" (click)="save('PUBLISHED')">
            {{ saving() ? 'Saving...' : 'Publish Article' }}
          </button>
        </div>
      </header>

      @if (message()) {
        <div class="alert alert--ok">
          <span>{{ message() }}</span>
          @if (publishedSlug(); as slug) {
            <a [routerLink]="['/articles', slug]" style="margin-left: 0.75rem; font-weight: 700; text-decoration: underline;">
              View Live Article &rarr;
            </a>
          }
        </div>
      }
      @if (error()) {
        <div class="alert alert--err">{{ error() }}</div>
      }

      @if (previewMode()) {
        <article class="preview-shell container--narrow">
          <div class="preview-banner">Draft Preview &mdash; How readers will see this post</div>
          <div class="preview-meta">
            <app-system-badge [system]="form.system_type" />
            <span class="meta-cat">{{ form.category }}</span>
          </div>
          <h2 class="preview-title">{{ form.title || 'Untitled Article' }}</h2>
          <p class="preview-summary">{{ form.summary }}</p>
          @if (form.cover_image_url) {
            <img [src]="form.cover_image_url" alt="" class="preview-cover" />
          }
          @if (parsedTakeaways().length > 0) {
            <div class="preview-takeaways">
              <h3>Key Takeaways</h3>
              <ul>
                @for (t of parsedTakeaways(); track $index) {
                  <li>{{ t }}</li>
                }
              </ul>
            </div>
          }
          <div class="article-prose" [innerHTML]="form.content_html"></div>
          <app-reference-box [references]="selectedReferenceObjects()" />
        </article>
      } @else {
        <div class="editor-layout">
          <!-- Main document column -->
          <div class="doc-card">
            <input
              type="text"
              class="title-input"
              placeholder="Article headline..."
              [(ngModel)]="form.title"
              name="title"
            />

            <textarea
              class="summary-input"
              rows="2"
              placeholder="One or two sentences summarizing this post for the homepage and social previews..."
              [(ngModel)]="form.summary"
              name="summary"
            ></textarea>

            <div class="toolbar" role="toolbar" aria-label="Text formatting">
              <button type="button" (click)="formatBlock('H2')" title="Section Heading">H2</button>
              <button type="button" (click)="formatBlock('H3')" title="Subheading">H3</button>
              <button type="button" (click)="formatBlock('P')" title="Normal Paragraph">P</button>
              <span class="sep"></span>
              <button type="button" (click)="exec('bold')" title="Bold"><strong>B</strong></button>
              <button type="button" (click)="exec('italic')" title="Italic"><em>I</em></button>
              <button type="button" (click)="exec('insertUnorderedList')" title="Bullet List">&bull; List</button>
              <button type="button" (click)="exec('insertOrderedList')" title="Numbered List">1. List</button>
              <button type="button" (click)="formatBlock('BLOCKQUOTE')" title="Quote">&ldquo; Quote</button>
              <button type="button" (click)="insertLink()" title="Insert Link">&#128279; Link</button>
            </div>

            <div
              #richEditor
              class="rich-body article-prose"
              contenteditable="true"
              (input)="syncEditorHtml()"
              data-placeholder="Begin writing your article here..."
            ></div>

            <div class="takeaways-box">
              <label>
                <span>Key Takeaways (one per line)</span>
                <textarea
                  rows="3"
                  [(ngModel)]="takeawaysText"
                  name="takeaways"
                  placeholder="First key insight&#10;Second key insight&#10;Third key insight"
                ></textarea>
              </label>
            </div>
          </div>

          <!-- Side settings & Reference Picker -->
          <aside class="sidebar">
            <section class="side-card">
              <h3>Post Details</h3>

              <label>
                <span>Astrology System</span>
                <select [(ngModel)]="form.system_type" name="system_type">
                  <option value="VEDIC">Vedic (Jyotish)</option>
                  <option value="WESTERN">Western</option>
                  <option value="BOTH">Both / Comparative</option>
                </select>
              </label>

              <label>
                <span>Topic Category</span>
                <select [(ngModel)]="form.category" name="category">
                  <option value="BASICS">Basics</option>
                  <option value="PLANETS_HOUSES">Planets &amp; Houses</option>
                  <option value="TRANSITS">Transits</option>
                  <option value="MYTHOLOGY">Mythology</option>
                  <option value="COMPARATIVE">Vedic vs. Western</option>
                  <option value="GUIDES">Study Guides</option>
                </select>
              </label>

              <label>
                <span>Author Name</span>
                <input type="text" [(ngModel)]="form.author_name" name="author_name" />
              </label>

              <label class="check-row">
                <input type="checkbox" [(ngModel)]="form.is_featured" name="is_featured" />
                <span>Pin as Featured Post</span>
              </label>

              <label class="check-row">
                <input type="checkbox" [(ngModel)]="form.is_bridge_series" name="is_bridge_series" />
                <span>Include in Bridge Series</span>
              </label>
            </section>

            <section class="side-card">
              <h3>Cover Image</h3>
              <label>
                <span>Upload Image (to backend media)</span>
                <input type="file" accept="image/*" (change)="onUploadCover($event)" />
              </label>
              <label>
                <span>Or Choose Preset Cover</span>
                <select [(ngModel)]="form.cover_image_url" name="cover_preset">
                  <option value="/assets/shared/assets/images/cover-comparative.svg">Comparative (Sidereal / Tropical)</option>
                  <option value="/assets/shared/assets/images/cover-basics.svg">Basics (Sun, Moon &amp; Rising)</option>
                  <option value="/assets/shared/assets/images/cover-vedic.svg">Vedic Kundli Chart</option>
                  <option value="/assets/shared/assets/images/cover-western.svg">Western Natal Wheel</option>
                  <option value="/assets/shared/assets/images/cover-transits.svg">Transits &amp; Orbits</option>
                  <option value="/assets/shared/assets/images/cover-books.svg">Books &amp; Scriptures</option>
                </select>
              </label>
              @if (form.cover_image_url) {
                <img [src]="form.cover_image_url" alt="Cover preview" class="mini-cover" />
              }
            </section>

            <section class="side-card">
              <div class="ref-head">
                <h3>Linked References ({{ selectedRefIds().size }})</h3>
                <button type="button" class="add-ref-btn" (click)="showInlineRef.set(!showInlineRef())">
                  {{ showInlineRef() ? 'Close' : '+ Add New' }}
                </button>
              </div>
              <p class="side-hint">Selected sources automatically render at the bottom of the article and on /references.</p>

              @if (showInlineRef()) {
                <div class="inline-ref">
                  <input type="text" [(ngModel)]="newRef.title" name="nr_title" placeholder="Title *" />
                  <input type="text" [(ngModel)]="newRef.author_or_source" name="nr_author" placeholder="Author / Source" />
                  <input type="url" [(ngModel)]="newRef.url" name="nr_url" placeholder="https://... (optional)" />
                  <div class="two-col">
                    <select [(ngModel)]="newRef.category" name="nr_cat">
                      <option value="SCRIPTURE">Scripture</option>
                      <option value="BOOK">Book</option>
                      <option value="TOOL">Tool</option>
                      <option value="LINK">Link</option>
                    </select>
                    <select [(ngModel)]="newRef.system_type" name="nr_sys">
                      <option value="VEDIC">Vedic</option>
                      <option value="WESTERN">Western</option>
                      <option value="BOTH">Both</option>
                    </select>
                  </div>
                  <textarea [(ngModel)]="newRef.notes" name="nr_notes" rows="2" placeholder="Short description"></textarea>
                  <button type="button" class="btn btn--dark btn-sm" (click)="createInlineReference()">
                    Save &amp; Attach
                  </button>
                </div>
              }

              <input
                type="search"
                class="ref-search"
                placeholder="Search library..."
                [ngModel]="refSearch()"
                (ngModelChange)="refSearch.set($event)"
              />

              <div class="ref-checklist">
                @for (ref of filteredReferences(); track ref.id) {
                  <label class="ref-check">
                    <input
                      type="checkbox"
                      [checked]="selectedRefIds().has(ref.id)"
                      (change)="toggleRef(ref.id)"
                    />
                    <div>
                      <strong>{{ ref.title }}</strong>
                      <span>{{ ref.category }} &middot; {{ ref.system_type }}</span>
                    </div>
                  </label>
                }
              </div>
            </section>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    .editor-page {
      padding: 2rem 0 2rem;
    }
    .editor-topbar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .back {
      display: inline-block;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--ink-muted);
      text-decoration: none;
      margin-bottom: 0.3rem;
    }
    h1 {
      font-family: var(--font-serif);
      font-size: 2.2rem;
      margin: 0;
      line-height: 1.1;
    }
    .top-actions {
      display: flex;
      gap: 0.6rem;
      flex-wrap: wrap;
    }
    .alert {
      border-radius: 12px;
      padding: 0.75rem 1rem;
      margin-bottom: 1rem;
      font-size: 0.9rem;
      font-weight: 500;
    }
    .alert--ok {
      background: #eef7f0;
      border: 1px solid #bfe0c6;
      color: #1e6232;
    }
    .alert--err {
      background: #fdf0ef;
      border: 1px solid #f3c4c2;
      color: #a12722;
    }
    .editor-layout {
      display: grid;
      grid-template-columns: 1.75fr 1fr;
      gap: 1.5rem;
      align-items: start;
    }
    .doc-card {
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line);
      padding: 1.6rem;
    }
    .title-input {
      width: 100%;
      border: none;
      border-bottom: 1px solid #ede6d8;
      padding: 0.4rem 0 0.75rem;
      font-family: var(--font-serif);
      font-size: 2.15rem;
      font-weight: 600;
      color: var(--ink);
      outline: none;
    }
    .summary-input {
      width: 100%;
      border: none;
      border-bottom: 1px solid #ede6d8;
      padding: 0.85rem 0;
      font-family: inherit;
      font-size: 1rem;
      color: var(--ink-muted);
      resize: vertical;
      outline: none;
      margin-bottom: 1rem;
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.35rem;
      background: var(--color-sage);
      border: 1px solid var(--color-line-strong);
      padding: 0.45rem;
      margin-bottom: 0.85rem;
    }
    .toolbar button {
      background: #ffffff;
      border: 1px solid #ddd2be;
      border-radius: 7px;
      padding: 0.35rem 0.62rem;
      font-size: 0.82rem;
      cursor: pointer;
      color: var(--ink);
    }
    .toolbar button:hover {
      background: #efe7d8;
    }
    .sep {
      width: 1px;
      height: 20px;
      background: #d7cab2;
      margin: 0 0.15rem;
    }
    .rich-body {
      min-height: 360px;
      padding: 1.1rem;
      border: 1px solid #e5dac6;
      border-radius: 12px;
      outline: none;
      background: #fffdfa;
    }
    .rich-body:focus {
      border-color: var(--accent-vedic);
    }
    .takeaways-box {
      margin-top: 1.25rem;
      padding-top: 1rem;
      border-top: 1px solid #ede6d8;
    }
    .sidebar {
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }
    .side-card {
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line);
      padding: 1.2rem;
      display: flex;
      flex-direction: column;
      gap: 0.8rem;
    }
    .side-card h3 {
      font-family: var(--font-serif);
      font-size: 1.35rem;
      margin: 0;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--ink);
    }
    label.check-row {
      flex-direction: row;
      align-items: center;
      gap: 0.55rem;
      font-size: 0.88rem;
      cursor: pointer;
    }
    input[type="text"], input[type="url"], input[type="search"], select, textarea {
      padding: 0.52rem 0.72rem;
      border: 1px solid #d6cdbc;
      border-radius: 9px;
      font-family: inherit;
      font-size: 0.88rem;
      background: #ffffff;
    }
    .mini-cover {
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      border-radius: 10px;
      border: 1px solid #e6dfd1;
    }
    .ref-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }
    .add-ref-btn {
      background: #f2ece1;
      border: 1px solid #d9cbb0;
      color: var(--ink);
      font-size: 0.78rem;
      font-weight: 700;
      padding: 0.28rem 0.6rem;
      border-radius: 8px;
      cursor: pointer;
    }
    .side-hint {
      margin: -0.35rem 0 0;
      font-size: 0.78rem;
      color: var(--ink-muted);
      line-height: 1.4;
    }
    .inline-ref {
      background: #f8f3e9;
      border: 1px solid #e4d7be;
      border-radius: 12px;
      padding: 0.85rem;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }
    .btn-sm {
      padding: 0.5rem 0.9rem;
      font-size: 0.84rem;
    }
    .ref-checklist {
      max-height: 260px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .ref-check {
      flex-direction: row;
      align-items: flex-start;
      gap: 0.55rem;
      padding: 0.5rem 0.6rem;
      border-radius: 9px;
      border: 1px solid #eee7da;
      cursor: pointer;
    }
    .ref-check:hover {
      background: #faf7f1;
    }
    .ref-check div {
      display: flex;
      flex-direction: column;
    }
    .ref-check strong {
      font-size: 0.84rem;
      color: var(--ink);
    }
    .ref-check span {
      font-size: 0.72rem;
      color: var(--ink-muted);
      font-weight: 500;
    }

    /* Preview mode */
    .preview-shell {
      background: var(--color-paper-soft);
      border: 1px solid var(--color-line-frame);
      padding: 2.25rem;
    }
    .preview-banner {
      background: #fff3dc;
      color: #8f4f06;
      border: 1px solid #f0d095;
      border-radius: 10px;
      padding: 0.55rem 0.9rem;
      font-size: 0.84rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
      text-align: center;
    }
    .preview-meta {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
    }
    .meta-cat {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--ink-muted);
    }
    .preview-title {
      font-family: var(--font-serif);
      font-size: 2.6rem;
      line-height: 1.1;
      margin: 0 0 0.75rem;
    }
    .preview-summary {
      font-size: 1.1rem;
      color: var(--ink-muted);
      margin: 0 0 1.4rem;
    }
    .preview-cover {
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      border-radius: 14px;
      margin-bottom: 1.6rem;
    }
    .preview-takeaways {
      background: #faf7f1;
      border-left: 4px solid var(--accent-gold);
      border-radius: 10px;
      padding: 1rem 1.3rem;
      margin-bottom: 1.5rem;
    }
    .preview-takeaways h3 {
      font-family: var(--font-serif);
      margin: 0 0 0.4rem;
    }
    @media (max-width: 960px) {
      .editor-layout {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class ArticleEditorComponent implements OnInit, AfterViewInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly articleService = inject(ArticleService);
  private readonly referenceService = inject(ReferenceService);

  @ViewChild('richEditor') richEditor?: ElementRef<HTMLDivElement>;

  readonly isEditMode = signal(false);
  readonly articleId = signal<number | null>(null);
  readonly previewMode = signal(false);
  readonly saving = signal(false);
  readonly message = signal<string | null>(null);
  readonly publishedSlug = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  readonly allReferences = signal<Reference[]>([]);
  readonly selectedRefIds = signal<Set<number>>(new Set());
  readonly refSearch = signal('');
  readonly showInlineRef = signal(false);

  takeawaysText = '';

  form: ArticlePayload = {
    title: '',
    system_type: 'BOTH' as SystemType,
    category: 'BASICS' as ArticleCategory,
    summary: '',
    content_html: '<p>Start sharing your insight here...</p>',
    key_takeaways: [],
    cover_image_url: '/assets/shared/assets/images/cover-comparative.svg',
    author_name: this.auth.currentUser()?.display_name || 'Acharya & Author',
    status: 'DRAFT',
    is_featured: false,
    is_bridge_series: false,
    reference_ids: [],
  };

  newRef: ReferencePayload = this.emptyNewRef();

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      const state = window.history.state as { notice?: string; publishedSlug?: string } | null;
      if (state?.notice) {
        this.message.set(state.notice);
      }
      if (state?.publishedSlug) {
        this.publishedSlug.set(state.publishedSlug);
      }
    }

    this.referenceService.list().subscribe({
      next: (refs) => this.allReferences.set(refs),
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (!Number.isNaN(id)) {
        this.isEditMode.set(true);
        this.articleId.set(id);
        this.articleService.getAdminById(id).subscribe({
          next: (article) => {
            this.form = {
              title: article.title,
              slug: article.slug,
              system_type: article.system_type,
              category: article.category,
              summary: article.summary,
              content_html: article.content_html,
              key_takeaways: article.key_takeaways || [],
              cover_image_url: article.cover_image_url || '/assets/shared/assets/images/cover-comparative.svg',
              author_name: article.author_name,
              status: article.status,
              is_featured: article.is_featured,
              is_bridge_series: article.is_bridge_series,
              reference_ids: article.references.map((r) => r.id),
            };
            this.takeawaysText = (article.key_takeaways || []).join('\n');
            this.selectedRefIds.set(new Set(article.references.map((r) => r.id)));
            this.hydrateEditorHtml();
          },
          error: () => this.error.set('Could not load this article.'),
        });
      }
    }
  }

  ngAfterViewInit(): void {
    this.hydrateEditorHtml();
  }

  filteredReferences(): Reference[] {
    const q = this.refSearch().trim().toLowerCase();
    if (!q) return this.allReferences();
    return this.allReferences().filter(
      (r) => r.title.toLowerCase().includes(q) || (r.author_or_source || '').toLowerCase().includes(q)
    );
  }

  selectedReferenceObjects(): Reference[] {
    const ids = this.selectedRefIds();
    return this.allReferences().filter((r) => ids.has(r.id));
  }

  parsedTakeaways(): string[] {
    return this.takeawaysText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }

  toggleRef(id: number): void {
    const next = new Set(this.selectedRefIds());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.selectedRefIds.set(next);
  }

  createInlineReference(): void {
    if (!this.newRef.title.trim()) {
      this.error.set('Reference title is required.');
      return;
    }
    this.referenceService.create(this.newRef).subscribe({
      next: (created) => {
        this.allReferences.update((list) => [created, ...list]);
        this.toggleRef(created.id);
        this.newRef = this.emptyNewRef();
        this.showInlineRef.set(false);
        this.message.set(`Added and linked "${created.title}".`);
      },
      error: (err) => this.error.set(err?.error?.detail || 'Could not create reference.'),
    });
  }

  onUploadCover(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.articleService.uploadMedia(file).subscribe({
      next: (res) => {
        this.form.cover_image_url = res.url;
        this.message.set('Cover image uploaded!');
      },
      error: (err) => this.error.set(err?.error?.detail || 'Image upload failed.'),
    });
  }

  togglePreview(): void {
    const next = !this.previewMode();
    if (next) {
      this.syncEditorHtml();
      this.previewMode.set(true);
    } else {
      this.previewMode.set(false);
      setTimeout(() => this.hydrateEditorHtml());
    }
  }

  syncEditorHtml(): void {
    const el = this.richEditor?.nativeElement;
    if (el) {
      this.form.content_html = el.innerHTML;
    }
  }

  exec(command: string): void {
    if (typeof document === 'undefined') return;
    this.richEditor?.nativeElement.focus();
    document.execCommand(command, false);
    this.syncEditorHtml();
  }

  formatBlock(tag: string): void {
    if (typeof document === 'undefined') return;
    this.richEditor?.nativeElement.focus();
    document.execCommand('formatBlock', false, tag);
    this.syncEditorHtml();
  }

  insertLink(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const url = window.prompt('Enter full URL (https://...):');
    if (!url) return;
    this.richEditor?.nativeElement.focus();
    document.execCommand('createLink', false, url);
    this.syncEditorHtml();
  }

  save(status: ArticleStatus): void {
    if (!this.form.title.trim()) {
      this.error.set('Please add an article headline before saving.');
      return;
    }
    this.syncEditorHtml();
    this.saving.set(true);
    this.error.set(null);
    this.message.set(null);

    const payload: ArticlePayload = {
      ...this.form,
      status,
      key_takeaways: this.parsedTakeaways(),
      reference_ids: Array.from(this.selectedRefIds()),
    };

    const id = this.articleId();
    const request$ = id
      ? this.articleService.updateAdmin(id, payload)
      : this.articleService.createAdmin(payload);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.articleId.set(saved.id);
        this.isEditMode.set(true);
        this.form.status = saved.status;
        this.form.slug = saved.slug;
        const notice =
          status === 'PUBLISHED'
            ? `Published! Live at /articles/${saved.slug}`
            : 'Draft saved safely.';
        const slugForLink = status === 'PUBLISHED' ? saved.slug : null;
        this.message.set(notice);
        this.publishedSlug.set(slugForLink);
        if (!id) {
          this.router.navigate(['/admin/editor', saved.id], {
            replaceUrl: true,
            state: { notice, publishedSlug: slugForLink },
          });
        }
      },
      error: (err) => {
        this.saving.set(false);
        if (err?.status === 401) {
          this.auth.logout();
          this.router.navigate(['/admin/login']);
          return;
        }
        this.error.set(err?.error?.detail || 'Could not save article.');
      },
    });
  }

  private hydrateEditorHtml(): void {
    if (this.richEditor?.nativeElement) {
      this.richEditor.nativeElement.innerHTML = this.form.content_html || '';
    }
  }

  private emptyNewRef(): ReferencePayload {
    return {
      title: '',
      author_or_source: '',
      url: '',
      category: 'SCRIPTURE' as ReferenceCategory,
      system_type: 'VEDIC' as SystemType,
      notes: '',
    };
  }
}
