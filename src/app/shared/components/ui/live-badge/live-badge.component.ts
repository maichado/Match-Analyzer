import {
  ChangeDetectionStrategy,
  Component,
  Input,
} from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'ma-live-badge',
  standalone: true,
  template: `
    @if (live) {
      <span
        class="inline-flex items-center gap-2 rounded-full border border-ma-accent/40 bg-ma-accent/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-ma-accent"
        [@pulse]="'active'"
      >
        <span class="relative flex h-2 w-2">
          <span
            class="absolute inline-flex h-full w-full animate-ping rounded-full bg-ma-accent opacity-55"
          ></span>
          <span class="relative inline-flex h-2 w-2 rounded-full bg-ma-accent"></span>
        </span>
        Ao vivo
      </span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('pulse', [
      transition('* => active', [
        style({ boxShadow: '0 0 0 0 rgba(34,197,94,0.55)' }),
        animate(
          '1.35s cubic-bezier(0.22, 1, 0.36, 1)',
          style({ boxShadow: '0 0 0 14px rgba(34,197,94,0)' }),
        ),
      ]),
    ]),
  ],
})
export class LiveBadgeComponent {
  @Input({ required: true }) live = false;
}
