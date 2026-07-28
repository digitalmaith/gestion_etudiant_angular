import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'students', pathMatch: 'full' },
  {
    path: 'students',
    loadComponent: () => import('./features/student-list/student-list').then(m => m.StudentListComponent)
  },
  { path: '**', redirectTo: 'students' }
];