import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { AlertListComponent } from './components/alert-list/alert-list.component';
import { AlertDetailComponent } from './components/alert-detail/alert-detail.component';
import { AlertRulesComponent } from './components/alert-rules/alert-rules.component';
import { RecommendationsComponent } from './components/recommendations/recommendations.component';

export const ALERTS_ROUTES: Routes = [
  {
    path: '',
    component: AlertListComponent,
    canActivate: [authGuard],
  },
  {
    path: 'rules',
    component: AlertRulesComponent,
    canActivate: [authGuard],
  },
  {
    path: 'recommendations',
    component: RecommendationsComponent,
    canActivate: [authGuard],
  },
  {
    path: ':id',
    component: AlertDetailComponent,
    canActivate: [authGuard],
  },
];
