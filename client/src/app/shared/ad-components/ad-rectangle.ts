import { Component, inject, input, AfterViewInit } from '@angular/core';
import { AdConfigService } from '../../core/config/ad-config.service';

/**
 * <app-ad-rectangle> — Right-side rectangle ad.
 * Desktop: right side of tool workspace.
 * Tablet:  shrinks gracefully.
 * Mobile:  hides from right side, moves below tool automatically.
 */
@Component({
  selector: 'app-ad-rectangle',
  imports: [],
  templateUrl: './ad-rectangle.html',
  styleUrl: './ad-rectangle.scss',
})
export class AdRectangle implements AfterViewInit {
  private readonly adConfig = inject(AdConfigService);

  readonly slot = input<string>(this.adConfig.slots.rectangle);
  readonly clientId = input<string>(this.adConfig.clientId);

  ngAfterViewInit(): void {
    this.adConfig.push();
  }
}
