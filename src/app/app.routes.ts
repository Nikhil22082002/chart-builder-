import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ChartBuilderComponent } from './features/chart-builder/chart-builder.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardComponent
  },
  {
    path: 'charts/new',
    component: ChartBuilderComponent
  },
  {
    path: 'charts/:id/edit',
    component: ChartBuilderComponent
  },
  {
    path: '**',
    redirectTo: ''
  }
];
