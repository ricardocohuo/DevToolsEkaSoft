import { Injectable } from '@angular/core';
import { StorageAdapter } from './storage.adapter';

/** Implementación de StorageAdapter sobre window.localStorage, tolerante a fallos. */
@Injectable({ providedIn: 'root' })
export class LocalStorageAdapter implements StorageAdapter {
  private get store(): Storage | null {
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch {
      return null;
    }
  }

  get<T>(key: string): T | null {
    const raw = this.store?.getItem(key);
    if (raw == null) {
      return null;
    }
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    try {
      this.store?.setItem(key, JSON.stringify(value));
    } catch {
      /* Cuota excedida o almacenamiento no disponible: se ignora silenciosamente. */
    }
  }

  remove(key: string): void {
    this.store?.removeItem(key);
  }

  has(key: string): boolean {
    return this.store?.getItem(key) != null;
  }
}
