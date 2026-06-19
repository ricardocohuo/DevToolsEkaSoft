import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  DxButtonModule,
  DxNumberBoxModule,
  DxSelectBoxModule,
  DxTagBoxModule,
  DxTextAreaModule,
  DxTextBoxModule,
  DxValidatorModule,
} from 'devextreme-angular';
import notify from 'devextreme/ui/notify';

import { PromptInput, PromptService } from '../../core/services/prompt.service';
import { ProfileService } from '../../core/services/profile.service';
import {
  CATEGORIAS,
  Categoria,
  ESTADOS,
  EstadoPrompt,
  Prompt,
  SUBCATEGORIAS,
  Subcategoria,
  detectarVariables,
} from '../../core/models/prompt.model';
import { RatingStars } from '../../shared/rating-stars/rating-stars';

interface FormModel {
  titulo: string;
  objetivo: string;
  modulo: string;
  categoria: Categoria;
  subcategoria: Subcategoria;
  tags: string[];
  promptText: string;
  estado: EstadoPrompt;
  autor: string;
  calidadSolucion: number;
  eficienciaTokens: number;
  comprension: number;
  interacciones: number;
  tokensEstimados: number;
  notaCambio: string;
}

/** Alta y edición de prompts. Al editar y cambiar el texto se crea una nueva versión. */
@Component({
  selector: 'app-prompt-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DxButtonModule,
    DxNumberBoxModule,
    DxSelectBoxModule,
    DxTagBoxModule,
    DxTextAreaModule,
    DxTextBoxModule,
    DxValidatorModule,
    RatingStars,
  ],
  templateUrl: './prompt-editor.html',
  styleUrl: './prompt-editor.scss',
})
export class PromptEditor {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly promptService = inject(PromptService);
  private readonly profile = inject(ProfileService);

  protected readonly categorias = CATEGORIAS;
  protected readonly estados = ESTADOS;
  protected readonly permisos = this.profile.permisos;

  private readonly id = this.route.snapshot.paramMap.get('id');
  private readonly existente: Prompt | undefined = this.id
    ? this.promptService.getById(this.id)
    : undefined;
  protected readonly isEdit = !!this.existente;

  protected readonly form = signal<FormModel>(
    this.existente ? this.desdePrompt(this.existente) : this.vacio(),
  );

  protected readonly subcategorias = computed<Subcategoria[]>(
    () => SUBCATEGORIAS[this.form().categoria],
  );
  protected readonly variablesDetectadas = computed(() => detectarVariables(this.form().promptText));
  protected readonly tagsSugeridos = computed(() => {
    const set = new Set<string>();
    for (const p of this.promptService.prompts()) {
      for (const t of p.tags) {
        set.add(t);
      }
    }
    return [...set].sort();
  });

  protected patch(key: keyof FormModel, value: unknown): void {
    this.form.update((f) => ({ ...f, [key]: value }) as FormModel);
  }

  protected setCategoria(value: unknown): void {
    const categoria = value as Categoria;
    this.form.update((f) => ({ ...f, categoria, subcategoria: SUBCATEGORIAS[categoria][0] }));
  }

  protected guardar(): void {
    const f = this.form();
    const errores: string[] = [];
    if (!f.titulo.trim()) errores.push('título');
    if (!f.objetivo.trim()) errores.push('objetivo');
    if (!f.modulo.trim()) errores.push('módulo');
    if (!f.autor.trim()) errores.push('autor');
    if (f.promptText.trim().length < 10) errores.push('texto del prompt (mín. 10 caracteres)');
    if (errores.length) {
      notify(`Completa los campos: ${errores.join(', ')}`, 'warning', 3200);
      return;
    }

    const estado: EstadoPrompt = this.permisos().validar
      ? f.estado
      : (this.existente?.estado ?? 'Borrador');

    const input: PromptInput = {
      titulo: f.titulo.trim(),
      objetivo: f.objetivo.trim(),
      modulo: f.modulo.trim(),
      categoria: f.categoria,
      subcategoria: f.subcategoria,
      tags: f.tags ?? [],
      promptText: f.promptText,
      estado,
      autor: f.autor.trim(),
      evaluacion: {
        calidadSolucion: f.calidadSolucion,
        eficienciaTokens: f.eficienciaTokens,
        comprension: f.comprension,
        tokensEstimados: f.tokensEstimados,
        interacciones: f.interacciones,
      },
    };

    if (this.existente) {
      const actualizado = this.promptService.actualizar(this.existente.id, input, f.notaCambio);
      notify('Prompt actualizado', 'success', 1800);
      this.router.navigate(['/prompt', actualizado?.id ?? this.existente.id]);
    } else {
      const creado = this.promptService.crear(input);
      notify('Prompt creado', 'success', 1800);
      this.router.navigate(['/prompt', creado.id]);
    }
  }

  protected cancelar(): void {
    if (this.existente) {
      this.router.navigate(['/prompt', this.existente.id]);
    } else {
      this.router.navigate(['/catalogo']);
    }
  }

  private vacio(): FormModel {
    return {
      titulo: '',
      objetivo: '',
      modulo: '',
      categoria: 'NuevaFuncionalidad',
      subcategoria: SUBCATEGORIAS.NuevaFuncionalidad[0],
      tags: [],
      promptText: '',
      estado: 'Borrador',
      autor: this.profile.strategy().label,
      calidadSolucion: 4,
      eficienciaTokens: 4,
      comprension: 4,
      interacciones: 1,
      tokensEstimados: 1000,
      notaCambio: '',
    };
  }

  private desdePrompt(p: Prompt): FormModel {
    return {
      titulo: p.titulo,
      objetivo: p.objetivo,
      modulo: p.modulo,
      categoria: p.categoria,
      subcategoria: p.subcategoria,
      tags: [...p.tags],
      promptText: p.promptText,
      estado: p.estado,
      autor: p.autor,
      calidadSolucion: p.evaluacion.calidadSolucion,
      eficienciaTokens: p.evaluacion.eficienciaTokens,
      comprension: p.evaluacion.comprension,
      interacciones: p.evaluacion.interacciones,
      tokensEstimados: p.evaluacion.tokensEstimados,
      notaCambio: '',
    };
  }
}
