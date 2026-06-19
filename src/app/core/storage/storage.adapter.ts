import { InjectionToken } from '@angular/core';

/**
 * Abstracción de almacenamiento. El resto de la app depende de esta interfaz,
 * no de localStorage. Para conectar un backend real basta proveer otra
 * implementación (p. ej. HttpStorageAdapter) sin tocar repositorio ni UI.
 */
export interface StorageAdapter {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
  has(key: string): boolean;
}

export const STORAGE_ADAPTER = new InjectionToken<StorageAdapter>('STORAGE_ADAPTER');
