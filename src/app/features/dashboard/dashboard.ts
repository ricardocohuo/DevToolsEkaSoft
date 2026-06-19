import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { DxButtonModule, DxChartModule } from 'devextreme-angular';

import { MetricsService, Periodo } from '../../core/services/metrics.service';
import { CATEGORIA_LABEL, Prompt, tasaExito, tiempoRelativo } from '../../core/models/prompt.model';
import { KpiTile } from '../../shared/kpi-tile/kpi-tile';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';

/** Panel de Control: KPIs de eficiencia, actividad en el tiempo, alto rendimiento y auditoría. */
@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DxButtonModule, DxChartModule, DecimalPipe, KpiTile, EstadoBadge],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly router = inject(Router);
  protected readonly metrics = inject(MetricsService);

  protected readonly CATEGORIA_LABEL = CATEGORIA_LABEL;
  protected readonly tasaExito = tasaExito;
  protected readonly tiempoRelativo = tiempoRelativo;

  protected readonly periodo = signal<Periodo>('mes');
  protected readonly serie = computed(() => this.metrics.calcularSerie(this.periodo()));
  private readonly ultimaEtiqueta = computed(() => this.serie().at(-1)?.etiqueta ?? '');
  protected readonly eventosRecientes = computed(() => this.metrics.eventosAuditoria().slice(0, 6));

  /** Resalta la barra más reciente (como el "hoy" del mockup). */
  protected customizarPunto = (info: { argument: string }) =>
    info.argument === this.ultimaEtiqueta() ? { color: '#1d4ed8' } : { color: '#bcd3f7' };

  protected setPeriodo(p: Periodo): void {
    this.periodo.set(p);
  }

  protected ver(p: Prompt): void {
    this.router.navigate(['/prompt', p.id]);
  }

  protected irA(ruta: string): void {
    this.router.navigateByUrl(ruta);
  }
}
