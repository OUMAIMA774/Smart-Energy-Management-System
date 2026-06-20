import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { DashboardOverviewComponent } from './dashboard-overview/dashboard-overview.component';

export const DASHBOARD_ROUTES: Routes = [
  { 
    path: '', 
    component: DashboardOverviewComponent,
    canActivate: [authGuard]
  }
];
