import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

// Importaciones modulares
import { Factura } from '../../shared/interfaces/factura.interface';
import { FacturaDetalle } from '../../shared/interfaces/factura.detalle';
import { TipoFacturacion } from '../../shared/interfaces/tipos.facturacion';

@Injectable({
  providedIn: 'root'
})
export class FacturasService {
  // Patrón Singleton: Instancia única estática para evitar múltiples clientes
  private static _supabase: SupabaseClient;

  // Caché en memoria para almacenar temporalmente los catálogos del formulario y mostrarlos de inmediato
  private cacheFormulario: { 
    pedidosPendientes: any[], 
    tiposFacturacion: TipoFacturacion[] 
  } | null = null;

  // Getter que inicializa el cliente solo cuando se necesita (Lazy initialization)
  private get supabase(): SupabaseClient {
    if (!FacturasService._supabase) {
      FacturasService._supabase = createClient(
        environment.supabaseUrl,
        environment.supabaseKey
      );
    }
    return FacturasService._supabase;
  }

  /**
   * Obtiene la lista general de facturas.
   * Incluye normalización de la relación 'pedidos' para evitar errores de tipado.
   */
  async obtenerTodasLasFacturas(): Promise<Factura[]> {
    const { data, error } = await this.supabase
      .from('facturacion')
      .select(`
        id_facturacion,
        id_pedido,
        id_tipo_facturacion,
        uuid_sat,
        fecha_timbrado,
        estatus_sat,
        pedidos (folio_pedido, fecha_pedido)
      `)
      .order('id_facturacion', { ascending: false });

    if (error) throw error;
    
    // Normalización: Supabase devuelve la relación como array, lo convertimos a objeto
    return (data || []).map((item: any) => ({
      ...item,
      pedidos: Array.isArray(item.pedidos) ? item.pedidos[0] : item.pedidos
    })) as Factura[];
  }

  /**
   * Obtiene el detalle profundo (factura + relaciones).
   */
  async obtenerDetalleFactura(idFacturacion: number): Promise<FacturaDetalle> {
    const { data, error } = await this.supabase
      .from('facturacion')
      .select(`
        *,
        pedidos (
          folio_pedido,
          fecha_pedido,
          clientes (
            codigo_interno,
            personas (nombres, apellido_paterno, apellido_materno, correo),
            datos_fiscales (rfc)
          ),
          detalles_pedidos (
            cantidad,
            productos (nombre, precio_base)
          )
        ),
        tipos_facturacion (*)
      `)
      .eq('id_facturacion', idFacturacion)
      .single();

    if (error) throw error;
    return data as FacturaDetalle;
  }

  /**
   * Carga catálogos con soporte de caché opcional.
   * Si ya existen datos guardados en memoria, los devuelve al instante sin esperar latencia de red.
   */
  async obtenerDatosParaFormulario(forzarRecarga: boolean = false): Promise<{ 
    pedidosPendientes: any[], 
    tiposFacturacion: TipoFacturacion[] 
  }> {
    // Si la caché está activa y no se fuerza la recarga, devolvemos los datos de inmediato
    if (this.cacheFormulario && !forzarRecarga) {
      return this.cacheFormulario;
    }

    const [pedidosRes, facturasRes, tiposRes] = await Promise.all([
      this.supabase.from('pedidos').select('id_pedido, folio_pedido'),
      this.supabase.from('facturacion').select('id_pedido'),
      this.supabase.from('tipos_facturacion').select('*')
    ]);

    if (pedidosRes.error) throw pedidosRes.error;
    if (facturasRes.error) throw facturasRes.error;
    if (tiposRes.error) throw tiposRes.error;

    // Filtrado de pedidos que aún no han sido facturados
    const idsYaFacturados = new Set(facturasRes.data?.map(f => f.id_pedido) || []);
    const pedidosPendientes = pedidosRes.data?.filter(
      p => !idsYaFacturados.has(p.id_pedido)
    ) || [];

    // Guardamos el resultado en la caché en memoria
    this.cacheFormulario = {
      pedidosPendientes,
      tiposFacturacion: (tiposRes.data as TipoFacturacion[]) || []
    };

    return this.cacheFormulario;
  }

  /**
   * Registra una nueva factura e invalida la caché para reflejar los cambios al instante.
   */
  async registrarFactura(payload: { id_pedido: number, id_tipo_facturacion: number }): Promise<Factura> {
    const { data, error } = await this.supabase
      .from('facturacion')
      .insert({
        ...payload,
        estatus_sat: 'Pendiente'
      })
      .select()
      .single();

    if (error) throw error;

    // Limpiamos la caché para que la próxima consulta obtenga la lista actualizada de pendientes
    this.cacheFormulario = null;

    return data as Factura;
  }
}