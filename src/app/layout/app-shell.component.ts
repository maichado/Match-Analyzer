import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { routeAnimations } from '../animations/route.animations';
import { AppHeaderComponent } from './app-header.component';

@Component({
  selector: 'ma-app-shell',
  standalone: true,
  imports: [RouterOutlet, AppHeaderComponent],
  template: `
    <ma-app-header />
    <main class="mx-auto max-w-7xl px-4 pb-20 pt-28 md:pt-32">
      <div [@routeAnimations]="prepareRoute(outlet)">
        <router-outlet #outlet="outlet" />
      </div>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [routeAnimations],
})
export class AppShellComponent {
  prepareRoute(outlet: RouterOutlet): string {
    const snapshot = outlet?.activatedRoute?.snapshot;
    const animation = (snapshot?.data as { animation?: string } | undefined)?.animation ?? 'none';
    const id = snapshot?.paramMap.get('id');
    return `${animation}-${id ?? 'root'}`;
  }
}
