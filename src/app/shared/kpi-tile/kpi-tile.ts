import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Tarjeta de indicador (KPI): etiqueta + icono arriba, valor grande y delta opcional. */
@Component({
  selector: 'app-kpi-tile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kpi">
      <div class="kpi-top">
        <span class="kpi-label">{{ label() }}</span>
        <i class="dx-icon-{{ icon() }}" [style.color]="color()"></i>
      </div>
      <div class="kpi-value-row">
        <span class="kpi-value">{{ valor() }}</span>
        @if (delta()) {
          <span class="kpi-delta" [class.delta-up]="deltaUp()" [class.delta-down]="!deltaUp()">
            {{ deltaUp() ? '↑' : '↓' }} {{ delta() }}
          </span>
        }
      </div>
      @if (sub()) {
        <div class="kpi-sub">{{ sub() }}</div>
      }
    </div>
  `,
  styles: [
    `
      .kpi {
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-radius: var(--radius);
        box-shadow: var(--shadow-card);
        padding: 16px 18px;
        height: 100%;
      }
      .kpi-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .kpi-label {
        font-size: 13px;
        color: var(--c-text-2);
      }
      .kpi-top i {
        font-size: 18px;
      }
      .kpi-value-row {
        display: flex;
        align-items: baseline;
        gap: 8px;
        margin-top: 10px;
      }
      .kpi-value {
        font-size: 28px;
        font-weight: 700;
        color: var(--c-text);
        line-height: 1;
      }
      .kpi-delta {
        font-size: 13px;
        font-weight: 600;
      }
      .delta-up {
        color: var(--c-success);
      }
      .delta-down {
        color: var(--c-danger);
      }
      .kpi-sub {
        font-size: 12px;
        color: var(--c-text-3);
        margin-top: 6px;
      }
    `,
  ],
})
export class KpiTile {
  readonly valor = input.required<string | number | null>();
  readonly label = input.required<string>();
  readonly icon = input('chart');
  readonly color = input('#2563eb');
  readonly sub = input('');
  readonly delta = input('');
  readonly deltaUp = input(true);
}
