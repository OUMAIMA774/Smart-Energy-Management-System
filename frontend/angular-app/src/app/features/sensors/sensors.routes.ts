import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { SensorListComponent } from './components/sensor-list/sensor-list.component';
import { SensorFormComponent } from './components/sensor-form/sensor-form.component';
import { SensorDetailComponent } from './components/sensor-detail/sensor-detail.component';

export const SENSORS_ROUTES: Routes = [
  { 
    path: '', 
    component: SensorListComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'new', 
    component: SensorFormComponent,
    canActivate: [authGuard]
  },
  { 
    path: ':id', 
    component: SensorDetailComponent,
    canActivate: [authGuard]
  },
  { 
    path: ':id/edit', 
    component: SensorFormComponent,
    canActivate: [authGuard]
  }
];
