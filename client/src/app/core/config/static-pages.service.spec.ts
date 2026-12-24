import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { StaticPagesService } from './static-pages.service';

describe('StaticPagesService', () => {
  let service: StaticPagesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(StaticPagesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loads and caches a static page', () => {
    service.load('privacy-policy').subscribe((p) => expect(p?.title).toBe('Privacy Policy'));
    httpMock.expectOne('/assets/data/pages/privacy-policy.json').flush({
      title: 'Privacy Policy',
      description: 'desc',
      sections: [],
    });
    service.load('privacy-policy').subscribe((p) => expect(p?.title).toBe('Privacy Policy'));
    httpMock.verify();
  });

  it('returns null on failure and permits a retry', () => {
    service.load('cookie-policy').subscribe((p) => expect(p).toBeNull());
    httpMock.expectOne('/assets/data/pages/cookie-policy.json').error(new ProgressEvent('error'));
    service.load('cookie-policy').subscribe((p) => expect(p?.title).toBe('Cookie Policy'));
    httpMock.expectOne('/assets/data/pages/cookie-policy.json').flush({
      title: 'Cookie Policy',
      description: 'desc',
      sections: [],
    });
  });
});
