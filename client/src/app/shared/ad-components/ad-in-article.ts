import { Component, inject, input, AfterViewInit } from '@angular/core';
import { AdConfigService } from '../../core/config/ad-config.service';

/**
 * <app-ad-in-article> — In-article ad.
 * Auto-sizes to available space. Insert after every two content sections.
 */
@Component({
  selector: 'app-ad-in-article',
  imports: [],
  templateUrl: './ad-in-article.html',
  styleUrl: './ad-in-article.scss',
})
export class AdInArticle implements AfterViewInit {
  private readonly adConfig = inject(AdConfigService);

  readonly slot = input<string>(this.adConfig.slots.inArticle);
  readonly clientId = input<string>(this.adConfig.clientId);

  ngAfterViewInit(): void {
    this.adConfig.push();
  }
}
