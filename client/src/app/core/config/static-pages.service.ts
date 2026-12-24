import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, shareReplay, catchError } from 'rxjs';
import { AppContent } from '../../shared/models';

export const STATIC_PAGE_SLUGS = [
  'privacy-policy',
  'terms-of-service',
  'cookie-policy',
] as const;

export type StaticPageSlug = typeof STATIC_PAGE_SLUGS[number];

/**
 * Loads static legal/info page content from assets/data/pages/*.json.
 * Only allowlisted slugs are requested; successful loads are cached.
 */
@Injectable({ providedIn: 'root' })
export class StaticPagesService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<StaticPageSlug, Observable<AppContent | null>>();

  load(slug: StaticPageSlug): Observable<AppContent | null> {
    let cached = this.cache.get(slug);
    if (!cached) {
      cached = this.http.get<AppContent>(`/assets/data/pages/${slug}.json`).pipe(
        catchError((err) => {
          console.error(`Failed to load static page "${slug}":`, err);
          this.cache.delete(slug);
          return of(null);
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
      this.cache.set(slug, cached);
    }
    return cached;
  }
}
