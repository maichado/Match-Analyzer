import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/app-shell.component').then((m) => m.AppShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./features/home/home.component').then((m) => m.HomeComponent),
        data: { animation: 'home' },
      },
      {
        path: 'match/:id',
        loadComponent: () =>
          import('./features/match-details/match-details.component').then(
            (m) => m.MatchDetailsComponent,
          ),
        data: { animation: 'detail' },
      },
    ],
  },
];
