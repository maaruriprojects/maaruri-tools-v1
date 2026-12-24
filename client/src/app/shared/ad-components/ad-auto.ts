import { Component, inject, input, AfterViewInit } from '@angular/core';
import { AdConfigService } from '../../core/config/ad-config.service';

/**
 * <app-ad-auto> — Hero section auto-format ad.
 * Defaults come from AdConfigService; override [slot] for a specific placement.
 */
@Component({
  selector: 'app-ad-auto',
  imports: [],
  templateUrl: './ad-auto.html',
  styleUrl: './ad-auto.scss',
})
export class AdAuto implements AfterViewInit {
  private readonly adConfig = inject(AdConfigService);

  readonly slot = input<string>(this.adConfig.slots.auto);
  readonly clientId = input<string>(this.adConfig.clientId);

  ngAfterViewInit(): void {
    this.adConfig.push();
  }
}
