import { Component, inject, input, AfterViewInit } from '@angular/core';
import { AdConfigService } from '../../core/config/ad-config.service';

/**
 * <app-ad-banner> — Bottom banner ad.
 * Always visible, auto width, reserved min-height to prevent CLS.
 * Defaults come from AdConfigService; override [slot] for a specific placement.
 */
@Component({
  selector: 'app-ad-banner',
  imports: [],
  templateUrl: './ad-banner.html',
  styleUrl: './ad-banner.scss',
})
export class AdBanner implements AfterViewInit {
  private readonly adConfig = inject(AdConfigService);

  /** Google AdSense slot ID — defaults to the configured banner slot. */
  readonly slot = input<string>(this.adConfig.slots.banner);
  /** Publisher ID — defaults to the configured AdSense client ID. */
  readonly clientId = input<string>(this.adConfig.clientId);

  ngAfterViewInit(): void {
    this.adConfig.push();
  }
}
