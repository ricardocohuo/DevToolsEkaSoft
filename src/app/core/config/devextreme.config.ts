import config from 'devextreme/core/config';
import { loadMessages, locale } from 'devextreme/localization';
import esMessages from 'devextreme/localization/messages/es.json';

/**
 * Configuración global de DevExtreme: idioma español y opciones por defecto.
 *
 * Licencia: DevExtreme es comercial y, sin clave, se ejecuta en modo de prueba
 * (muestra un aviso). Si la organización adquiere licencia, descomenta la línea
 * `config({ licenseKey })` con la clave para retirar el aviso.
 */
export function configurarDevExtreme(): void {
  // config({ licenseKey: 'TU_CLAVE_DE_LICENCIA' });
  loadMessages(esMessages);
  locale('es');
  config({ defaultCurrency: 'MXN' });
}
