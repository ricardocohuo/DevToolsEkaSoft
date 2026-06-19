import { Routes } from '@angular/router';

/**
 * Rutas con carga diferida (loadComponent): cada feature se descarga solo cuando
 * se visita. Los gráficos del dashboard, por ejemplo, no pesan en la carga inicial.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'catalogo' },
  {
    path: 'catalogo',
    title: 'Catálogo de Prompts · Ekasoft AI Context Hub',
    loadComponent: () => import('./features/catalogo/catalogo').then((m) => m.Catalogo),
  },
  {
    path: 'prompt/nuevo',
    title: 'Nuevo Prompt · Ekasoft AI Context Hub',
    loadComponent: () => import('./features/prompt-editor/prompt-editor').then((m) => m.PromptEditor),
  },
  {
    path: 'prompt/:id/editar',
    title: 'Editar Prompt · Ekasoft AI Context Hub',
    loadComponent: () => import('./features/prompt-editor/prompt-editor').then((m) => m.PromptEditor),
  },
  {
    path: 'prompt/:id',
    title: 'Detalle de Prompt · Ekasoft AI Context Hub',
    loadComponent: () => import('./features/prompt-detail/prompt-detail').then((m) => m.PromptDetail),
  },
  {
    path: 'dashboard',
    title: 'Panel de Control · Ekasoft AI Context Hub',
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'metricas',
    title: 'Métricas de Eficiencia · Ekasoft AI Context Hub',
    loadComponent: () => import('./features/metricas/metricas').then((m) => m.Metricas),
  },
  {
    path: 'logs',
    title: 'Logs de Auditoría · Ekasoft AI Context Hub',
    loadComponent: () => import('./features/logs/logs').then((m) => m.Logs),
  },
  { path: '**', redirectTo: 'catalogo' },
];
