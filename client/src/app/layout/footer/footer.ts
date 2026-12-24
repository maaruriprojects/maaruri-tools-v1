import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToolRegistryService } from '../../core/config/tool-registry.service';
import { Tool } from '../../shared/models';

const POPULAR_TOOL_SLUGS = [
  'digital-clock',
  'bmi-calculator',
  'height-conversion',
  'word-counter',
];

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  styleUrl: './footer.scss',
  templateUrl: './footer.html',
})
export class Footer implements OnInit {
  private readonly registry = inject(ToolRegistryService);

  protected readonly year = signal(new Date().getFullYear());
  readonly categories = this.registry.categories;
  readonly popularTools = computed<Tool[]>(() =>
    POPULAR_TOOL_SLUGS
      .map((slug) => this.registry.tools().find((t) => t.slug === slug))
      .filter((tool): tool is Tool => tool !== undefined),
  );

  ngOnInit(): void {
    this.registry.load().subscribe();
  }
}
