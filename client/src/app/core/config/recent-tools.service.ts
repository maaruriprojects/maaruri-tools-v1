import { Injectable, computed, inject, signal } from '@angular/core';
import { Tool } from '../../shared/models';
import { ToolRegistryService } from './tool-registry.service';

const STORAGE_KEY = 'maaruri-tools:recent';
const MAX_RECENT = 8;

export interface RecentToolRef {
  categorySlug: string;
  slug: string;
  visitedAt: number;
}

/**
 * Tracks the tools a visitor opens, persisted in localStorage.
 * Only lightweight keys are stored; display details are resolved from the
 * tool registry so names/descriptions stay current.
 */
@Injectable({ providedIn: 'root' })
export class RecentToolsService {
  private readonly registry = inject(ToolRegistryService);
  private readonly _refs = signal<RecentToolRef[]>(this.readStorage());

  readonly recentTools = computed<Tool[]>(() => {
    const tools = this.registry.tools();
    return this._refs()
      .map((ref) => tools.find((t) => t.slug === ref.slug && t.categorySlug === ref.categorySlug))
      .filter((tool): tool is Tool => tool !== undefined);
  });

  record(tool: Tool): void {
    const next = [
      { categorySlug: tool.categorySlug, slug: tool.slug, visitedAt: Date.now() },
      ...this._refs().filter(
        (ref) => !(ref.slug === tool.slug && ref.categorySlug === tool.categorySlug),
      ),
    ].slice(0, MAX_RECENT);
    this.setRefs(next);
  }

  remove(slug: string, categorySlug?: string): void {
    this.setRefs(
      this._refs().filter(
        (ref) => !(ref.slug === slug && (categorySlug === undefined || ref.categorySlug === categorySlug)),
      ),
    );
  }

  clear(): void {
    this.setRefs([]);
  }

  private setRefs(refs: RecentToolRef[]): void {
    this._refs.set(refs);
    this.writeStorage(refs);
  }

  private readStorage(): RecentToolRef[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (item): item is RecentToolRef =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as RecentToolRef).slug === 'string' &&
            typeof (item as RecentToolRef).categorySlug === 'string' &&
            typeof (item as RecentToolRef).visitedAt === 'number',
        )
        .slice(0, MAX_RECENT);
    } catch {
      return [];
    }
  }

  private writeStorage(refs: RecentToolRef[]): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(refs));
    } catch (err) {
      console.warn('Could not save recent tools:', err);
    }
  }
}
