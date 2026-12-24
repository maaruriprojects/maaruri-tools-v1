import { Component, inject, signal, computed, OnInit, OnDestroy, Type } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { ToolRegistryService } from '../../../core/config/tool-registry.service';
import { RecentToolsService } from '../../../core/config/recent-tools.service';
import { SeoService } from '../../../core/seo/seo.service';
import { AdBanner } from '../../../shared/ad-components/ad-banner';
import { Tool, ToolMeta, FaqItem, ToolExample } from '../../../shared/models';
import { getIcon } from '../../../shared/icons/icon-map';
import { loadToolComponent } from '../tool-component-registry';

interface ContentBlock {
  type: 'howItWorks' | 'howToUse' | 'faq' | 'formula' | 'examples';
  title: string;
  icon: string;
}

@Component({
  selector: 'app-tool-shell',
  imports: [CommonModule, RouterLink, AdBanner],
  templateUrl: './tool-shell.html',
  styleUrl: './tool-shell.scss',
})
export class ToolShell implements OnInit, OnDestroy {
  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly registry: ToolRegistryService = inject(ToolRegistryService);
  private readonly recentTools: RecentToolsService = inject(RecentToolsService);
  private readonly seo: SeoService = inject(SeoService);
  private readonly http: HttpClient = inject(HttpClient);
  private readonly _categorySlug = signal<string>('');
  private readonly _toolSlug = signal<string>('');
  readonly loaded = signal<boolean>(false);
  readonly contentError = signal<boolean>(false);
  readonly toolComponent = signal<Type<unknown> | null>(null);

  private contentSub?: Subscription;
  private activeContentKey: string | null = null;
  private componentKey: string | null = null;

  readonly tool = computed<Tool | undefined>(() =>
    this.registry.tools().find(
      (t: Tool) => t.slug === this._toolSlug() && t.categorySlug === this._categorySlug(),
    ),
  );

  readonly category = computed(() =>
    this.registry.getCategory(this._categorySlug()),
  );

  readonly relatedTools = computed<Tool[]>(() =>
    this.registry
      .getToolsForCategory(this._categorySlug())
      .filter((t: Tool) => t.slug !== this._toolSlug())
      .slice(0, 4),
  );

  readonly meta = signal<ToolMeta | null>(null);

  readonly howItWorks = computed<string[]>(() => this.meta()?.howItWorks ?? []);
  readonly howToUse = computed<string[]>(() => this.meta()?.howToUse ?? []);
  readonly faq = computed<FaqItem[]>(() => this.meta()?.faq ?? []);
  readonly examples = computed<ToolExample[]>(() => this.meta()?.examples ?? []);
  readonly formula = computed<string | null>(() => this.meta()?.formula ?? null);

  readonly contentBlocks = computed<ContentBlock[]>(() => {
    const m = this.meta();
    if (!m) return [];
    const blocks: ContentBlock[] = [];
    if (m.howItWorks.length > 0) blocks.push({ type: 'howItWorks', title: 'How It Works', icon: '⚙️' });
    if (m.howToUse.length > 0) blocks.push({ type: 'howToUse', title: 'How to Use', icon: '📋' });
    if (m.formula) blocks.push({ type: 'formula', title: 'Formula Used', icon: '🧮' });
    if (m.examples.length > 0) blocks.push({ type: 'examples', title: 'Examples', icon: '💡' });
    if (m.faq.length > 0) blocks.push({ type: 'faq', title: 'Frequently Asked Questions', icon: '❓' });
    return blocks;
  });

  readonly isFullWidth = computed(() => this.tool()?.isFullWidth ?? false);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this._categorySlug.set(params.get('categorySlug') ?? '');
      this._toolSlug.set(params.get('toolSlug') ?? '');
      this.updatePage();
    });
    this.registry.load().subscribe(() => {
      this.loaded.set(true);
      this.updatePage();
    });
  }

  ngOnDestroy(): void {
    this.contentSub?.unsubscribe();
    this.seo.reset();
  }

  private updatePage(): void {
    this.updateSeo();
    this.loadContent();
    this.loadToolComponent();
  }

  private updateSeo(): void {
    const tool = this.tool();
    const category = this.category();
    if (!tool || !category) return;

    const url = typeof window !== 'undefined'
      ? window.location.href
      : `/${category.slug}/${tool.slug}`;
    const description = tool.shortDescription;

    this.seo.setPage({
      title: `${tool.name} — Free Online Tool`,
      description,
      url,
      keywords: [tool.name, category.name, ...tool.searchKeywords, 'free online tool'].join(', '),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: tool.name,
        description,
        url,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
    });
  }

  private loadToolComponent(): void {
    const tool = this.tool();
    if (!tool) {
      this.componentKey = null;
      this.toolComponent.set(null);
      return;
    }
    if (this.componentKey === tool.slug) return;

    this.componentKey = tool.slug;
    this.toolComponent.set(null);
    this.recentTools.record(tool);

    loadToolComponent(tool.slug).then((component) => {
      if (this.componentKey === tool.slug) {
        this.toolComponent.set(component);
      }
    }).catch(() => {
      if (this.componentKey === tool.slug) {
        this.componentKey = null;
      }
    });
  }

  private loadContent(): void {
    const tool = this.tool();
    if (!tool) {
      this.contentSub?.unsubscribe();
      this.contentSub = undefined;
      this.activeContentKey = null;
      this.meta.set(null);
      this.contentError.set(false);
      return;
    }

    const key = `${tool.categorySlug}/${tool.slug}:${tool.contentFile}`;
    if (this.activeContentKey === key) return;

    this.contentSub?.unsubscribe();
    this.activeContentKey = key;
    this.meta.set(null);
    this.contentError.set(false);

    const path = tool.contentFile.replace(/^assets\//, '/assets/');
    this.contentSub = this.http.get<ToolMeta>(path).subscribe({
      next: (data) => this.meta.set(data),
      error: (err) => {
        console.error('Failed to load tool content:', err);
        this.contentError.set(true);
        if (this.activeContentKey === key) {
          this.activeContentKey = null;
        }
      },
    });
  }

  getIcon(name: string): string {
    return getIcon(name);
  }

  getBlockData(block: ContentBlock): unknown {
    switch (block.type) {
      case 'howItWorks': return this.howItWorks();
      case 'howToUse': return this.howToUse();
      case 'faq': return this.faq();
      case 'examples': return this.examples();
      case 'formula': return this.formula();
      default: return null;
    }
  }
}
