import { routes } from './app.routes';
import { STATIC_PAGE_SLUGS } from './core/config/static-pages.service';

describe('app routes', () => {
  it('declares all static legal routes before dynamic category routes', () => {
    const paths = routes.map((r) => r.path);
    const categoryIndex = paths.indexOf(':categorySlug');
    expect(categoryIndex).toBeGreaterThan(-1);
    for (const slug of STATIC_PAGE_SLUGS) {
      expect(paths.indexOf(slug)).toBeGreaterThan(-1);
      expect(paths.indexOf(slug)).toBeLessThan(categoryIndex);
    }
  });

  it('uses lazy loadComponent for every routed feature', async () => {
    for (const route of routes) {
      if (route.loadComponent) {
        const component = await route.loadComponent();
        expect(component).toBeTruthy();
      }
    }
    expect(routes.filter((r) => r.loadComponent).length).toBeGreaterThanOrEqual(10);
  });
});
