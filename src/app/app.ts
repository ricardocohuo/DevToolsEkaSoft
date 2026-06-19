import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DxButtonModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import notify from 'devextreme/ui/notify';

import { ProfileService } from './core/services/profile.service';
import { UiStateService } from './core/services/ui-state.service';
import { ImportExportService } from './core/services/import-export.service';
import { SeedService } from './core/services/seed.service';
import { PERFILES, PROFILE_STRATEGIES, Perfil } from './core/models/perfil.model';

/** Shell de la aplicación: navegación lateral + barra superior estilo enterprise. */
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    DxButtonModule,
    DxSelectBoxModule,
    DxTextBoxModule,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);
  protected readonly profile = inject(ProfileService);
  protected readonly ui = inject(UiStateService);
  private readonly importExport = inject(ImportExportService);
  private readonly seed = inject(SeedService);

  protected readonly sidebarAbierto = signal(true);
  protected readonly permisos = this.profile.permisos;
  protected readonly perfiles = PERFILES.map((p) => ({
    value: p,
    label: PROFILE_STRATEGIES[p].label,
  }));

  /** Iniciales para el avatar del bloque de perfil. */
  protected readonly iniciales = computed(() =>
    this.profile
      .strategy()
      .label.split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase(),
  );

  protected toggleSidebar(): void {
    this.sidebarAbierto.update((v) => !v);
  }

  protected irAInicio(): void {
    this.router.navigateByUrl(this.profile.strategy().homeRoute);
  }

  protected cambiarPerfil(perfil: Perfil): void {
    this.profile.setPerfil(perfil);
    this.router.navigateByUrl(PROFILE_STRATEGIES[perfil].homeRoute);
  }

  protected onBusqueda(valor: string | null): void {
    this.ui.setBusqueda(valor ?? '');
  }

  protected nuevoPrompt(): void {
    this.router.navigate(['/prompt/nuevo']);
  }

  protected exportar(): void {
    this.importExport.exportar();
    notify('Biblioteca exportada como JSON', 'success', 2200);
  }

  protected async importarArchivo(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    try {
      const res = await this.importExport.importar(file);
      notify(
        `Importación lista: ${res.agregados} nuevos, ${res.actualizados} actualizados`,
        'success',
        3200,
      );
    } catch {
      notify('No se pudo leer el archivo JSON', 'error', 3200);
    }
    input.value = '';
  }

  protected reiniciarDatos(): void {
    this.seed.reiniciar();
    notify('Datos de ejemplo restablecidos', 'success', 2200);
  }

  protected proximamente(que: string): void {
    notify(`${que}: disponible en la versión con backend`, 'info', 2400);
  }
}
