import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RecentToolsService } from './recent-tools.service';
import { ToolRegistryService } from './tool-registry.service';
import { Tool } from '../../shared/models';

const tool = (slug: string): Tool => ({
  id: slug,
  slug,
  name: slug,
  categorySlug: 'time-date-tools',
  icon: 'clock',
  shortDescription: `Description for ${slug}`,
  searchKeywords: [],
  isFullWidth: false,
  contentFile: `assets/data/tools/${slug}.json`,
});

describe('RecentToolsService', () => {
  let service: RecentToolsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RecentToolsService);
    httpMock = TestBed.inject(HttpTestingController);
    TestBed.inject(ToolRegistryService).load().subscribe();
    httpMock.expectOne('/assets/data/tool-registry.json').flush({
      categories: [{ slug: 'time-date-tools', name: 'Time & Date Tools', icon: 'clock', description: '' }],
      tools: Array.from({ length: 10 }, (_, i) => tool(`tool-${i}`)),
    });
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('records tools with most recent first and removes duplicates', () => {
    service.record(tool('tool-1'));
    service.record(tool('tool-2'));
    service.record(tool('tool-1'));

    expect(service.recentTools().map((t) => t.slug)).toEqual(['tool-1', 'tool-2']);
  });

  it('caps history at 8 entries', () => {
    for (let i = 0; i < 10; i++) service.record(tool(`tool-${i}`));
    expect(service.recentTools().length).toBe(8);
    expect(service.recentTools()[0].slug).toBe('tool-9');
  });

  it('persists to localStorage and restores on a new instance', () => {
    service.record(tool('tool-3'));
    expect(localStorage.getItem('maaruri-tools:recent')).toContain('tool-3');

    const restored = TestBed.runInInjectionContext(
      () => new RecentToolsService(),
    );
    expect(restored.recentTools().map((t) => t.slug)).toEqual(['tool-3']);
  });

  it('supports remove and clear', () => {
    service.record(tool('tool-1'));
    service.record(tool('tool-2'));
    service.remove('tool-1');
    expect(service.recentTools().map((t) => t.slug)).toEqual(['tool-2']);
    service.clear();
    expect(service.recentTools()).toEqual([]);
  });
});
