import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { SeoService } from './seo.service';
import { AppConfigService } from '../config/app-config.service';

describe('SeoService', () => {
  let seo: SeoService;
  let title: Title;
  let meta: Meta;
  let config: AppConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    seo = TestBed.inject(SeoService);
    title = TestBed.inject(Title);
    meta = TestBed.inject(Meta);
    config = TestBed.inject(AppConfigService);
  });

  it('uses the configured site name and defaults', () => {
    seo.setPage({ title: 'Digital Clock', url: '/time-date-tools/digital-clock' });
    expect(title.getTitle()).toBe('Digital Clock | Maaruri Tools');
    expect(meta.getTag('name="description"')?.content).toBe(config.defaultSeoDescription);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      '/time-date-tools/digital-clock',
    );
  });

  it('restores site defaults on reset', () => {
    seo.reset();
    expect(title.getTitle()).toBe(config.defaultSeoTitle);
    expect(meta.getTag('name="keywords"')?.content).toBe(config.defaultSeoKeywords);
  });
});
