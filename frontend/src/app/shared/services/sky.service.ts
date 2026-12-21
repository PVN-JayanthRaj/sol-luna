import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GlossaryTerm, SkySnapshot, SkyTransitNote, SystemType } from '@shared/models';

@Injectable({ providedIn: 'root' })
export class SkyService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  getSkySnapshot(): Observable<SkySnapshot> {
    return this.http.get<SkySnapshot>(`${this.base}/sky-snapshot`);
  }

  updateSkyNote(
    id: number,
    payload: { headline: string; detail: string; system_type: SystemType; badge: string }
  ): Observable<SkyTransitNote> {
    return this.http.put<SkyTransitNote>(`${this.base}/admin/sky-notes/${id}`, payload);
  }

  getGlossary(system?: SystemType | null, q?: string): Observable<GlossaryTerm[]> {
    let params = new HttpParams();
    if (system) params = params.set('system', system);
    if (q && q.trim()) params = params.set('q', q.trim());
    return this.http.get<GlossaryTerm[]>(`${this.base}/glossary`, { params });
  }
}
