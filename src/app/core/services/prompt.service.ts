import { Injectable, inject } from '@angular/core';
import { PromptRepository } from '../repositories/prompt.repository';
import {
  Categoria,
  EstadoPrompt,
  Evaluacion,
  Prompt,
  Subcategoria,
  Voto,
  detectarVariables,
} from '../models/prompt.model';

/** Datos que aporta el formulario para crear o actualizar un prompt. */
export interface PromptInput {
  titulo: string;
  objetivo: string;
  modulo: string;
  categoria: Categoria;
  subcategoria: Subcategoria;
  tags: string[];
  promptText: string;
  estado: EstadoPrompt;
  autor: string;
  evaluacion: Evaluacion;
}

/** Casos de uso sobre prompts: alta, edición con versionado, calificación, uso y estado. */
@Injectable({ providedIn: 'root' })
export class PromptService {
  private readonly repo = inject(PromptRepository);
  readonly prompts = this.repo.prompts;

  getById(id: string): Prompt | undefined {
    return this.repo.getById(id);
  }

  crear(input: PromptInput): Prompt {
    const now = new Date().toISOString();
    const evaluacion: Evaluacion = { ...input.evaluacion };
    const prompt: Prompt = {
      id: crypto.randomUUID(),
      titulo: input.titulo,
      objetivo: input.objetivo,
      modulo: input.modulo,
      categoria: input.categoria,
      subcategoria: input.subcategoria,
      tags: input.tags ?? [],
      promptText: input.promptText,
      variables: detectarVariables(input.promptText),
      estado: input.estado,
      autor: input.autor,
      createdAt: now,
      updatedAt: now,
      evaluacion,
      comunidad: { vecesUtilizado: 0, calificacionPromedio: 0, votos: [] },
      versiones: [
        {
          numero: 1,
          promptText: input.promptText,
          notaCambio: 'Versión inicial',
          evaluacion,
          autor: input.autor,
          fecha: now,
        },
      ],
    };
    this.repo.add(prompt);
    return prompt;
  }

  /** Actualiza un prompt. Si el texto cambió, registra una nueva versión (auditoría). */
  actualizar(id: string, input: PromptInput, notaCambio: string): Prompt | undefined {
    const actual = this.repo.getById(id);
    if (!actual) {
      return undefined;
    }
    const now = new Date().toISOString();
    const versiones = [...actual.versiones];
    if (actual.promptText !== input.promptText) {
      versiones.push({
        numero: versiones.length + 1,
        promptText: input.promptText,
        notaCambio: notaCambio || 'Refinamiento del prompt',
        evaluacion: { ...input.evaluacion },
        autor: input.autor,
        fecha: now,
      });
    }
    const actualizado: Prompt = {
      ...actual,
      titulo: input.titulo,
      objetivo: input.objetivo,
      modulo: input.modulo,
      categoria: input.categoria,
      subcategoria: input.subcategoria,
      tags: input.tags ?? [],
      promptText: input.promptText,
      variables: detectarVariables(input.promptText),
      estado: input.estado,
      autor: input.autor,
      evaluacion: { ...input.evaluacion },
      updatedAt: now,
      versiones,
    };
    this.repo.update(actualizado);
    return actualizado;
  }

  /** Agrega una calificación de usuario y recalcula el promedio. */
  calificar(id: string, voto: Omit<Voto, 'fecha'>): void {
    const actual = this.repo.getById(id);
    if (!actual) {
      return;
    }
    const votos = [...actual.comunidad.votos, { ...voto, fecha: new Date().toISOString() }];
    const promedio = votos.reduce((sum, v) => sum + v.estrellas, 0) / votos.length;
    this.repo.update({
      ...actual,
      comunidad: { ...actual.comunidad, votos, calificacionPromedio: Math.round(promedio * 10) / 10 },
    });
  }

  /** Incrementa el contador de reutilización (al copiar / usar plantilla). */
  registrarUso(id: string): void {
    const actual = this.repo.getById(id);
    if (!actual) {
      return;
    }
    this.repo.update({
      ...actual,
      comunidad: { ...actual.comunidad, vecesUtilizado: actual.comunidad.vecesUtilizado + 1 },
    });
  }

  cambiarEstado(id: string, estado: EstadoPrompt): void {
    const actual = this.repo.getById(id);
    if (!actual) {
      return;
    }
    this.repo.update({ ...actual, estado, updatedAt: new Date().toISOString() });
  }

  eliminar(id: string): void {
    this.repo.remove(id);
  }
}
