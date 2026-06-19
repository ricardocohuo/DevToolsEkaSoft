import { Injectable, computed, inject, signal } from '@angular/core';
import { STORAGE_ADAPTER } from '../storage/storage.adapter';
import { Perfil, PROFILE_STRATEGIES } from '../models/perfil.model';

/** Perfil activo + su estrategia (rutas, permisos, filtros). Persistido en storage. */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly adapter = inject(STORAGE_ADAPTER);
  private readonly KEY = 'prompthub.perfil';

  readonly perfil = signal<Perfil>(this.adapter.get<Perfil>(this.KEY) ?? 'Desarrollador');
  readonly strategy = computed(() => PROFILE_STRATEGIES[this.perfil()]);
  readonly permisos = computed(() => this.strategy().permisos);

  setPerfil(perfil: Perfil): void {
    this.perfil.set(perfil);
    this.adapter.set(this.KEY, perfil);
  }
}
