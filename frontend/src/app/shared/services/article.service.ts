import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ArticleCategory,
  ArticleDetail,
  ArticlePayload,
  ArticleSummary,
  MediaUploadResponse,
  PaginatedArticles,
  SystemType,
} from '@shared/models';

export interface ArticleQuery {
  system?: SystemType | null;
  category?: ArticleCategory | null;
  featured?: boolean;
  bridge?: boolean;
  q?: string;
  page?: number;
  page_size?: number;
}

@Injectable({ providedIn: 'root' })
export class ArticleService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  listPublic(query: ArticleQuery = {}): Observable<PaginatedArticles> {
    let params = new HttpParams();
    if (query.system) params = params.set('system', query.system);
    if (query.category) params = params.set('category', query.category);
    if (query.featured !== undefined) params = params.set('featured', String(query.featured));
    if (query.bridge !== undefined) params = params.set('bridge', String(query.bridge));
    if (query.q && query.q.trim()) params = params.set('q', query.q.trim());
    if (query.page) params = params.set('page', String(query.page));
    if (query.page_size) params = params.set('page_size', String(query.page_size));
    return this.http.get<PaginatedArticles>(`${this.base}/articles`, { params });
  }

  getBySlug(slug: string): Observable<ArticleDetail> {
    return this.http.get<ArticleDetail>(`${this.base}/articles/${encodeURIComponent(slug)}`);
  }

  listAdmin(): Observable<ArticleSummary[]> {
    return this.http.get<ArticleSummary[]>(`${this.base}/admin/articles`);
  }

  getAdminById(id: number): Observable<ArticleDetail> {
    return this.http.get<ArticleDetail>(`${this.base}/admin/articles/${id}`);
  }

  createAdmin(payload: ArticlePayload): Observable<ArticleDetail> {
    return this.http.post<ArticleDetail>(`${this.base}/admin/articles`, payload);
  }

  updateAdmin(id: number, payload: Partial<ArticlePayload>): Observable<ArticleDetail> {
    return this.http.put<ArticleDetail>(`${this.base}/admin/articles/${id}`, payload);
  }

  deleteAdmin(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/articles/${id}`);
  }

  uploadMedia(file: File): Observable<MediaUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<MediaUploadResponse>(`${this.base}/admin/media/upload`, formData);
  }
}
