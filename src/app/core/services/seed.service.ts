import { Injectable, inject } from '@angular/core';
import { PromptRepository } from '../repositories/prompt.repository';
import {
  Categoria,
  EstadoPrompt,
  Evaluacion,
  Prompt,
  PromptVersion,
  Subcategoria,
  Voto,
  detectarVariables,
} from '../models/prompt.model';
import { STORAGE_ADAPTER } from '../storage/storage.adapter';

interface SeedVersion {
  promptText: string;
  notaCambio: string;
  ev: Evaluacion;
  autor: string;
  fecha: string;
}

interface SeedSpec {
  id: string;
  titulo: string;
  objetivo: string;
  modulo: string;
  categoria: Categoria;
  subcategoria: Subcategoria;
  tags: string[];
  estado: EstadoPrompt;
  autor: string;
  fecha: string;
  vecesUtilizado: number;
  votos: { perfil: string; autor: string; estrellas: number; comentario: string; fecha: string }[];
  versiones: SeedVersion[];
}

const ev = (
  calidadSolucion: number,
  eficienciaTokens: number,
  tokensEstimados: number,
  comprension: number,
  interacciones: number,
): Evaluacion => ({ calidadSolucion, eficienciaTokens, tokensEstimados, comprension, interacciones });

/**
 * Datos de ejemplo realistas en español. Se siembran en el primer arranque para
 * que la herramienta sea demostrable de inmediato (catálogo, métricas, versiones).
 */
@Injectable({ providedIn: 'root' })
export class SeedService {
  private readonly repo = inject(PromptRepository);
  private readonly adapter = inject(STORAGE_ADAPTER);
  private readonly FLAG = 'prompthub.seeded.v1';

  sembrarSiVacio(): void {
    if (this.adapter.has(this.FLAG) || this.repo.getAll().length > 0) {
      return;
    }
    this.repo.replaceAll(this.construir());
    this.adapter.set(this.FLAG, true);
  }

  reiniciar(): void {
    this.repo.replaceAll(this.construir());
    this.adapter.set(this.FLAG, true);
  }

  private construir(): Prompt[] {
    return SEED.map((s) => this.mapear(s));
  }

  private mapear(s: SeedSpec): Prompt {
    const versiones: PromptVersion[] = s.versiones.map((v, i) => ({
      numero: i + 1,
      promptText: v.promptText,
      notaCambio: v.notaCambio,
      evaluacion: v.ev,
      autor: v.autor,
      fecha: v.fecha,
    }));
    const ultima = versiones[versiones.length - 1];
    const votos: Voto[] = s.votos.map((v) => ({ ...v }));
    const promedio = votos.length
      ? Math.round((votos.reduce((sum, v) => sum + v.estrellas, 0) / votos.length) * 10) / 10
      : 0;
    return {
      id: s.id,
      titulo: s.titulo,
      objetivo: s.objetivo,
      modulo: s.modulo,
      categoria: s.categoria,
      subcategoria: s.subcategoria,
      tags: s.tags,
      promptText: ultima.promptText,
      variables: detectarVariables(ultima.promptText),
      estado: s.estado,
      autor: s.autor,
      createdAt: s.fecha,
      updatedAt: ultima.fecha,
      evaluacion: ultima.evaluacion,
      comunidad: { vecesUtilizado: s.vecesUtilizado, calificacionPromedio: promedio, votos },
      versiones,
    };
  }
}

const SEED: SeedSpec[] = [
  {
    id: 'seed-001',
    titulo: 'Integrar DevExtreme DataGrid en módulo de reportes',
    objetivo: 'Generar un componente Angular standalone con un dxDataGrid configurado para listar y exportar registros.',
    modulo: 'Reportes',
    categoria: 'NuevaFuncionalidad',
    subcategoria: 'Integración de biblioteca',
    tags: ['angular', 'devextreme', 'datagrid', 'reportes'],
    estado: 'Validado',
    autor: 'María Pérez',
    fecha: '2026-02-10T09:00:00.000Z',
    vecesUtilizado: 23,
    votos: [
      { perfil: 'Desarrollador', autor: 'Luis Gómez', estrellas: 5, comentario: 'Me ahorró toda la configuración inicial del grid.', fecha: '2026-03-01T10:00:00.000Z' },
      { perfil: 'Desarrollador', autor: 'Ana Ruiz', estrellas: 4, comentario: 'Muy útil, solo ajusté las columnas.', fecha: '2026-03-12T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText: 'Crea un componente Angular para mostrar una tabla de {{entidad}} con DevExtreme.',
        notaCambio: 'Versión inicial',
        ev: ev(3, 2, 4200, 3, 4),
        autor: 'María Pérez',
        fecha: '2026-02-10T09:00:00.000Z',
      },
      {
        promptText:
          'Genera un componente Angular 21 standalone llamado {{entidad}}-reporte que use dxDataGrid de DevExtreme para listar {{entidad}}. Incluye búsqueda, filtros por columna y agrupación.',
        notaCambio: 'Especifico versión de Angular, standalone y features del grid',
        ev: ev(4, 3, 3000, 4, 2),
        autor: 'María Pérez',
        fecha: '2026-02-18T09:00:00.000Z',
      },
      {
        promptText:
          'Genera un componente Angular 21 standalone `{{entidad}}-reporte` con `OnPush` que reciba `data: {{entidad}}[]` por @Input y lo muestre en un dxDataGrid de DevExtreme con: searchPanel, filterRow, headerFilter, agrupación por {{campoAgrupacion}}, columnChooser y exportación a Excel. No uses módulos NgModule.',
        notaCambio: 'Prompt one-shot: incluye OnPush, contrato de @Input y exportación. Resultado correcto sin iteraciones.',
        ev: ev(5, 5, 1500, 5, 1),
        autor: 'María Pérez',
        fecha: '2026-03-05T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-002',
    titulo: 'Integrar gráficos ApexCharts en el dashboard',
    objetivo: 'Añadir gráficos de líneas y barras reactivos a un dashboard Angular.',
    modulo: 'Dashboard',
    categoria: 'NuevaFuncionalidad',
    subcategoria: 'Integración de biblioteca',
    tags: ['angular', 'charts', 'dashboard'],
    estado: 'Validado',
    autor: 'Luis Gómez',
    fecha: '2026-03-20T09:00:00.000Z',
    vecesUtilizado: 11,
    votos: [
      { perfil: 'Desarrollador', autor: 'Carla Díaz', estrellas: 4, comentario: 'Buen punto de partida.', fecha: '2026-04-02T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText:
          'Integra ApexCharts en un componente Angular 21 standalone `{{nombre}}-chart`. Expón @Input para series y categorías, usa señales para el estado y deja el contenedor responsive. Incluye un gráfico de líneas y uno de barras apiladas.',
        notaCambio: 'Versión inicial',
        ev: ev(4, 4, 2600, 4, 2),
        autor: 'Luis Gómez',
        fecha: '2026-03-20T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-003',
    titulo: 'Generar submódulo CRUD standalone para una entidad',
    objetivo: 'Andamiaje completo (listado, alta, edición, detalle) para una entidad en Angular.',
    modulo: 'Core',
    categoria: 'NuevaFuncionalidad',
    subcategoria: 'Nuevo submódulo',
    tags: ['angular', 'crud', 'scaffold', 'standalone'],
    estado: 'Validado',
    autor: 'Ana Ruiz',
    fecha: '2026-01-28T09:00:00.000Z',
    vecesUtilizado: 34,
    votos: [
      { perfil: 'Desarrollador', autor: 'María Pérez', estrellas: 5, comentario: 'Lo uso en cada entidad nueva.', fecha: '2026-02-15T10:00:00.000Z' },
      { perfil: 'Desarrollador', autor: 'Jorge León', estrellas: 5, comentario: 'Excelente base, consistente con nuestro estilo.', fecha: '2026-03-10T10:00:00.000Z' },
      { perfil: 'Soporte', autor: 'Pedro Sánchez', estrellas: 4, comentario: 'Claro y fácil de seguir.', fecha: '2026-04-01T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText:
          'Genera un submódulo CRUD para la entidad {{entidad}} con campos {{campos}}. Usa Angular 21 standalone, rutas lazy, formularios reactivos con validación, un servicio con signals y un dxDataGrid para el listado. Sigue arquitectura por features (core/shared/features).',
        notaCambio: 'Versión inicial detallada',
        ev: ev(5, 4, 2800, 5, 2),
        autor: 'Ana Ruiz',
        fecha: '2026-01-28T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-004',
    titulo: 'Crear submódulo de autenticación JWT en API .NET',
    objetivo: 'Endpoints de login/refresh con JWT y middleware de autorización.',
    modulo: 'Seguridad',
    categoria: 'NuevaFuncionalidad',
    subcategoria: 'Nuevo submódulo',
    tags: ['dotnet', 'jwt', 'auth', 'api'],
    estado: 'Validado',
    autor: 'Jorge León',
    fecha: '2026-02-05T09:00:00.000Z',
    vecesUtilizado: 9,
    votos: [],
    versiones: [
      {
        promptText:
          'Implementa autenticación JWT en una API ASP.NET Core: endpoints /auth/login y /auth/refresh, generación y validación de tokens, almacenamiento de refresh tokens y un atributo de autorización por rol. Incluye configuración en Program.cs y manejo de expiración.',
        notaCambio: 'Versión inicial',
        ev: ev(4, 4, 3200, 4, 3),
        autor: 'Jorge León',
        fecha: '2026-02-05T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-005',
    titulo: 'Script de migración de datos entre esquemas SQL',
    objetivo: 'Generar un script idempotente para migrar datos de un esquema antiguo a uno nuevo.',
    modulo: 'Base de datos',
    categoria: 'NuevaFuncionalidad',
    subcategoria: 'Nuevo proceso',
    tags: ['sql', 'migración', 'datos'],
    estado: 'Validado',
    autor: 'Carla Díaz',
    fecha: '2026-03-02T09:00:00.000Z',
    vecesUtilizado: 7,
    votos: [
      { perfil: 'Desarrollador', autor: 'Luis Gómez', estrellas: 4, comentario: 'Idempotente y con logs, justo lo que necesitaba.', fecha: '2026-03-20T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText: 'Escribe un script SQL para pasar datos de la tabla {{origen}} a {{destino}}.',
        notaCambio: 'Versión inicial',
        ev: ev(3, 3, 2200, 3, 3),
        autor: 'Carla Díaz',
        fecha: '2026-03-02T09:00:00.000Z',
      },
      {
        promptText:
          'Escribe un script SQL idempotente (re-ejecutable sin duplicar) que migre datos de {{origen}} a {{destino}} mapeando los campos {{mapeo}}. Envuelve en transacción, valida claves foráneas, registra filas migradas y omite las ya existentes por {{claveNatural}}.',
        notaCambio: 'Agrego idempotencia, transacción y validaciones: pasó de 3 a 1 interacción',
        ev: ev(5, 5, 1400, 5, 1),
        autor: 'Carla Díaz',
        fecha: '2026-03-18T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-006',
    titulo: 'Pipeline CI/CD en GitHub Actions para Angular',
    objetivo: 'Workflow que compila, prueba y despliega una app Angular.',
    modulo: 'DevOps',
    categoria: 'NuevaFuncionalidad',
    subcategoria: 'Nuevo proceso',
    tags: ['ci', 'github-actions', 'angular', 'deploy'],
    estado: 'Borrador',
    autor: 'Pedro Sánchez',
    fecha: '2026-05-12T09:00:00.000Z',
    vecesUtilizado: 2,
    votos: [],
    versiones: [
      {
        promptText:
          'Crea un workflow de GitHub Actions para una app Angular 21 que: instale dependencias con caché de npm, ejecute lint y pruebas, haga `ng build --configuration production` y publique el artefacto. Usa matriz de Node 20 y 22 y sube el reporte de pruebas.',
        notaCambio: 'Versión inicial',
        ev: ev(4, 4, 1900, 4, 2),
        autor: 'Pedro Sánchez',
        fecha: '2026-05-12T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-007',
    titulo: 'Proceso ETL nocturno para consolidar ventas',
    objetivo: 'Job programado que extrae, transforma y carga ventas diarias en el almacén.',
    modulo: 'Datos',
    categoria: 'NuevaFuncionalidad',
    subcategoria: 'Nuevo proceso',
    tags: ['etl', 'cron', 'ventas'],
    estado: 'Validado',
    autor: 'Carla Díaz',
    fecha: '2026-04-08T09:00:00.000Z',
    vecesUtilizado: 5,
    votos: [
      { perfil: 'Auditoria', autor: 'Sofía Mena', estrellas: 4, comentario: 'Bien documentado para auditar.', fecha: '2026-04-25T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText:
          'Diseña un proceso ETL nocturno que extraiga ventas de {{fuente}}, normalice montos y zonas horarias, deduplique por id de transacción y cargue en la tabla de hechos {{tablaHechos}}. Agrega logging, reintentos con backoff y notificación si falla.',
        notaCambio: 'Versión inicial',
        ev: ev(4, 4, 3500, 5, 2),
        autor: 'Carla Díaz',
        fecha: '2026-04-08T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-008',
    titulo: 'Integrar pasarela de pago Stripe en checkout',
    objetivo: 'Flujo de pago con Stripe Payment Intents en frontend y backend.',
    modulo: 'Pagos',
    categoria: 'NuevaFuncionalidad',
    subcategoria: 'Integración de biblioteca',
    tags: ['stripe', 'pagos', 'checkout'],
    estado: 'Borrador',
    autor: 'Jorge León',
    fecha: '2026-05-28T09:00:00.000Z',
    vecesUtilizado: 1,
    votos: [],
    versiones: [
      {
        promptText:
          'Integra Stripe en el checkout: crea un PaymentIntent en el backend {{backend}}, monta el Payment Element en el componente de pago Angular, maneja confirmación, estados de error y webhook de confirmación. Usa variables de entorno para las claves.',
        notaCambio: 'Versión inicial',
        ev: ev(3, 3, 4000, 4, 4),
        autor: 'Jorge León',
        fecha: '2026-05-28T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-009',
    titulo: 'Corregir error de CORS entre frontend Angular y API',
    objetivo: 'Resolver bloqueo de CORS en peticiones del SPA a la API.',
    modulo: 'Seguridad',
    categoria: 'Correccion',
    subcategoria: 'Error de integración',
    tags: ['cors', 'api', 'angular'],
    estado: 'Validado',
    autor: 'Luis Gómez',
    fecha: '2026-02-22T09:00:00.000Z',
    vecesUtilizado: 18,
    votos: [
      { perfil: 'Soporte', autor: 'Pedro Sánchez', estrellas: 5, comentario: 'Resolvió el problema al primer intento.', fecha: '2026-03-05T10:00:00.000Z' },
      { perfil: 'Desarrollador', autor: 'Ana Ruiz', estrellas: 5, comentario: 'Explicación clara del origen del error.', fecha: '2026-03-15T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText: 'Tengo un error de CORS en mi app Angular al llamar la API, ¿cómo lo arreglo?',
        notaCambio: 'Versión inicial (muy genérica)',
        ev: ev(2, 2, 2600, 2, 5),
        autor: 'Luis Gómez',
        fecha: '2026-02-22T09:00:00.000Z',
      },
      {
        promptText:
          'Mi SPA Angular en {{origenFront}} recibe "blocked by CORS policy" al llamar a la API ASP.NET Core en {{origenApi}}. Indícame la configuración correcta de CORS en Program.cs (orígenes permitidos, credenciales, métodos y headers) y verifica que el middleware esté antes de la autorización. Explica la causa.',
        notaCambio: 'Contexto concreto (stack, orígenes, síntoma exacto): de 5 a 1 interacción',
        ev: ev(5, 5, 1300, 5, 1),
        autor: 'Luis Gómez',
        fecha: '2026-03-01T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-010',
    titulo: 'Resolver conflicto de versiones de RxJS tras actualizar Angular',
    objetivo: 'Corregir errores de tipos/peer deps de RxJS después de una actualización.',
    modulo: 'Core',
    categoria: 'Correccion',
    subcategoria: 'Error de integración',
    tags: ['rxjs', 'angular', 'dependencias'],
    estado: 'Validado',
    autor: 'María Pérez',
    fecha: '2026-04-15T09:00:00.000Z',
    vecesUtilizado: 6,
    votos: [],
    versiones: [
      {
        promptText:
          'Tras actualizar a Angular 21 tengo errores de peer dependency y de tipos con RxJS {{version}}. Analiza el package.json que te paso, indica la versión compatible de RxJS, los cambios de API necesarios y los comandos para reinstalar sin romper el lockfile.',
        notaCambio: 'Versión inicial',
        ev: ev(4, 4, 2100, 4, 2),
        autor: 'María Pérez',
        fecha: '2026-04-15T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-011',
    titulo: 'Corregir fuga de memoria por suscripciones no liberadas',
    objetivo: 'Detectar y corregir suscripciones RxJS que no se cancelan.',
    modulo: 'Core',
    categoria: 'Correccion',
    subcategoria: 'Bug general',
    tags: ['rxjs', 'memoria', 'angular'],
    estado: 'Validado',
    autor: 'Ana Ruiz',
    fecha: '2026-03-30T09:00:00.000Z',
    vecesUtilizado: 14,
    votos: [
      { perfil: 'Desarrollador', autor: 'Jorge León', estrellas: 5, comentario: 'Buen patrón con takeUntilDestroyed.', fecha: '2026-04-10T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText:
          'Revisa este componente Angular y corrige las fugas de memoria por suscripciones no liberadas. Usa `takeUntilDestroyed` o el patrón async pipe donde aplique, y explica cada cambio. Aquí el código:\n\n{{codigo}}',
        notaCambio: 'Versión inicial',
        ev: ev(5, 4, 1800, 5, 2),
        autor: 'Ana Ruiz',
        fecha: '2026-03-30T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-012',
    titulo: 'Arreglar paginación que pierde el filtro en el grid',
    objetivo: 'Mantener filtros activos al cambiar de página en el listado.',
    modulo: 'Reportes',
    categoria: 'Correccion',
    subcategoria: 'Bug general',
    tags: ['datagrid', 'paginación', 'filtros'],
    estado: 'Validado',
    autor: 'Luis Gómez',
    fecha: '2026-04-20T09:00:00.000Z',
    vecesUtilizado: 8,
    votos: [
      { perfil: 'Soporte', autor: 'Pedro Sánchez', estrellas: 4, comentario: 'Bug recurrente, ya tengo la solución a mano.', fecha: '2026-05-01T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText:
          'En el listado de {{modulo}} con dxDataGrid, al cambiar de página se pierde el filtro aplicado. Te paso el código del componente y el binding del dataSource. Identifica por qué se reinicia el estado y corrígelo manteniendo filtro, orden y página al recargar datos.',
        notaCambio: 'Versión inicial',
        ev: ev(4, 4, 1600, 4, 2),
        autor: 'Luis Gómez',
        fecha: '2026-04-20T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-013',
    titulo: 'Corregir formato de fecha por zona horaria',
    objetivo: 'Fechas que se muestran con un día de diferencia según la zona.',
    modulo: 'Core',
    categoria: 'Correccion',
    subcategoria: 'Bug general',
    tags: ['fechas', 'timezone', 'i18n'],
    estado: 'Validado',
    autor: 'Carla Díaz',
    fecha: '2026-05-05T09:00:00.000Z',
    vecesUtilizado: 10,
    votos: [
      { perfil: 'Soporte', autor: 'Pedro Sánchez', estrellas: 5, comentario: 'Causa raíz bien explicada (UTC vs local).', fecha: '2026-05-18T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText:
          'Las fechas guardadas en UTC se muestran con un día menos en el frontend de {{modulo}}. Explica la causa (parseo local vs UTC) y corrige el formateo en Angular para mostrar la fecha en la zona {{zona}} sin desfase, tanto en el grid como en los formularios.',
        notaCambio: 'Versión inicial',
        ev: ev(5, 5, 1200, 5, 1),
        autor: 'Carla Díaz',
        fecha: '2026-05-05T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-014',
    titulo: 'Optimizar consulta N+1 en endpoint de listado',
    objetivo: 'Eliminar el problema N+1 que vuelve lento el listado.',
    modulo: 'API',
    categoria: 'Correccion',
    subcategoria: 'Refactor/optimización',
    tags: ['performance', 'orm', 'sql', 'n+1'],
    estado: 'Validado',
    autor: 'Jorge León',
    fecha: '2026-03-14T09:00:00.000Z',
    vecesUtilizado: 12,
    votos: [
      { perfil: 'Desarrollador', autor: 'María Pérez', estrellas: 5, comentario: 'De 800ms a 60ms con el include correcto.', fecha: '2026-03-28T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText: 'Mi endpoint de listado es lento, ¿cómo lo optimizo?',
        notaCambio: 'Versión inicial (sin contexto)',
        ev: ev(2, 2, 2400, 2, 5),
        autor: 'Jorge León',
        fecha: '2026-03-14T09:00:00.000Z',
      },
      {
        promptText:
          'El endpoint GET /{{recurso}} hace una consulta N+1 (una query por cada elemento para traer {{relacion}}). Te paso el método y la query del ORM {{orm}}. Reescríbelo con carga anticipada (eager loading/JOIN), proyecta solo los campos necesarios y muestra el SQL resultante y el impacto esperado.',
        notaCambio: 'Diagnóstico explícito del N+1 y ORM: solución directa',
        ev: ev(5, 5, 1500, 5, 1),
        autor: 'Jorge León',
        fecha: '2026-03-22T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-015',
    titulo: 'Refactorizar componente monolítico a componentes standalone',
    objetivo: 'Dividir un componente grande en piezas reutilizables y testeables.',
    modulo: 'Core',
    categoria: 'Correccion',
    subcategoria: 'Refactor/optimización',
    tags: ['refactor', 'angular', 'standalone', 'arquitectura'],
    estado: 'Borrador',
    autor: 'Ana Ruiz',
    fecha: '2026-05-22T09:00:00.000Z',
    vecesUtilizado: 3,
    votos: [],
    versiones: [
      {
        promptText:
          'Refactoriza este componente Angular de ~{{lineas}} líneas en componentes standalone más pequeños con responsabilidad única. Extrae la lógica a un servicio con signals, aplica OnPush y conserva el comportamiento. Propón la estructura de carpetas y haz los cambios. Código:\n\n{{codigo}}',
        notaCambio: 'Versión inicial',
        ev: ev(4, 3, 3800, 4, 3),
        autor: 'Ana Ruiz',
        fecha: '2026-05-22T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-016',
    titulo: 'Reparar build que falla por dependencia nativa en Windows',
    objetivo: 'Solucionar fallo de compilación de un módulo nativo en Windows.',
    modulo: 'DevOps',
    categoria: 'Correccion',
    subcategoria: 'Error de integración',
    tags: ['node', 'build', 'windows', 'node-gyp'],
    estado: 'Obsoleto',
    autor: 'Pedro Sánchez',
    fecha: '2026-01-15T09:00:00.000Z',
    vecesUtilizado: 4,
    votos: [
      { perfil: 'Soporte', autor: 'Luis Gómez', estrellas: 3, comentario: 'Funcionó, aunque ya migramos esa dependencia.', fecha: '2026-02-01T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText:
          'El `npm install` falla en Windows al compilar {{paquete}} con node-gyp. Te paso el log de error. Indica los prerequisitos (build tools, Python), la versión de Node compatible y los pasos para compilar o sustituir la dependencia por una alternativa pura JS.',
        notaCambio: 'Versión inicial',
        ev: ev(3, 3, 2000, 4, 3),
        autor: 'Pedro Sánchez',
        fecha: '2026-01-15T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-017',
    titulo: 'Generar pruebas unitarias para un servicio Angular',
    objetivo: 'Crear pruebas con buena cobertura para un servicio con dependencias.',
    modulo: 'Calidad',
    categoria: 'NuevaFuncionalidad',
    subcategoria: 'Nuevo proceso',
    tags: ['testing', 'angular', 'unit-tests'],
    estado: 'Validado',
    autor: 'María Pérez',
    fecha: '2026-04-28T09:00:00.000Z',
    vecesUtilizado: 16,
    votos: [
      { perfil: 'Desarrollador', autor: 'Carla Díaz', estrellas: 5, comentario: 'Cubre casos felices y de error, muy completo.', fecha: '2026-05-10T10:00:00.000Z' },
    ],
    versiones: [
      {
        promptText:
          'Escribe pruebas unitarias para el servicio `{{servicio}}` (Angular 21) que te paso. Mockea sus dependencias, cubre casos felices y de error, valida efectos sobre los signals y apunta a >80% de cobertura. Usa el runner configurado en el proyecto. Código:\n\n{{codigo}}',
        notaCambio: 'Versión inicial',
        ev: ev(5, 4, 2300, 5, 2),
        autor: 'María Pérez',
        fecha: '2026-04-28T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'seed-018',
    titulo: 'Corregir formulario reactivo que no marca errores de validación',
    objetivo: 'Los mensajes de error no aparecen aunque el campo es inválido.',
    modulo: 'Core',
    categoria: 'Correccion',
    subcategoria: 'Bug general',
    tags: ['angular', 'forms', 'validación'],
    estado: 'Validado',
    autor: 'Luis Gómez',
    fecha: '2026-05-30T09:00:00.000Z',
    vecesUtilizado: 6,
    votos: [],
    versiones: [
      {
        promptText:
          'En este formulario reactivo de Angular los errores no se muestran aunque el control es inválido. Te paso el componente y la plantilla. Identifica la causa (touched/dirty, updateOn, control mal enlazado) y corrige tanto la lógica como el HTML para mostrar los mensajes. Código:\n\n{{codigo}}',
        notaCambio: 'Versión inicial',
        ev: ev(4, 4, 1700, 4, 2),
        autor: 'Luis Gómez',
        fecha: '2026-05-30T09:00:00.000Z',
      },
    ],
  },
];
