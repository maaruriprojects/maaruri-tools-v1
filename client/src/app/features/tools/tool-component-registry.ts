import { Type } from '@angular/core';

/**
 * Maps a tool slug to its lazy-loaded standalone component.
 * Adding a tool requires only:
 *  1. An entry in assets/data/tool-registry.json
 *  2. A content JSON file referenced by contentFile
 *  3. A loader entry here (and a search-index.json entry)
 *
 * ToolShell renders the resolved component via ngComponentOutlet, so no
 * component is imported into the initial bundle or hardcoded in a template.
 */
export type ToolComponentLoader = () => Promise<Type<unknown>>;

export const TOOL_COMPONENTS: Record<string, ToolComponentLoader> = {
  'digital-clock': () => import('./time-date-tools/digital-clock').then((m) => m.DigitalClock),
  'analog-clock': () => import('./time-date-tools/analog-clock').then((m) => m.AnalogClock),
  'age-calculator': () => import('./time-date-tools/age-calculator').then((m) => m.AgeCalculator),
  'bmi-calculator': () => import('./health-fitness/bmi-calculator').then((m) => m.BmiCalculator),
  'water-intake-calculator': () =>
    import('./health-fitness/water-intake-calculator').then((m) => m.WaterIntakeCalculator),
  'auto-loan-calculator': () =>
    import('./finance-money-tools/auto-loan-calculator').then((m) => m.AutoLoanCalculator),
  'auto-mouse-mover': () =>
    import('./work-productivity/auto-mouse-mover').then((m) => m.AutoMouseMover),
  'height-conversion': () =>
    import('./converters-calculators/height-conversion').then((m) => m.HeightConversion),
  'word-counter': () => import('./everyday-practical-tools/word-counter').then((m) => m.WordCounter),
};

const pendingLoads = new Map<string, Promise<Type<unknown>>>();

/** Lazy-loads and caches a tool component by slug; resolves null if unregistered. */
export function loadToolComponent(slug: string): Promise<Type<unknown> | null> {
  const loader = TOOL_COMPONENTS[slug];
  if (!loader) return Promise.resolve(null);

  let pending = pendingLoads.get(slug);
  if (!pending) {
    pending = loader().catch((err) => {
      pendingLoads.delete(slug);
      console.error(`Failed to load tool component "${slug}":`, err);
      throw err;
    });
    pendingLoads.set(slug, pending);
  }
  return pending;
}
