import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToolRegistryService } from '../../core/config/tool-registry.service';
import { RecentToolsService } from '../../core/config/recent-tools.service';
import { SeoService } from '../../core/seo/seo.service';
import { AdBanner } from '../../shared/ad-components/ad-banner';
import { getIcon } from '../../shared/icons/icon-map';

@Component({
  selector: 'app-recent-tools',
  imports: [RouterLink, AdBanner],
  template: `
    <section class="mt-recent">
      <div class="mt-container">
        <div class="mt-recent__header">
          <div>
            <h1 class="mt-recent__title">Recent Tools</h1>
            <p class="mt-recent__lead">Tools you opened recently on this device.</p>
          </div>
          @if (recentTools().length > 0) {
            <button type="button" class="mt-recent__clear" (click)="recentToolsService.clear()">
              Clear history
            </button>
          }
        </div>

        @if (loaded()) {
          @if (recentTools().length > 0) {
            <div class="mt-recent__grid">
              @for (tool of recentTools(); track tool.slug) {
                <a class="mt-card mt-recent__card" [routerLink]="'/' + tool.categorySlug + '/' + tool.slug">
                  <span class="mt-recent__icon">{{ getIcon(tool.icon) }}</span>
                  <div class="mt-recent__body">
                    <h2 class="mt-recent__name">{{ tool.name }}</h2>
                    <p class="mt-recent__desc">{{ tool.shortDescription }}</p>
                  </div>
                </a>
              }
            </div>
          } @else {
            <div class="mt-card mt-recent__empty">
              <span class="mt-recent__empty-icon">🕘</span>
              <h2>No recent tools yet</h2>
              <p>Open any tool and it will appear here for quick access.</p>
              <a class="mt-recent__browse" routerLink="/">Browse all tools</a>
            </div>
          }
        } @else {
          <p class="mt-recent__loading">Loading recent tools...</p>
        }

        <div class="mt-recent__ad"><app-ad-banner /></div>
      </div>
    </section>
  `,
  styles: [`
    .mt-recent { padding: 2.5rem 0 3rem; }
    .mt-recent__header {
      display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem;
      margin-bottom: 2rem; flex-wrap: wrap;
    }
    .mt-recent__title { font-size: 2rem; font-weight: 700; color: var(--text-primary); margin: 0 0 0.25rem; }
    .mt-recent__lead { color: var(--text-secondary); margin: 0; }
    .mt-recent__clear {
      background: transparent; border: 1px solid var(--border-color); border-radius: 8px;
      color: var(--text-secondary); padding: 0.5rem 1rem; cursor: pointer;
      font-size: 0.9rem; transition: color var(--transition-fast), border-color var(--transition-fast);
    }
    .mt-recent__clear:hover { color: var(--primary-color); border-color: var(--primary-color); }
    .mt-recent__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
    .mt-recent__card {
      display: flex; align-items: flex-start; gap: 1rem; padding: 1.25rem;
      text-decoration: none; color: var(--text-primary);
    }
    .mt-recent__icon { font-size: 1.75rem; flex-shrink: 0; }
    .mt-recent__name { font-size: 1.1rem; font-weight: 600; margin: 0 0 0.35rem; }
    .mt-recent__desc { font-size: 0.9rem; color: var(--text-secondary); margin: 0; line-height: 1.5; }
    .mt-recent__empty { text-align: center; padding: 3rem 1.5rem; }
    .mt-recent__empty-icon { font-size: 2.5rem; }
    .mt-recent__empty p { color: var(--text-secondary); }
    .mt-recent__browse {
      display: inline-block; margin-top: 0.5rem; padding: 0.6rem 1.25rem;
      background: var(--primary-color); color: #fff; border-radius: 8px;
      text-decoration: none; font-weight: 600;
    }
    .mt-recent__loading { color: var(--text-secondary); }
    .mt-recent__ad { margin-top: 2.5rem; }
  `],
})
export class RecentToolsPage implements OnInit, OnDestroy {
  private readonly registry = inject(ToolRegistryService);
  private readonly seo = inject(SeoService);
  readonly recentToolsService = inject(RecentToolsService);
  readonly recentTools = this.recentToolsService.recentTools;
  readonly loaded = signal(false);
  readonly getIcon = getIcon;

  ngOnInit(): void {
    this.registry.load().subscribe(() => this.loaded.set(true));
    this.seo.setPage({
      title: 'Recent Tools',
      description: 'Your recently used free online utility tools on Maaruri Tools.',
      url: typeof window !== 'undefined' ? window.location.href : '/recent',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Recent Tools',
        description: 'Tools you opened recently on this device.',
      },
    });
  }

  ngOnDestroy(): void {
    this.seo.reset();
  }
}
