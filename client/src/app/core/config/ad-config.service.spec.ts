import { TestBed } from '@angular/core/testing';
import { AdConfigService } from './ad-config.service';

describe('AdConfigService', () => {
  it('exposes centralized client ID and slot defaults', () => {
    const config = TestBed.inject(AdConfigService);
    expect(config.clientId).toBe('ca-pub-XXXXXXXXXXXXXXXX');
    expect(config.slots.banner).toBe('0000000000');
    expect(config.slots.auto).toBe('0000000000');
    expect(config.slots.rectangle).toBe('0000000000');
    expect(config.slots.inArticle).toBe('0000000000');
  });

  it('pushes exactly one ad unit per call', () => {
    const config = TestBed.inject(AdConfigService);
    const w = window as unknown as { adsbygoogle?: unknown[] };
    w.adsbygoogle = [];
    config.push();
    config.push();
    expect(w.adsbygoogle.length).toBe(2);
  });
});
