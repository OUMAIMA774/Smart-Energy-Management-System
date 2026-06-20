import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    HeaderComponent,
    SidebarComponent,
    FooterComponent
  ],
  template: `
    <div class="main-layout">
      <!-- Header -->
      <app-header (toggleSidebar)="toggleSidebar()"></app-header>

      <!-- Main content area with sidebar -->
      <mat-sidenav-container class="sidenav-container">
        <!-- Sidebar -->
        <mat-sidenav
          #sidenav
          [mode]="sidenavMode()"
          [opened]="sidenavOpened()"
          [fixedInViewport]="isHandset()"
          [fixedTopGap]="64"
          [fixedBottomGap]="0"
          class="sidenav">
          <app-sidebar
            [collapsed]="sidebarCollapsed()"
            (collapsedChange)="onSidebarCollapsedChange($event)">
          </app-sidebar>
        </mat-sidenav>

        <!-- Main content -->
        <mat-sidenav-content class="sidenav-content">
          <div class="content-wrapper">
            <main class="main-content">
              <router-outlet></router-outlet>
            </main>
            <app-footer></app-footer>
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    .main-layout {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }

    .sidenav-container {
      flex: 1;
      margin-top: 64px;
      position: relative;
    }

    .sidenav {
      width: 260px;
      border-right: 1px solid #e0e0e0;
    }

    .sidenav-content {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .content-wrapper {
      display: flex;
      flex-direction: column;
      min-height: 100%;
      background-color: #fafafa;
    }

    .main-content {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
      max-width: 1400px;
      width: 100%;
      margin: 0 auto;
    }

    /* Responsive adjustments */
    @media (max-width: 1024px) {
      .main-content {
        padding: 20px;
      }
    }

    @media (max-width: 768px) {
      .main-content {
        padding: 16px;
      }
    }

    @media (max-width: 480px) {
      .main-content {
        padding: 12px;
      }

      .sidenav-container {
        margin-top: 56px;
      }
    }
  `]
})
export class MainLayoutComponent {
  sidenavOpened = signal(true);
  sidebarCollapsed = signal(false);
  sidenavMode = signal<'side' | 'over'>('side');
  isHandset = signal(false);

  constructor(private breakpointObserver: BreakpointObserver) {
    // Observe screen size changes
    this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.Tablet])
      .subscribe(result => {
        this.isHandset.set(result.matches);
        
        if (result.matches) {
          // Mobile/Tablet: use 'over' mode and close by default
          this.sidenavMode.set('over');
          this.sidenavOpened.set(false);
          this.sidebarCollapsed.set(false);
        } else {
          // Desktop: use 'side' mode and open by default
          this.sidenavMode.set('side');
          this.sidenavOpened.set(true);
        }
      });
  }

  toggleSidebar(): void {
    if (this.sidenavMode() === 'over') {
      // Mobile: toggle open/close
      this.sidenavOpened.update(opened => !opened);
    } else {
      // Desktop: toggle collapse/expand
      this.sidebarCollapsed.update(collapsed => !collapsed);
    }
  }

  onSidebarCollapsedChange(collapsed: boolean): void {
    this.sidebarCollapsed.set(collapsed);
  }
}
