import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { DatePipe, DecimalPipe } from '@angular/common';
import {
  DxButtonModule,
  DxPopupModule,
  DxTemplateModule,
  DxTextAreaModule,
  DxTextBoxModule,
} from 'devextreme-angular';
import notify from 'devextreme/ui/notify';

import { PromptService } from '../../core/services/prompt.service';
import { ProfileService } from '../../core/services/profile.service';
import { ClipboardService } from '../../core/services/clipboard.service';
import { CATEGORIA_LABEL, EstadoPrompt, Prompt } from '../../core/models/prompt.model';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';
import { RatingStars } from '../../shared/rating-stars/rating-stars';

/** Detalle de un prompt: texto, métricas, comunidad, versiones y plantilla con variables. */
@Component({
  selector: 'app-prompt-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DxButtonModule,
    DxPopupModule,
    DxTemplateModule,
    DxTextAreaModule,
    DxTextBoxModule,
    DatePipe,
    DecimalPipe,
    EstadoBadge,
    RatingStars,
  ],
  templateUrl: './prompt-detail.html',
  styleUrl: './prompt-detail.scss',
})
export class PromptDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly promptService = inject(PromptService);
  private readonly profile = inject(ProfileService);
  private readonly clipboard = inject(ClipboardService);

  protected readonly CATEGORIA_LABEL = CATEGORIA_LABEL;
  protected readonly permisos = this.profile.permisos;

  private readonly idParam = toSignal(this.route.paramMap.pipe(map((p) => p.get('id') ?? '')), {
    initialValue: '',
  });
  protected readonly prompt = computed(() =>
    this.promptService.prompts().find((p) => p.id === this.idParam()),
  );

  // Plantilla con variables
  protected readonly popupVisible = signal(false);
  protected readonly valores = signal<Record<string, string>>({});
  protected readonly valoresKeys = computed(() => Object.keys(this.valores()));
  protected readonly previewTexto = computed(() => {
    const p = this.prompt();
    return p ? this.sustituir(p.promptText, this.valores()) : '';
  });

  // Calificación de usuario
  protected readonly nuevaEstrellas = signal(0);
  protected readonly nuevoComentario = signal('');

  protected volver(): void {
    this.router.navigate(['/catalogo']);
  }

  protected editar(p: Prompt): void {
    this.router.navigate(['/prompt', p.id, 'editar']);
  }

  protected async copiar(texto: string, id: string): Promise<void> {
    const ok = await this.clipboard.copiar(texto);
    if (ok) {
      this.promptService.registrarUso(id);
      notify('Copiado al portapapeles · uso registrado', 'success', 1800);
    } else {
      notify('No se pudo copiar', 'error', 1800);
    }
  }

  protected abrirPlantilla(): void {
    const p = this.prompt();
    if (!p) {
      return;
    }
    const init: Record<string, string> = {};
    for (const v of p.variables) {
      init[v] = '';
    }
    this.valores.set(init);
    this.popupVisible.set(true);
  }

  protected setValor(clave: string, valor: unknown): void {
    this.valores.update((m) => ({ ...m, [clave]: (valor as string) ?? '' }));
  }

  protected async generarYCopiar(): Promise<void> {
    const p = this.prompt();
    if (!p) {
      return;
    }
    await this.copiar(this.previewTexto(), p.id);
    this.popupVisible.set(false);
  }

  protected calificar(): void {
    const p = this.prompt();
    if (!p) {
      return;
    }
    if (this.nuevaEstrellas() < 1) {
      notify('Selecciona al menos una estrella', 'warning', 1800);
      return;
    }
    this.promptService.calificar(p.id, {
      perfil: this.profile.perfil(),
      autor: this.profile.strategy().label,
      estrellas: this.nuevaEstrellas(),
      comentario: this.nuevoComentario(),
    });
    this.nuevaEstrellas.set(0);
    this.nuevoComentario.set('');
    notify('¡Gracias por tu calificación!', 'success', 1800);
  }

  protected cambiarEstado(p: Prompt, estado: EstadoPrompt): void {
    this.promptService.cambiarEstado(p.id, estado);
    notify(`Estado actualizado a "${estado}"`, 'success', 1800);
  }

  private sustituir(texto: string, valores: Record<string, string>): string {
    let out = texto;
    for (const clave of Object.keys(valores)) {
      const val = valores[clave];
      if (!val) {
        continue;
      }
      const escapada = clave.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out.replace(new RegExp(`\\{\\{\\s*${escapada}\\s*\\}\\}`, 'g'), val);
    }
    return out;
  }
}
