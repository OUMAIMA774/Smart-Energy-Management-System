import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { ConsumptionAnalysisComponent } from './components/consumption-analysis/consumption-analysis.component';
import { TrendAnalysisComponent } from './components/trend-analysis/trend-analysis.component';
import { ComparisonViewComponent } from './components/comparison-view/comparison-view.component';
import { EfficiencyScoreComponent } from './components/efficiency-score/efficiency-score.component';

export const ANALYTICS_ROUTES: Routes = [
  {
    path: 'consumption',
    component: ConsumptionAnalysisComponent,
    canActivate: [authGuard],
  },
  {
    path: 'trends',
    component: TrendAnalysisComponent,
    canActivate: [authGuard],
  },
  {
    path: 'comparison',
    component: ComparisonViewComponent,
    canActivate: [authGuard],
  },
  {
    path: 'efficiency',
    component: EfficiencyScoreComponent,
    canActivate: [authGuard],
  },
  {
    path: '',
    redirectTo: 'consumption',
    pathMatch: 'full',
  },
];
