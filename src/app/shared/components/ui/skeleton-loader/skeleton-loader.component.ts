import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'ma-skeleton-loader',
  standalone: true,
  template: `
    <div
      class="animate-pulse rounded-2xl bg-gradient-to-r from-white/5 via-white/10 to-white/5 bg-[length:200%_100%]"
      [class]="hostClass"
      [style.height]="height"
    ></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonLoaderComponent {
  @Input() height = '140px';
  @Input() hostClass = '';
}
