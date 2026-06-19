import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { EstadoPrompt } from '../../core/models/prompt.model';

/** Etiqueta de color según el estado de validación del prompt. */
@Component({
  selector: 'app-estado-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [class]="clase()">{{ estado() }}</span>`,
  styles: [
    `
      .badge {
        display: inline-block;
        padding: 2px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        line-height: 18px;
      }
      .b-borrador {
        background: #fff4e0;
        color: #b26a00;
      }
      .b-validado {
        background: #e3f6e9;
        color: #1a7f43;
      }
      .b-obsoleto {
        background: #f0f1f3;
        color: #8a8f98;
        text-decoration: line-through;
      }
    `,
  ],
})
export class EstadoBadge {
  readonly estado = input.required<EstadoPrompt>();

  protected readonly clase = computed(
    () =>
      ({ Borrador: 'b-borrador', Validado: 'b-validado', Obsoleto: 'b-obsoleto' })[this.estado()],
  );
}
