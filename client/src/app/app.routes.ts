import { Routes } from '@angular/router';
import { STATIC_PAGE_SLUGS } from './core/config/static-pages.service';

/**
 * All routed features are lazy-loaded via loadComponent so the initial
 * bundle contains only the app shell and shared layout/config services.
 * Static legal routes must be declared before the :categorySlug wildcard.
 */
export const routes: Routes = [
  {
    path: '',
    title: 'Maaruri Tools — Free Online Utility Tools',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'recent',
    title: 'Recent Tools — Maaruri Tools',
    loadComponent: () => import('./features/pages/recent-tools-page').then((m) => m.RecentToolsPage),
  },
  {
    path: 'about',
    title: 'About Us — Maaruri Tools',
    loadComponent: () => import('./features/pages/about-page').then((m) => m.AboutPage),
  },
  {
    path: 'contact',
    title: 'Contact Us — Maaruri Tools',
    loadComponent: () => import('./features/pages/contact-page').then((m) => m.ContactPage),
  },
  {
    path: 'opportunities',
    title: 'Opportunities — Maaruri Tools',
    loadComponent: () => import('./features/pages/opportunities-page').then((m) => m.OpportunitiesPage),
  },
  ...STATIC_PAGE_SLUGS.map((slug) => ({
    path: slug,
    title: `${slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} — Maaruri Tools`,
    data: { pageSlug: slug },
    loadComponent: () => import('./features/pages/static-page').then((m) => m.StaticPage),
  })),
  {
    path: '404',
    title: 'Page Not Found — Maaruri Tools',
    loadComponent: () => import('./features/pages/not-found-page').then((m) => m.NotFoundPage),
  },
  {
    path: ':categorySlug/:toolSlug',
    title: 'Tool — Maaruri Tools',
    loadComponent: () => import('./features/tools/tool-shell/tool-shell').then((m) => m.ToolShell),
  },
  {
    path: ':categorySlug',
    title: 'Category — Maaruri Tools',
    loadComponent: () => import('./features/category/category-page').then((m) => m.CategoryPage),
  },
  { path: '**', redirectTo: '404' },
];
