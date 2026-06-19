import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { DxChartModule, DxPieChartModule } from 'devextreme-angular';

import { MetricsService } from '../../core/services/metrics.service';
import { KpiTile } from '../../shared/kpi-tile/kpi-tile';

/** Métricas de Eficiencia: distribución de la biblioteca y desempeño agregado. */
@Component({
  selector: 'app-metricas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DxChartModule, DxPieChartModule, DecimalPipe, KpiTile],
  templateUrl: './metricas.html',
  styleUrl: './metricas.scss',
})
export class Metricas {
  protected readonly metrics = inject(MetricsService);
}
