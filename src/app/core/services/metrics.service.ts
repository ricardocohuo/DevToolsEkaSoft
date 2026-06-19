import { Injectable, computed, inject } from '@angular/core';
import { PromptRepository } from '../repositories/prompt.repository';
import { CATEGORIA_LABEL, EstadoPrompt, Prompt, tasaExito } from '../models/prompt.model';

export interface ConteoItem {
  categoria: string;
  cantidad: number;
}
export interface AutorItem {
  autor: string;
  cantidad: number;
  reutilizaciones: number;
}
export interface TopItem {
  titulo: string;
  vecesUtilizado: number;
}
export interface SeriePunto {
  etiqueta: string;
  valor: number;
  orden: number;
}
export interface EventoAuditoria {
  promptId: string;
  prompt: string;
  modulo: string;
  tipo: string;
  detalle: string;
  autor: string;
  fecha: string;
  estado: EstadoPrompt;
  tokens: number;
  interacciones: number;
  tasaExito: number;
}
export type Periodo = 'dia' | 'semana' | 'mes';

/**
 * Agregaciones para el dashboard de Auditoría. Todo son `computed` memoizados
 * sobre el signal del repositorio: se recalculan solo cuando cambian los prompts.
 */
@Injectable({ providedIn: 'root' })
export class MetricsService {
  private readonly repo = inject(PromptRepository);
  private readonly prompts = this.repo.prompts;

  readonly totalPrompts = computed(() => this.prompts().length);

  readonly totalValidados = computed(
    () => this.prompts().filter((p) => p.estado === 'Validado').length,
  );

  readonly porcentajeValidados = computed(() => {
    const total = this.prompts().length;
    return total === 0 ? 0 : Math.round((this.totalValidados() / total) * 100);
  });

  readonly totalReutilizaciones = computed(() =>
    this.prompts().reduce((sum, p) => sum + p.comunidad.vecesUtilizado, 0),
  );

  /** Tokens ahorrados ≈ cada reutilización (más allá de la 1ª) evita reconstruir el prompt. */
  readonly tokensAhorrados = computed(() =>
    this.prompts().reduce(
      (sum, p) => sum + Math.max(p.comunidad.vecesUtilizado - 1, 0) * (p.evaluacion.tokensEstimados || 0),
      0,
    ),
  );

  /** Interacciones evitadas ≈ idas y vueltas que cada reutilización ahorra. */
  readonly interaccionesEvitadas = computed(() =>
    this.prompts().reduce(
      (sum, p) => sum + Math.max(p.comunidad.vecesUtilizado - 1, 0) * (p.evaluacion.interacciones || 0),
      0,
    ),
  );

  readonly calidadPromedio = computed(() => {
    const list = this.prompts();
    if (list.length === 0) {
      return 0;
    }
    return Math.round((list.reduce((sum, p) => sum + p.evaluacion.calidadSolucion, 0) / list.length) * 10) / 10;
  });

  readonly porCategoria = computed<ConteoItem[]>(() => {
    const list = this.prompts();
    return [
      { categoria: CATEGORIA_LABEL.NuevaFuncionalidad, cantidad: list.filter((p) => p.categoria === 'NuevaFuncionalidad').length },
      { categoria: CATEGORIA_LABEL.Correccion, cantidad: list.filter((p) => p.categoria === 'Correccion').length },
    ];
  });

  readonly porSubcategoria = computed<ConteoItem[]>(() => this.agrupar((p) => p.subcategoria));

  readonly porEstado = computed<ConteoItem[]>(() => this.agrupar((p) => p.estado));

  readonly topReutilizados = computed<TopItem[]>(() =>
    [...this.prompts()]
      .sort((a, b) => b.comunidad.vecesUtilizado - a.comunidad.vecesUtilizado)
      .slice(0, 10)
      .map((p) => ({ titulo: p.titulo, vecesUtilizado: p.comunidad.vecesUtilizado })),
  );

  readonly actividadPorAutor = computed<AutorItem[]>(() => {
    const map = new Map<string, AutorItem>();
    for (const p of this.prompts()) {
      const item = map.get(p.autor) ?? { autor: p.autor, cantidad: 0, reutilizaciones: 0 };
      item.cantidad += 1;
      item.reutilizaciones += p.comunidad.vecesUtilizado;
      map.set(p.autor, item);
    }
    return [...map.values()].sort((a, b) => b.cantidad - a.cantidad);
  });

  readonly tasaExitoPromedio = computed(() => {
    const list = this.prompts();
    if (list.length === 0) {
      return 0;
    }
    return Math.round((list.reduce((sum, p) => sum + tasaExito(p.evaluacion), 0) / list.length) * 10) / 10;
  });

  /** Módulos distintos cubiertos por la biblioteca. */
  readonly modulosCubiertos = computed(() => new Set(this.prompts().map((p) => p.modulo)).size);

  /** Prompts de mayor tasa de éxito (para el panel "Alto Rendimiento"). */
  readonly altoRendimiento = computed<Prompt[]>(() =>
    [...this.prompts()]
      .filter((p) => p.estado !== 'Obsoleto')
      .sort((a, b) => tasaExito(b.evaluacion) - tasaExito(a.evaluacion))
      .slice(0, 5),
  );

  /** Eventos de auditoría (cada versión): la traza de cómo se construyen/mejoran los prompts. */
  readonly eventosAuditoria = computed<EventoAuditoria[]>(() => {
    const eventos: EventoAuditoria[] = [];
    for (const p of this.prompts()) {
      for (const v of p.versiones) {
        eventos.push({
          promptId: p.id,
          prompt: p.titulo,
          modulo: p.modulo,
          tipo: v.numero === 1 ? 'Creación' : `Versión v${v.numero}`,
          detalle: v.notaCambio,
          autor: v.autor,
          fecha: v.fecha,
          estado: p.estado,
          tokens: v.evaluacion.tokensEstimados,
          interacciones: v.evaluacion.interacciones,
          tasaExito: tasaExito(v.evaluacion),
        });
      }
    }
    return eventos.sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  });

  private readonly MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  /** Serie temporal de actividad (versiones creadas) agrupada por periodo. */
  calcularSerie(periodo: Periodo): SeriePunto[] {
    const fechas = this.prompts().flatMap((p) => p.versiones.map((v) => v.fecha));
    const mapa = new Map<string, SeriePunto>();
    for (const iso of fechas) {
      const d = new Date(iso);
      let clave: string;
      let etiqueta: string;
      let orden: number;
      if (periodo === 'mes') {
        clave = `${d.getFullYear()}-${d.getMonth()}`;
        etiqueta = `${this.MESES[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
        orden = d.getFullYear() * 12 + d.getMonth();
      } else if (periodo === 'semana') {
        const semana = this.semanaDelAnio(d);
        clave = `${d.getFullYear()}-w${semana}`;
        etiqueta = `Sem ${semana}`;
        orden = d.getFullYear() * 53 + semana;
      } else {
        clave = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        etiqueta = `${d.getDate()} ${this.MESES[d.getMonth()]}`;
        orden = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
      }
      const item = mapa.get(clave) ?? { etiqueta, valor: 0, orden };
      item.valor += 1;
      mapa.set(clave, item);
    }
    return [...mapa.values()].sort((a, b) => a.orden - b.orden);
  }

  private semanaDelAnio(d: Date): number {
    const inicio = new Date(d.getFullYear(), 0, 1);
    const dias = Math.floor((d.getTime() - inicio.getTime()) / 86400000);
    return Math.ceil((dias + inicio.getDay() + 1) / 7);
  }

  private agrupar(keyFn: (p: Prompt) => string): ConteoItem[] {
    const map = new Map<string, number>();
    for (const p of this.prompts()) {
      const key = keyFn(p);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()].map(([categoria, cantidad]) => ({ categoria, cantidad }));
  }
}
