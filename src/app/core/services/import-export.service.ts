import { Injectable, inject } from '@angular/core';
import { PromptRepository } from '../repositories/prompt.repository';
import { Prompt } from '../models/prompt.model';

export interface ImportResult {
  agregados: number;
  actualizados: number;
  total: number;
}

/** Exporta/importa la biblioteca como JSON para compartir y respaldar sin backend. */
@Injectable({ providedIn: 'root' })
export class ImportExportService {
  private readonly repo = inject(PromptRepository);

  exportar(): void {
    const payload = { version: 1, exportado: new Date().toISOString(), prompts: this.repo.getAll() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ekasoft-ai-context-hub-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /** Importa un JSON y hace merge por id (agrega nuevos, reemplaza existentes). */
  async importar(file: File): Promise<ImportResult> {
    const parsed = JSON.parse(await file.text()) as { prompts?: Prompt[] } | Prompt[];
    const incoming = Array.isArray(parsed) ? parsed : parsed.prompts ?? [];
    const porId = new Map(this.repo.getAll().map((p) => [p.id, p]));
    let agregados = 0;
    let actualizados = 0;
    for (const p of incoming) {
      if (!p || !p.id) {
        continue;
      }
      if (porId.has(p.id)) {
        actualizados++;
      } else {
        agregados++;
      }
      porId.set(p.id, p);
    }
    this.repo.replaceAll([...porId.values()]);
    return { agregados, actualizados, total: incoming.length };
  }
}
