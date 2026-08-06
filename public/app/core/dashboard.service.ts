import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Factura } from '../shared/interfaces/factura.interface';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private static _supabase: SupabaseClient;

  private get supabase(): SupabaseClient {
    if (!DashboardService._supabase) {
      DashboardService._supabase = createClient(
        environment.supabaseUrl,
        environment.supabaseKey
      );
    }
    return DashboardService._supabase;
  }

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
    
    return (data || []).map((item: any) => ({
      ...item,
      pedidos: Array.isArray(item.pedidos) ? item.pedidos[0] : item.pedidos
    })) as Factura[];
  }
}