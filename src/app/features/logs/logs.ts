import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';

import { MetricsService } from '../../core/services/metrics.service';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';

/** Logs de Auditoría: traza de cada versión (cómo se construyen y mejoran los prompts). */
@Component({
  selector: 'app-logs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DxDataGridModule, DxTemplateModule, DatePipe, EstadoBadge],
  templateUrl: './logs.html',
  styleUrl: './logs.scss',
})
export class Logs {
  private readonly router = inject(Router);
  protected readonly metrics = inject(MetricsService);

  protected ver(promptId: string): void {
    this.router.navigate(['/prompt', promptId]);
  }
}
