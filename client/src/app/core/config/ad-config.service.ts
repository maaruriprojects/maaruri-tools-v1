import { Injectable, inject } from '@angular/core';
import { AppConfigService } from './app-config.service';

interface AdSenseWindow {
  adsbygoogle?: unknown[];
}

/**
 * Centralizes AdSense publisher ID, slot IDs, and the adsbygoogle push.
 * Ad components read their defaults from here instead of duplicating
 * placeholder IDs or AdSense bootstrap logic.
 */
@Injectable({ providedIn: 'root' })
export class AdConfigService {
  private readonly config = inject(AppConfigService);

  get clientId(): string {
    return this.config.adsClientId;
  }

  get slots() {
    return this.config.adSlots;
  }

  /** Pushes a new ad unit to the AdSense queue when running in a browser. */
  push(): void {
    if (typeof window === 'undefined') return;
    try {
      const w = window as unknown as AdSenseWindow;
      if (!w.adsbygoogle) w.adsbygoogle = [];
      w.adsbygoogle.push({});
    } catch (e) {
      console.warn('AdSense push failed:', e);
    }
  }
}
