import { Injectable, signal } from '@angular/core';

/** Estado de UI compartido entre el shell y las features (p. ej. búsqueda global). */
@Injectable({ providedIn: 'root' })
export class UiStateService {
  readonly busqueda = signal('');

  setBusqueda(valor: string): void {
    this.busqueda.set(valor);
  }
}
