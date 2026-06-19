import { Categoria, Prompt } from './prompt.model';

/**
 * Perfiles de usuario. Cada uno determina (patrón Strategy) la pantalla de inicio,
 * el filtro por defecto del catálogo y las acciones permitidas en la UI.
 * Como no hay backend, el rol no es seguridad real: organiza la experiencia.
 */
export type Perfil = 'Desarrollador' | 'Soporte' | 'Auditoria';

export interface ProfilePermissions {
  crear: boolean;
  editar: boolean;
  versionar: boolean;
  /** Cambiar el estado de validación (Borrador/Validado/Obsoleto). */
  validar: boolean;
  exportar: boolean;
  importar: boolean;
  calificar: boolean;
  usar: boolean;
  favoritos: boolean;
}

export interface ProfileStrategy {
  perfil: Perfil;
  label: string;
  icon: string;
  homeRoute: string;
  descripcion: string;
  permisos: ProfilePermissions;
  /** Visibilidad base de prompts para el perfil. */
  filtrar: (p: Prompt) => boolean;
  /** Categoría preseleccionada en el catálogo (filtro suave, el usuario puede quitarlo). */
  categoriaInicial: Categoria | null;
}

export const PROFILE_STRATEGIES: Record<Perfil, ProfileStrategy> = {
  Desarrollador: {
    perfil: 'Desarrollador',
    label: 'Desarrollador',
    icon: 'user',
    homeRoute: '/catalogo',
    descripcion: 'Descubre, crea y refina prompts reutilizables.',
    permisos: { crear: true, editar: true, versionar: true, validar: false, exportar: true, importar: true, calificar: true, usar: true, favoritos: true },
    filtrar: (p) => p.estado !== 'Obsoleto',
    categoriaInicial: null,
  },
  Soporte: {
    perfil: 'Soporte',
    label: 'Soporte',
    icon: 'help',
    homeRoute: '/catalogo',
    descripcion: 'Encuentra y aplica prompts para resolver errores y bugs.',
    permisos: { crear: true, editar: false, versionar: false, validar: false, exportar: true, importar: false, calificar: true, usar: true, favoritos: true },
    filtrar: (p) => p.estado !== 'Obsoleto',
    categoriaInicial: 'Correccion',
  },
  Auditoria: {
    perfil: 'Auditoria',
    label: 'Auditoría',
    icon: 'chart',
    homeRoute: '/dashboard',
    descripcion: 'Supervisa métricas, versiones y el estado de validación.',
    permisos: { crear: false, editar: false, versionar: false, validar: true, exportar: true, importar: true, calificar: false, usar: true, favoritos: false },
    filtrar: () => true,
    categoriaInicial: null,
  },
};

export const PERFILES: Perfil[] = ['Desarrollador', 'Soporte', 'Auditoria'];
