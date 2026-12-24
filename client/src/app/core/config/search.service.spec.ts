import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SearchService } from './search.service';

const INDEX = {
  entries: [
    {
      label: 'BMI Calculator',
      type: 'tool',
      slug: 'bmi-calculator',
      categorySlug: 'health-fitness',
      url: '/health-fitness/bmi-calculator',
      keywords: ['bmi', 'body mass index'],
    },
    {
      label: 'Health & Fitness',
      type: 'category',
      slug: 'health-fitness',
      url: '/health-fitness',
      keywords: ['fitness', 'nutrition'],
    },
  ],
};

describe('SearchService', () => {
  let service: SearchService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SearchService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loads the index once for concurrent and subsequent load calls', () => {
    service.load().subscribe();
    service.load().subscribe();
    httpMock.expectOne('/assets/data/search-index.json').flush(INDEX);
    service.load().subscribe((data) => expect(data.entries.length).toBe(2));
    httpMock.verify();
  });

  it('searches labels and keywords case-insensitively', () => {
    service.load().subscribe();
    httpMock.expectOne('/assets/data/search-index.json').flush(INDEX);

    expect(service.search('').length).toBe(0);
    expect(service.search('CALC').map((e) => e.label)).toEqual(['BMI Calculator']);
    expect(service.search('nutrition').map((e) => e.label)).toEqual(['Health & Fitness']);
  });

  it('recovers from a failed load without caching the failure', () => {
    service.load().subscribe((data) => expect(data.entries).toEqual([]));
    httpMock.expectOne('/assets/data/search-index.json').error(new ProgressEvent('error'));

    service.load().subscribe((data) => expect(data.entries.length).toBe(2));
    httpMock.expectOne('/assets/data/search-index.json').flush(INDEX);
  });
});
