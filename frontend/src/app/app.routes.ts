import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'connexion' },
  { path: 'connexion', loadComponent: () => import('./pages/login/login').then((m) => m.Login), title: 'Connexion — Lyftu' },
  { path: 'inscription', loadComponent: () => import('./pages/signup/signup').then((m) => m.Signup), title: 'Inscription — Lyftu' },
  { path: 'invitation/:token', loadComponent: () => import('./pages/signup/signup').then((m) => m.Signup), title: 'Invitation — Lyftu' },
  { path: 'app/patient', loadComponent: () => import('./pages/patient-dashboard/patient-dashboard').then((m) => m.PatientDashboard), title: 'Espace patient — Lyftu' },
  { path: 'app/professionnel', loadComponent: () => import('./pages/professional-dashboard/professional-dashboard').then((m) => m.ProfessionalDashboard), title: 'Espace professionnel — Lyftu' },
  { path: '**', redirectTo: 'connexion' },
];
