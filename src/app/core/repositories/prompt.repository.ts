import { Injectable, inject, signal } from '@angular/core';
import { STORAGE_ADAPTER } from '../storage/storage.adapter';
import { Prompt } from '../models/prompt.model';

/**
 * Única fuente de verdad de los prompts. Mantiene el estado en un signal y lo
 * persiste en el almacenamiento tras cada cambio. No conoce DevExtreme ni la UI.
 */
@Injectable({ providedIn: 'root' })
export class PromptRepository {
  private readonly adapter = inject(STORAGE_ADAPTER);
  private readonly KEY = 'prompthub.prompts.v1';

  private readonly _prompts = signal<Prompt[]>(this.adapter.get<Prompt[]>(this.KEY) ?? []);
  /** Lista reactiva de prompts (solo lectura para los consumidores). */
  readonly prompts = this._prompts.asReadonly();

  getAll(): Prompt[] {
    return this._prompts();
  }

  getById(id: string): Prompt | undefined {
    return this._prompts().find((p) => p.id === id);
  }

  add(prompt: Prompt): void {
    this._prompts.update((list) => [prompt, ...list]);
    this.persist();
  }

  update(prompt: Prompt): void {
    this._prompts.update((list) => list.map((p) => (p.id === prompt.id ? prompt : p)));
    this.persist();
  }

  remove(id: string): void {
    this._prompts.update((list) => list.filter((p) => p.id !== id));
    this.persist();
  }

  replaceAll(prompts: Prompt[]): void {
    this._prompts.set(prompts);
    this.persist();
  }

  private persist(): void {
    this.adapter.set(this.KEY, this._prompts());
  }
}
