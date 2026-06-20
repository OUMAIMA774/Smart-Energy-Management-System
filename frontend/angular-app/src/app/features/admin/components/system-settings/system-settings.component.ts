import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-system-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatDividerModule,
    MatIconModule,
    TranslateModule,
  ],
  template: `
    <div class="system-settings-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <mat-icon>settings</mat-icon>
            {{ 'admin.systemSettings' | translate }}
          </mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="settingsForm" (ngSubmit)="saveSettings()">
            <!-- General Settings Section -->
            <div class="settings-section">
              <h3>{{ 'admin.generalSettings' | translate }}</h3>
              <mat-divider></mat-divider>

              <div class="settings-row">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.systemName' | translate }}</mat-label>
                  <input matInput formControlName="systemName" />
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.defaultLanguage' | translate }}</mat-label>
                  <mat-select formControlName="defaultLanguage">
                    <mat-option value="en">English</mat-option>
                    <mat-option value="fr">Français</mat-option>
                  </mat-select>
                </mat-form-field>
              </div>

              <div class="settings-row">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.timezone' | translate }}</mat-label>
                  <mat-select formControlName="timezone">
                    <mat-option value="UTC">UTC</mat-option>
                    <mat-option value="America/New_York">America/New York</mat-option>
                    <mat-option value="Europe/Paris">Europe/Paris</mat-option>
                    <mat-option value="Asia/Tokyo">Asia/Tokyo</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.dateFormat' | translate }}</mat-label>
                  <mat-select formControlName="dateFormat">
                    <mat-option value="MM/DD/YYYY">MM/DD/YYYY</mat-option>
                    <mat-option value="DD/MM/YYYY">DD/MM/YYYY</mat-option>
                    <mat-option value="YYYY-MM-DD">YYYY-MM-DD</mat-option>
                  </mat-select>
                </mat-form-field>
              </div>
            </div>

            <!-- Data Retention Settings Section -->
            <div class="settings-section">
              <h3>{{ 'admin.dataRetention' | translate }}</h3>
              <mat-divider></mat-divider>

              <div class="settings-row">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.sensorDataRetention' | translate }}</mat-label>
                  <input matInput type="number" formControlName="sensorDataRetentionDays" />
                  <span matSuffix>{{ 'admin.days' | translate }}</span>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.alertRetention' | translate }}</mat-label>
                  <input matInput type="number" formControlName="alertRetentionDays" />
                  <span matSuffix>{{ 'admin.days' | translate }}</span>
                </mat-form-field>
              </div>

              <div class="settings-row">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.auditLogRetention' | translate }}</mat-label>
                  <input matInput type="number" formControlName="auditLogRetentionDays" />
                  <span matSuffix>{{ 'admin.days' | translate }}</span>
                </mat-form-field>
              </div>
            </div>

            <!-- Security Settings Section -->
            <div class="settings-section">
              <h3>{{ 'admin.securitySettings' | translate }}</h3>
              <mat-divider></mat-divider>

              <div class="settings-row">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.sessionTimeout' | translate }}</mat-label>
                  <input matInput type="number" formControlName="sessionTimeoutMinutes" />
                  <span matSuffix>{{ 'admin.minutes' | translate }}</span>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.passwordMinLength' | translate }}</mat-label>
                  <input matInput type="number" formControlName="passwordMinLength" />
                </mat-form-field>
              </div>

              <div class="settings-row">
                <mat-slide-toggle formControlName="requirePasswordChange">
                  {{ 'admin.requirePasswordChange' | translate }}
                </mat-slide-toggle>

                <mat-slide-toggle formControlName="enableMFA">
                  {{ 'admin.enableMFA' | translate }}
                </mat-slide-toggle>
              </div>
            </div>

            <!-- Notification Settings Section -->
            <div class="settings-section">
              <h3>{{ 'admin.notificationSettings' | translate }}</h3>
              <mat-divider></mat-divider>

              <div class="settings-row">
                <mat-slide-toggle formControlName="emailNotificationsEnabled">
                  {{ 'admin.emailNotifications' | translate }}
                </mat-slide-toggle>

                <mat-slide-toggle formControlName="smsNotificationsEnabled">
                  {{ 'admin.smsNotifications' | translate }}
                </mat-slide-toggle>
              </div>

              <div class="settings-row">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.smtpServer' | translate }}</mat-label>
                  <input matInput formControlName="smtpServer" />
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.smtpPort' | translate }}</mat-label>
                  <input matInput type="number" formControlName="smtpPort" />
                </mat-form-field>
              </div>

              <div class="settings-row">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.fromEmail' | translate }}</mat-label>
                  <input matInput type="email" formControlName="fromEmail" />
                </mat-form-field>
              </div>
            </div>

            <!-- Alert Thresholds Section -->
            <div class="settings-section">
              <h3>{{ 'admin.alertThresholds' | translate }}</h3>
              <mat-divider></mat-divider>

              <div class="settings-row">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.criticalThreshold' | translate }}</mat-label>
                  <input matInput type="number" formControlName="criticalThreshold" />
                  <span matSuffix>kWh</span>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>{{ 'admin.highThreshold' | translate }}</mat-label>
                  <input matInput type="number" formControlName="highThreshold" />
                  <span matSuffix>kWh</span>
                </mat-form-field>
              </div>
            </div>

            <!-- Actions -->
            <div class="actions">
              <button mat-button type="button" (click)="resetForm()">
                {{ 'admin.reset' | translate }}
              </button>
              <button mat-raised-button color="primary" type="submit" [disabled]="!settingsForm.valid">
                <mat-icon>save</mat-icon>
                {{ 'admin.saveSettings' | translate }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .system-settings-container {
      padding: 20px;
      max-width: 1000px;
      margin: 0 auto;
    }

    mat-card-header {
      margin-bottom: 20px;
    }

    mat-card-title {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .settings-section {
      margin-bottom: 30px;
    }

    .settings-section h3 {
      margin-bottom: 10px;
      color: #333;
    }

    mat-divider {
      margin-bottom: 20px;
    }

    .settings-row {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin-bottom: 20px;
    }

    .settings-row mat-form-field {
      width: 100%;
    }

    .settings-row mat-slide-toggle {
      margin-top: 10px;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 30px;
    }

    @media (max-width: 768px) {
      .settings-row {
        grid-template-columns: 1fr;
      }

      .actions {
        flex-direction: column;
      }

      .actions button {
        width: 100%;
      }
    }
  `],
})
export class SystemSettingsComponent implements OnInit {
  settingsForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationService
  ) {
    this.settingsForm = this.fb.group({
      // General Settings
      systemName: ['Smart Energy Management System', Validators.required],
      defaultLanguage: ['en', Validators.required],
      timezone: ['UTC', Validators.required],
      dateFormat: ['YYYY-MM-DD', Validators.required],

      // Data Retention
      sensorDataRetentionDays: [730, [Validators.required, Validators.min(1)]],
      alertRetentionDays: [365, [Validators.required, Validators.min(1)]],
      auditLogRetentionDays: [730, [Validators.required, Validators.min(1)]],

      // Security
      sessionTimeoutMinutes: [30, [Validators.required, Validators.min(1)]],
      passwordMinLength: [8, [Validators.required, Validators.min(6)]],
      requirePasswordChange: [false],
      enableMFA: [false],

      // Notifications
      emailNotificationsEnabled: [true],
      smsNotificationsEnabled: [false],
      smtpServer: ['smtp.gmail.com'],
      smtpPort: [587, Validators.required],
      fromEmail: ['noreply@smartenergy.com', [Validators.required, Validators.email]],

      // Alert Thresholds
      criticalThreshold: [1000, [Validators.required, Validators.min(0)]],
      highThreshold: [800, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    // TODO: Load settings from backend or localStorage
    console.log('Loading system settings...');
  }

  saveSettings(): void {
    if (this.settingsForm.valid) {
      // TODO: Save settings to backend
      console.log('Saving settings:', this.settingsForm.value);
      this.notificationService.success('Settings saved successfully');
    }
  }

  resetForm(): void {
    this.settingsForm.reset({
      systemName: 'Smart Energy Management System',
      defaultLanguage: 'en',
      timezone: 'UTC',
      dateFormat: 'YYYY-MM-DD',
      sensorDataRetentionDays: 730,
      alertRetentionDays: 365,
      auditLogRetentionDays: 730,
      sessionTimeoutMinutes: 30,
      passwordMinLength: 8,
      requirePasswordChange: false,
      enableMFA: false,
      emailNotificationsEnabled: true,
      smsNotificationsEnabled: false,
      smtpServer: 'smtp.gmail.com',
      smtpPort: 587,
      fromEmail: 'noreply@smartenergy.com',
      criticalThreshold: 1000,
      highThreshold: 800,
    });
  }
}
