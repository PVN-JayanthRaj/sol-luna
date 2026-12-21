import { Routes } from '@angular/router';
import { authGuard } from '@shared/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'articles/:slug',
    loadComponent: () =>
      import('./pages/article-detail/article-detail.component').then((m) => m.ArticleDetailComponent),
  },
  {
    path: 'references',
    loadComponent: () =>
      import('./pages/references/references.component').then((m) => m.ReferencesComponent),
  },
  {
    path: 'glossary',
    loadComponent: () => import('./pages/glossary/glossary.component').then((m) => m.GlossaryComponent),
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./pages/admin/admin-login/admin-login.component').then((m) => m.AdminLoginComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/admin/admin-dashboard/admin-dashboard.component').then(
        (m) => m.AdminDashboardComponent
      ),
  },
  {
    path: 'admin/editor/new',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/admin/article-editor/article-editor.component').then(
        (m) => m.ArticleEditorComponent
      ),
  },
  {
    path: 'admin/editor/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/admin/article-editor/article-editor.component').then(
        (m) => m.ArticleEditorComponent
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
