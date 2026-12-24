import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StaticPagesService, StaticPageSlug } from '../../core/config/static-pages.service';
import { SeoService } from '../../core/seo/seo.service';
import { AdBanner } from '../../shared/ad-components/ad-banner';
import { AppContent } from '../../shared/models';

@Component({
  selector: 'app-static-page',
  imports: [RouterLink, AdBanner],
  template: `
    <section class="mt-static">
      <div class="mt-container">
        @if (content(); as page) {
          <h1 class="mt-static__title">{{ page.title }}</h1>
          <p class="mt-static__lead">{{ page.description }}</p>
          <div class="mt-static__sections">
            @for (section of page.sections; track section.heading) {
              <div class="mt-card mt-static__section">
                <h2>{{ section.heading }}</h2>
                <p>{{ section.body }}</p>
              </div>
            }
          </div>
        } @else if (loaded()) {
          <div class="mt-card mt-static__missing">
            <h1>Page Unavailable</h1>
            <p>This page could not be loaded.</p>
            <a routerLink="/">Back to Home</a>
          </div>
        } @else {
          <p class="mt-static__loading">Loading...</p>
        }
        <div class="mt-static__ad"><app-ad-banner /></div>
      </div>
    </section>
  `,
  styles: [`
    .mt-static { padding: 2.5rem 0 3rem; max-width: 860px; margin-inline: auto; }
    .mt-static__title { font-size: 2rem; font-weight: 700; color: var(--text-primary); margin: 0 0 0.5rem; }
    .mt-static__lead { color: var(--text-secondary); margin: 0 0 2rem; line-height: 1.6; }
    .mt-static__sections { display: flex; flex-direction: column; gap: 1rem; }
    .mt-static__section { padding: 1.5rem; }
    .mt-static__section h2 { font-size: 1.2rem; font-weight: 600; color: var(--text-primary); margin: 0 0 0.5rem; }
    .mt-static__section p { color: var(--text-secondary); margin: 0; line-height: 1.7; }
    .mt-static__missing { padding: 2rem; text-align: center; }
    .mt-static__missing a { color: var(--primary-color); font-weight: 600; }
    .mt-static__loading, .mt-static__ad { color: var(--text-secondary); }
    .mt-static__ad { margin-top: 2.5rem; }
  `],
})
export class StaticPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly pages = inject(StaticPagesService);
  private readonly seo = inject(SeoService);

  readonly content = signal<AppContent | null>(null);
  readonly loaded = signal<boolean>(false);

  ngOnInit(): void {
    const slug = this.route.snapshot.data['pageSlug'] as StaticPageSlug;
    this.pages.load(slug).subscribe((page) => {
      this.content.set(page);
      this.loaded.set(true);
      if (page) {
        this.seo.setPage({
          title: page.title,
          description: page.description,
          url: typeof window !== 'undefined' ? window.location.href : `/${slug}`,
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: page.title,
            description: page.description,
          },
        });
      }
    });
  }

  ngOnDestroy(): void {
    this.seo.reset();
  }
}
