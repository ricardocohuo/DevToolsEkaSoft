/**
 * Modelo de dominio de Ekasoft AI Context Hub.
 * Un Prompt es una entrada del catálogo: el texto del prompt, su clasificación,
 * la evaluación frente a Claude Code, las señales de la comunidad y su historial
 * de versiones (la traza de auditoría de cómo se fue refinando).
 */

export type Categoria = 'NuevaFuncionalidad' | 'Correccion';

export type Subcategoria =
  | 'Integración de biblioteca'
  | 'Nuevo submódulo'
  | 'Nuevo proceso'
  | 'Error de integración'
  | 'Bug general'
  | 'Refactor/optimización';

export type EstadoPrompt = 'Borrador' | 'Validado' | 'Obsoleto';

/** Evaluación del desempeño del prompt frente a Claude Code (escalas 1-5). */
export interface Evaluacion {
  /** ¿Resolvió el requerimiento? */
  calidadSolucion: number;
  /** Qué tan conciso/económico fue en tokens. */
  eficienciaTokens: number;
  /** Estimación de tokens consumidos para llegar al resultado. */
  tokensEstimados: number;
  /** Qué tan bien entendió la intención. */
  comprension: number;
  /** Nº de interacciones hasta el resultado esperado (menos = mejor). */
  interacciones: number;
}

/** Calificación de un usuario (señal de comunidad). */
export interface Voto {
  perfil: string;
  autor: string;
  estrellas: number;
  comentario: string;
  fecha: string;
}

export interface Comunidad {
  vecesUtilizado: number;
  calificacionPromedio: number;
  votos: Voto[];
}

/** Una versión histórica del prompt: base del versionado y la auditoría. */
export interface PromptVersion {
  numero: number;
  promptText: string;
  notaCambio: string;
  evaluacion: Evaluacion;
  autor: string;
  fecha: string;
}

export interface Prompt {
  id: string;
  titulo: string;
  objetivo: string;
  modulo: string;
  categoria: Categoria;
  subcategoria: Subcategoria;
  tags: string[];
  /** Texto vigente del prompt (espejo de la última versión). */
  promptText: string;
  /** Variables {{placeholder}} detectadas para usarlo como plantilla. */
  variables: string[];
  estado: EstadoPrompt;
  autor: string;
  createdAt: string;
  updatedAt: string;
  evaluacion: Evaluacion;
  comunidad: Comunidad;
  versiones: PromptVersion[];
}

export const CATEGORIA_LABEL: Record<Categoria, string> = {
  NuevaFuncionalidad: 'Nueva Funcionalidad',
  Correccion: 'Corrección',
};

export const CATEGORIAS: { value: Categoria; label: string }[] = [
  { value: 'NuevaFuncionalidad', label: 'Nueva Funcionalidad' },
  { value: 'Correccion', label: 'Corrección' },
];

export const SUBCATEGORIAS: Record<Categoria, Subcategoria[]> = {
  NuevaFuncionalidad: ['Integración de biblioteca', 'Nuevo submódulo', 'Nuevo proceso'],
  Correccion: ['Error de integración', 'Bug general', 'Refactor/optimización'],
};

export const TODAS_SUBCATEGORIAS: Subcategoria[] = [
  ...SUBCATEGORIAS.NuevaFuncionalidad,
  ...SUBCATEGORIAS.Correccion,
];

export const ESTADOS: EstadoPrompt[] = ['Borrador', 'Validado', 'Obsoleto'];

/** Detecta variables tipo {{nombre}} dentro del texto del prompt. */
export function detectarVariables(texto: string): string[] {
  const re = /\{\{\s*([\w.\-]+)\s*\}\}/g;
  const encontradas = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = re.exec(texto)) !== null) {
    encontradas.add(match[1]);
  }
  return [...encontradas];
}

export function evaluacionVacia(): Evaluacion {
  return { calidadSolucion: 0, eficienciaTokens: 0, tokensEstimados: 0, comprension: 0, interacciones: 1 };
}

export type Complejidad = 'Baja' | 'Media' | 'Alta';

/**
 * Tasa de éxito derivada (0-100) a partir de la evaluación: combina calidad,
 * comprensión y eficiencia, penalizando las interacciones de más. Es una métrica
 * de presentación (no se almacena) para las tarjetas y el dashboard.
 */
export function tasaExito(e: Evaluacion): number {
  const base =
    60 + ((e.calidadSolucion + e.comprension + e.eficienciaTokens) / 15) * 40 - Math.max(e.interacciones - 1, 0) * 2;
  return Math.round(Math.min(100, Math.max(0, base)) * 10) / 10;
}

/** Delta de eficiencia en tokens (-12..+12 %) respecto al punto medio (3/5). */
export function effDelta(e: Evaluacion): number {
  return Math.round((e.eficienciaTokens - 3) * 6 * 10) / 10;
}

/** Complejidad estimada según los tokens del prompt. */
export function complejidadDe(e: Evaluacion): Complejidad {
  if (e.tokensEstimados >= 3000) return 'Alta';
  if (e.tokensEstimados >= 1500) return 'Media';
  return 'Baja';
}

/** Texto relativo ("Hace 3d", "Hace 2 mes(es)") respecto al momento actual. */
export function tiempoRelativo(iso: string): string {
  const segundos = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  const dias = Math.floor(segundos / 86400);
  if (dias >= 30) return `Hace ${Math.floor(dias / 30)} mes(es)`;
  if (dias >= 1) return `Hace ${dias}d`;
  const horas = Math.floor(segundos / 3600);
  if (horas >= 1) return `Hace ${horas}h`;
  const minutos = Math.floor(segundos / 60);
  return minutos >= 1 ? `Hace ${minutos}m` : 'Hace un momento';
}
