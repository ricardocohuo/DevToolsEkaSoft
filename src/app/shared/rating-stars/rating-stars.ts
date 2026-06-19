import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DecimalPipe } from '@angular/common';

/** Estrellas de calificación. Solo lectura por defecto; editable para capturar votos. */
@Component({
  selector: 'app-rating-stars',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  template: `
    <span class="rating" [class.editable]="editable()">
      @for (i of estrellas; track i) {
        <span
          class="star"
          [class.full]="i <= valorRedondeado()"
          [attr.role]="editable() ? 'button' : null"
          (click)="seleccionar(i)"
          >★</span
        >
      }
      @if (mostrarValor()) {
        <span class="valor">{{ value() > 0 ? (value() | number: '1.1-1') : '—' }}</span>
      }
    </span>
  `,
  styles: [
    `
      .rating {
        display: inline-flex;
        align-items: center;
        gap: 1px;
        white-space: nowrap;
      }
      .star {
        color: #d0d3d9;
        font-size: 16px;
        line-height: 1;
      }
      .star.full {
        color: #f5a623;
      }
      .editable .star {
        cursor: pointer;
        font-size: 22px;
      }
      .editable .star:hover {
        transform: scale(1.1);
      }
      .valor {
        margin-left: 6px;
        font-size: 12px;
        color: #6b7280;
      }
    `,
  ],
})
export class RatingStars {
  readonly value = input(0);
  readonly editable = input(false);
  readonly mostrarValor = input(true);
  readonly valueChange = output<number>();

  protected readonly estrellas = [1, 2, 3, 4, 5];
  protected readonly valorRedondeado = computed(() => Math.round(this.value()));

  protected seleccionar(n: number): void {
    if (this.editable()) {
      this.valueChange.emit(n);
    }
  }
}
