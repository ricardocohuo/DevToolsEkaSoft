import { Injectable } from '@angular/core';

/** Copia texto al portapapeles con respaldo para navegadores sin Clipboard API. */
@Injectable({ providedIn: 'root' })
export class ClipboardService {
  async copiar(texto: string): Promise<boolean> {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
    } catch {
      /* Se intenta el respaldo de abajo. */
    }
    try {
      const area = document.createElement('textarea');
      area.value = texto;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }
}
