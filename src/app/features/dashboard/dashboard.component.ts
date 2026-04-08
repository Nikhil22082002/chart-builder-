import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { ChartStorageService } from '../../core/services/chart-storage.service';
import { ChartRendererComponent } from '../../shared/components/chart-renderer/chart-renderer.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    ChartRendererComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private readonly storage = inject(ChartStorageService);
  private readonly router = inject(Router);

  readonly charts$ = this.storage.charts$;
  readonly loading$ = this.storage.loading$;

  onDelete(chartId: string): void {
    this.storage.deleteChart(chartId);
  }

  onEdit(chartId: string): void {
    this.router.navigate(['/charts', chartId, 'edit']);
  }
}
