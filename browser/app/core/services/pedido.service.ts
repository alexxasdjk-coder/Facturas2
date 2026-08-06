import { Injectable, inject } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PedidosService {
  // Inicialización del cliente de Supabase
  private supabase: SupabaseClient = createClient(
    environment.supabaseUrl,
    environment.supabaseKey
  );

  /**
   * Obtiene el detalle profundo de un solo pedido por su ID.
   * Resuelve la relación: pedidos -> clientes -> personas & datos_fiscales
   */
  async obtenerDetallePedido(idPedido: number): Promise<any> {
    const { data, error } = await this.supabase
      .from('pedidos')
      .select(`
        id_pedido,
        folio_pedido,
        fecha_pedido,
        clientes (
          id_cliente,
          codigo_interno,
          personas (
            id_persona,
            nombres,
            apellido_paterno,
            apellido_materno,
            correo
          ),
          datos_fiscales (
            rfc
          )
        ),
        detalles_pedidos (
          id_detalle_pedido,
          cantidad,
          productos (
            id_producto,
            sku,
            nombre,
            precio_base
          )
        )
      `)
      .eq('id_pedido', idPedido)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Obtiene la lista general de todos los pedidos (ideal para la vista PedidoList)
   */
  async obtenerTodosLosPedidos(): Promise<any[]> {
    const { data, error } = await this.supabase
      .from('pedidos')
      .select(`
        id_pedido,
        folio_pedido,
        fecha_pedido,
        clientes (
          personas (
            nombres,
            apellido_paterno
          )
        )
      `)
      .order('fecha_pedido', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Carga los catálogos necesarios para el formulario de creación de pedidos
   */
  async obtenerCatalogosParaPedido(): Promise<{ clientes: any[]; productos: any[] }> {
    // Consulta en paralelo para optimizar rendimiento
    const [clientesRes, productosRes] = await Promise.all([
      this.supabase
        .from('clientes')
        .select('id_cliente, personas(nombres, apellido_paterno, apellido_materno)'),
      this.supabase
        .from('productos')
        .select('id_producto, sku, nombre, precio_base')
    ]);

    if (clientesRes.error) throw clientesRes.error;
    if (productosRes.error) throw productosRes.error;

    return {
      clientes: clientesRes.data || [],
      productos: productosRes.data || []
    };
  }

  /**
   * Registra una transacción completa de pedido: Inserta la cabecera
   * y posteriormente guarda cada una de las partidas en el detalle.
   */
  async registrarPedido(idCliente: number, folio: string, fecha: string, detalles: { id_producto: number, cantidad: number }[]): Promise<any> {
    // 1. Insertar la cabecera en 'pedidos'
    const { data: pedido, error: errorPedido } = await this.supabase
      .from('pedidos')
      .insert({
        id_cliente: idCliente,
        folio_pedido: folio,
        fecha_pedido: new Date(fecha).toISOString()
      })
      .select()
      .single();

    if (errorPedido) throw errorPedido;

    // 2. Mapear las partidas con el ID del pedido recién generado
    const partidas = detalles.map(item => ({
      id_pedido: pedido.id_pedido,
      id_producto: item.id_producto,
      cantidad: item.cantidad
    }));

    // 3. Insertar el bloque de detalles
    const { error: errorDetalles } = await this.supabase
      .from('detalles_pedidos')
      .insert(partidas);

    if (errorDetalles) throw errorDetalles;

    return pedido;
  }
}