import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface AdSlots {
  banner: string;
  auto: string;
  rectangle: string;
  inArticle: string;
}

export interface AppConfig {
  siteName: string;
  baseUrl: string;
  adsClientId: string;
  adSlots: AdSlots;
  defaultLocale: string;
  production: boolean;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  defaultSeoKeywords: string;
}

const DEFAULT_AD_SLOTS: AdSlots = {
  banner: '0000000000',
  auto: '0000000000',
  rectangle: '0000000000',
  inArticle: '0000000000',
};

/**
 * Single source of truth for app-wide configuration. Loaded from the
 * Angular environment files; features inject this service instead of
 * importing environment directly or hardcoding site/ad/SEO values.
 */
@Injectable({ providedIn: 'root' })
export class AppConfigService {
  private readonly config: AppConfig = {
    siteName: environment.siteName,
    baseUrl: environment.baseUrl,
    adsClientId: environment.adsClientId,
    adSlots: { ...DEFAULT_AD_SLOTS },
    defaultLocale: environment.defaultLocale,
    production: environment.production,
    defaultSeoTitle: `${environment.siteName} — Free Online Utility Tools`,
    defaultSeoDescription:
      'Free online utility tools — calculators, converters, timers, clocks, and more. ' +
      'Fast, private, and works directly in your browser. No signup, no download.',
    defaultSeoKeywords:
      'free online tools, utility tools, calculators, converters, timers, clocks, ' +
      'web tools, maaruri tools',
  };

  get(): AppConfig {
    return this.config;
  }

  get siteName(): string {
    return this.config.siteName;
  }

  get baseUrl(): string {
    return this.config.baseUrl;
  }

  get adsClientId(): string {
    return this.config.adsClientId;
  }

  get adSlots(): AdSlots {
    return this.config.adSlots;
  }

  get defaultLocale(): string {
    return this.config.defaultLocale;
  }

  get isProduction(): boolean {
    return this.config.production;
  }

  get defaultSeoTitle(): string {
    return this.config.defaultSeoTitle;
  }

  get defaultSeoDescription(): string {
    return this.config.defaultSeoDescription;
  }

  get defaultSeoKeywords(): string {
    return this.config.defaultSeoKeywords;
  }

  /** Absolute URL for a site-relative path, or '/' when DOM is unavailable. */
  absoluteUrl(path: string): string {
    if (typeof window === 'undefined') return path || this.config.baseUrl;
    return new URL(path || this.config.baseUrl, window.location.origin).href;
  }
}
