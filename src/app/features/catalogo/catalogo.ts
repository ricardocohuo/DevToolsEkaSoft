import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { DxButtonModule, DxDataGridModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import notify from 'devextreme/ui/notify';

import { PromptService } from '../../core/services/prompt.service';
import { ProfileService } from '../../core/services/profile.service';
import { UiStateService } from '../../core/services/ui-state.service';
import { ClipboardService } from '../../core/services/clipboard.service';
import {
  CATEGORIAS,
  CATEGORIA_LABEL,
  Categoria,
  ESTADOS,
  Prompt,
  SUBCATEGORIAS,
  TODAS_SUBCATEGORIAS,
  complejidadDe,
  effDelta,
  tasaExito,
  tiempoRelativo,
} from '../../core/models/prompt.model';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';
import { RatingStars } from '../../shared/rating-stars/rating-stars';

type TipoFiltro = 'Todas' | Categoria;

/** Biblioteca de Prompts: filtros + vista de tarjetas (con métricas) o vista de lista (DataGrid). */
@Component({
  selector: 'app-catalogo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DxButtonModule,
    DxDataGridModule,
    DxSelectBoxModule,
    DxTemplateModule,
    DecimalPipe,
    EstadoBadge,
    RatingStars,
  ],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.scss',
})
export class Catalogo {
  private readonly router = inject(Router);
  private readonly promptService = inject(PromptService);
  private readonly profile = inject(ProfileService);
  private readonly clipboard = inject(ClipboardService);
  protected readonly ui = inject(UiStateService);

  protected readonly CATEGORIA_LABEL = CATEGORIA_LABEL;
  protected readonly categorias = CATEGORIAS;
  protected readonly tasaExito = tasaExito;
  protected readonly effDelta = effDelta;
  protected readonly complejidadDe = complejidadDe;
  protected readonly tiempoRelativo = tiempoRelativo;
  protected readonly permisos = this.profile.permisos;

  protected readonly vista = signal<'tarjetas' | 'lista'>('tarjetas');
  protected readonly tipo = signal<TipoFiltro>('Todas');
  protected readonly subcategoria = signal<string>('Todas');
  protected readonly estado = signal<string>('Todos');
  protected readonly modulo = signal<string>('Todos');
  protected readonly pagina = signal(1);
  private readonly pageSize = 6;

  /** Prompts visibles para el perfil activo (Strategy). */
  protected readonly base = computed(() =>
    this.promptService.prompts().filter(this.profile.strategy().filtrar),
  );

  protected readonly subcategoriaItems = computed(() => {
    const t = this.tipo();
    return ['Todas', ...(t === 'Todas' ? TODAS_SUBCATEGORIAS : SUBCATEGORIAS[t])];
  });
  protected readonly estadoItems = ['Todos', ...ESTADOS];
  protected readonly moduloItems = computed(() => [
    'Todos',
    ...[...new Set(this.base().map((p) => p.modulo))].sort(),
  ]);

  protected readonly filtrados = computed(() => {
    const t = this.tipo();
    const s = this.subcategoria();
    const e = this.estado();
    const m = this.modulo();
    const q = this.ui.busqueda().trim().toLowerCase();
    return this.base().filter((p) => {
      if (t !== 'Todas' && p.categoria !== t) return false;
      if (s !== 'Todas' && p.subcategoria !== s) return false;
      if (e !== 'Todos' && p.estado !== e) return false;
      if (m !== 'Todos' && p.modulo !== m) return false;
      if (
        q &&
        ![p.titulo, p.objetivo, p.modulo, p.autor, p.subcategoria, ...p.tags]
          .join(' ')
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  });

  protected readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.filtrados().length / this.pageSize)),
  );
  protected readonly paginaActual = computed(() => Math.min(this.pagina(), this.totalPaginas()));
  protected readonly paginas = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, i) => i + 1),
  );
  protected readonly paginados = computed(() => {
    const inicio = (this.paginaActual() - 1) * this.pageSize;
    return this.filtrados().slice(inicio, inicio + this.pageSize);
  });
  protected readonly rangoDesde = computed(() =>
    this.filtrados().length === 0 ? 0 : (this.paginaActual() - 1) * this.pageSize + 1,
  );
  protected readonly rangoHasta = computed(() =>
    Math.min(this.paginaActual() * this.pageSize, this.filtrados().length),
  );

  // Estadísticas de la biblioteca
  protected readonly promedioTokens = computed(() => {
    const list = this.base();
    return list.length
      ? Math.round(list.reduce((s, p) => s + p.evaluacion.tokensEstimados, 0) / list.length)
      : 0;
  });
  protected readonly validadosPct = computed(() => {
    const list = this.base();
    return list.length
      ? Math.round((list.filter((p) => p.estado === 'Validado').length / list.length) * 100)
      : 0;
  });
  protected readonly ultimaActualizacion = computed(() => {
    const list = this.base();
    if (!list.length) return '—';
    const max = list.reduce((a, p) => (p.updatedAt > a ? p.updatedAt : a), list[0].updatedAt);
    return tiempoRelativo(max);
  });

  protected setTipo(t: TipoFiltro): void {
    this.tipo.set(t);
    this.subcategoria.set('Todas');
    this.pagina.set(1);
  }
  protected onSub(v: unknown): void {
    this.subcategoria.set((v as string) ?? 'Todas');
    this.pagina.set(1);
  }
  protected onEstado(v: unknown): void {
    this.estado.set((v as string) ?? 'Todos');
    this.pagina.set(1);
  }
  protected onModulo(v: unknown): void {
    this.modulo.set((v as string) ?? 'Todos');
    this.pagina.set(1);
  }
  protected reiniciarFiltros(): void {
    this.tipo.set('Todas');
    this.subcategoria.set('Todas');
    this.estado.set('Todos');
    this.modulo.set('Todos');
    this.ui.setBusqueda('');
    this.pagina.set(1);
  }
  protected setVista(v: 'tarjetas' | 'lista'): void {
    this.vista.set(v);
  }
  protected irPagina(n: number): void {
    if (n >= 1 && n <= this.totalPaginas()) {
      this.pagina.set(n);
    }
  }
  protected preview(t: string): string {
    const s = t.replace(/\s+/g, ' ').trim();
    return s.length > 95 ? s.slice(0, 95) + '…' : s;
  }

  protected nuevo(): void {
    this.router.navigate(['/prompt/nuevo']);
  }
  protected ver(p: Prompt): void {
    this.router.navigate(['/prompt', p.id]);
  }
  protected editar(p: Prompt): void {
    this.router.navigate(['/prompt', p.id, 'editar']);
  }
  protected irA(r: string): void {
    this.router.navigateByUrl(r);
  }
  protected async copiar(p: Prompt): Promise<void> {
    const ok = await this.clipboard.copiar(p.promptText);
    if (ok) {
      this.promptService.registrarUso(p.id);
      notify('Prompt copiado · uso registrado', 'success', 1800);
    } else {
      notify('No se pudo copiar el prompt', 'error', 1800);
    }
  }

  protected numVersiones = (row: Prompt): number => row.versiones.length;

  protected onOptionChanged(e: { fullName?: string; value?: unknown }): void {
    if (e.fullName === 'searchPanel.text') {
      this.ui.setBusqueda((e.value as string) ?? '');
    }
  }
}
