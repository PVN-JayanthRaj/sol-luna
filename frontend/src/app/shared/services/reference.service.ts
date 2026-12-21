import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Reference, ReferenceCategory, ReferencePayload, SystemType } from '@shared/models';

export interface ReferenceQuery {
  category?: ReferenceCategory | null;
  system?: SystemType | null;
  q?: string;
}

@Injectable({ providedIn: 'root' })
export class ReferenceService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  list(query: ReferenceQuery = {}): Observable<Reference[]> {
    let params = new HttpParams();
    if (query.category) params = params.set('category', query.category);
    if (query.system) params = params.set('system', query.system);
    if (query.q && query.q.trim()) params = params.set('q', query.q.trim());
    return this.http.get<Reference[]>(`${this.base}/references`, { params });
  }

  create(payload: ReferencePayload): Observable<Reference> {
    return this.http.post<Reference>(`${this.base}/admin/references`, payload);
  }

  update(id: number, payload: Partial<ReferencePayload>): Observable<Reference> {
    return this.http.put<Reference>(`${this.base}/admin/references/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/references/${id}`);
  }
}
