import { animate, style, transition, trigger } from '@angular/animations';

/** Sem opacity no container: filhos herdavam fade e podiam ficar invisíveis se a animação não completasse. */
export const routeAnimations = trigger('routeAnimations', [
  transition('* <=> *', [
    style({ transform: 'translateY(12px)' }),
    animate(
      '320ms cubic-bezier(0.22, 1, 0.36, 1)',
      style({ transform: 'translateY(0)' }),
    ),
  ]),
]);
