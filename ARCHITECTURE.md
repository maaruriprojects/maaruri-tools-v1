# Maaruri Tools — Architecture

## Overview

Maaruri Tools is an Angular 22 standalone single-page application (`client/`) backed by
static JSON catalog/content files under `client/src/assets/data/`. The Express service in
`server/` is an independent health-check stub (`GET /api/health`) and is not called by
the frontend.

## Frontend / backend boundary (decision)

**Keep the static JSON SPA boundary; do not add backend APIs, a database, or auth.**

- Tool catalog, tool SEO/help content, locales, search index, and legal pages are static JSON files shipped with the client build.
- All tool computations run in the browser; user inputs are never sent to a server.
- Persisted browser state is limited to recent tools (`localStorage`) and locale preferences.
- The Express server remains a minimal health endpoint; it is neither a proxy nor an API for the client.
- Revisit this decision only if a requirement needs user accounts, server-side computation, shared state, or server-generated content.

## Directory structure

```
client/src/app/
  app.config.ts                 # root providers (router, HTTP interceptors, ErrorHandler)
  app.routes.ts                 # lazy-loaded feature routes
  app.routes.server.ts          # prerender route manifest (for future SSR)
  core/
    config/                     # app-config, ad-config, tool-registry, tool-component
                                # registry consumers, search, locale, recent-tools,
                                # static-pages services
    error-handling/             # GlobalErrorHandler + httpErrorInterceptor
    loading/                    # LoadingService + loadingInterceptor (owns finalize())
    seo/                        # SeoService (centralized page metadata)
  features/
    home/, category/            # catalog browsing
    tools/                      # ToolShell + lazy tool components + tool-component-registry.ts
    pages/                      # about, contact, opportunities, recent, static legal, 404
  layout/                       # header, sidebar, footer (registry-driven navigation)
  shared/                       # models, ad components, icon map, loading spinner
client/src/assets/data/
  tool-registry.json            # categories + tool metadata
  search-index.json             # offline search entries
  locales.json                  # country/currency/language data
  tools/<category>/<slug>.json  # per-tool SEO & informational content
  pages/<slug>.json             # static legal/info page content
```

## Adding a new tool

1. Add a category/tool entry to `client/src/assets/data/tool-registry.json`.
2. Add `client/src/assets/data/tools/<category>/<slug>.json` matching `ToolMeta`.
3. Add a lazy loader to `TOOL_COMPONENTS` in `client/src/app/features/tools/tool-component-registry.ts`.
4. Add tool and category entries to `client/src/assets/data/search-index.json`.
5. Add the icon key to `client/src/app/shared/icons/icon-map.ts` if it is new.

`ToolShell` resolves the component via `ngComponentOutlet`, loads content JSON with
duplicate/stale-request protection, records the visit in `RecentToolsService`, and sets
per-tool SEO with `SeoService`. No template `@switch` or static component import is needed.

## Centralized configuration

- `AppConfigService` — site name, base URL, SEO defaults, AdSense client ID, ad slot IDs (from `environment*.ts`).
- `AdConfigService` — ad defaults and the single `adsbygoogle.push()` implementation used by all ad components.
- `SeoService` — title, description, keywords, canonical URL, Open Graph/Twitter tags, JSON-LD, and `reset()` for page teardown.
- `getIcon()` in `shared/icons/icon-map.ts` — single registry icon-name to glyph mapping.

## Navigation and pages

- Header dropdown, mobile menu, sidebar, and footer category lists render from `ToolRegistryService.categories()`.
- `/recent` renders `RecentToolsPage` backed by `RecentToolsService` (max 8 entries, localStorage, clearable).
- Legal pages (`/privacy-policy`, `/terms-of-service`, `/cookie-policy`) are static JSON-driven via `StaticPagesService` and `StaticPage`; their content files are drafts requiring legal review before publication.
- All routed features and all tool components are lazy-loaded.

## SSR decision (deferred)

**Do not enable SSR in this phase; keep the client as a static SPA.**

- `app.routes.server.ts` already provides a prerender route manifest (static routes plus helpers to enumerate category and tool paths from the registry) for a future SSR/prerender setup.
- Rationale: no `@angular/ssr` dependency is installed, there is no backend rendering or hydration requirement, and per-tool SEO metadata is already set on navigation.
- Re-evaluate when crawlability/first-contentful-paint requirements justify adding `@angular/ssr`, prerendering, and a host capable of serving rendered HTML.

## Validation

From `client/`:

```bash
npm run build              # production build
npm test -- --watch=false  # Vitest unit tests
```

Known build warnings: the initial bundle budget (500 kB warning) is still exceeded because
global Bootstrap CSS is included in `styles.scss`; several component SCSS files exceed the
6 kB warning budget. `ng test` covers registry, config, SEO, static pages, recent tools, and routes.
