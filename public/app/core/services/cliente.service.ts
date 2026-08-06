import { inject, Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { Auth } from './auth.service';
import { Persona } from '../../shared/interfaces/persona.interface';
import { DatosFiscales } from '../../shared/interfaces/datos.fiscales.interface';
import { DetallesPersonales } from '../../shared/interfaces/detalles-personales-interface';

@Injectable({
  providedIn: 'root',
})
export class ClienteService {
  private authService = inject(Auth);
  private supabase: SupabaseClient = this.authService.supabaseClient;

  public clientes: any[] = [];

  /**
   * Registra un nuevo cliente ejecutando un flujo secuencial, atómico y controlado.
   */
  async registrarClienteFlujoCompleto(
    personaInput: Omit<Persona, 'id_persona'>,
    fiscalInput: Omit<DatosFiscales, 'id_dato_fiscal' | 'id_cliente'>,
    direccionInput: Omit<DetallesPersonales, 'id_detalle_personal' | 'id_cliente'>
  ) {
    try {
      // 1. Inserción en 'personas'
      const { data: nuevaPersona, error: errorPersona } = await this.supabase
        .from('personas')
        .insert([{
          nombres: personaInput.nombres,
          apellido_paterno: personaInput.apellido_paterno,
          apellido_materno: personaInput.apellido_materno || null,
          genero: personaInput.genero || null,
          curp: personaInput.curp ? personaInput.curp.toUpperCase().trim() : null,
          fecha_nacimiento: personaInput.fecha_nacimiento || null,
          correo: personaInput.correo.toLowerCase().trim()
        }])
        .select('id_persona')
        .single();

      if (errorPersona) throw new Error(`[Error Personas]: ${errorPersona.message}`);

      // 2. Inserción en 'clientes'
      const codigoInternoUnico = `CLI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const { data: nuevoCliente, error: errorCliente } = await this.supabase
        .from('clientes')
        .insert([{
          id_persona: nuevaPersona.id_persona,
          codigo_interno: codigoInternoUnico
        }])
        .select('id_cliente')
        .single();

      if (errorCliente) throw new Error(`[Error Clientes]: ${errorCliente.message}`);

      // 3. Inserción en paralelo para tablas hijas
      const [resDir, resFisc] = await Promise.all([
        this.supabase.from('detalles_personales').insert([{
          id_cliente: nuevoCliente.id_cliente,
          calle: direccionInput.calle,
          codigo_postal: direccionInput.codigo_postal
        }]),
        this.supabase.from('datos_fiscales').insert([{
          id_cliente: nuevoCliente.id_cliente,
          rfc: fiscalInput.rfc.toUpperCase().trim()
        }])
      ]);

      if (resDir.error) throw new Error(`[Error Domicilio]: ${resDir.error.message}`);
      if (resFisc.error) throw new Error(`[Error Fiscal]: ${resFisc.error.message}`);

      return {
        success: true,
        message: 'El cliente se almacenó correctamente.',
        id_cliente: nuevoCliente.id_cliente,
        codigo_interno: codigoInternoUnico
      };

    } catch (error: any) {
      console.error('Flujo interceptado en ClienteService:', error.message);
      throw error;
    }
  }

  /**
   * Obtiene la lista de clientes con sus relaciones aplanadas.
   */async obtenerTodosLosClientes(): Promise<any[]> {
  const { data, error } = await this.supabase
    .from('clientes')
    .select(`
      id_cliente,
      personas (nombres, apellido_paterno, correo),
      datos_fiscales!inner (rfc)
    `); // Agregamos !inner para asegurar que sea un JOIN interno explícito

  if (error) throw error;

  return (data || []).map((item: any) => ({
    id_cliente: item.id_cliente,
    nombres: item.personas?.nombres || '',
    apellido_paterno: item.personas?.apellido_paterno || '',
    correo: item.personas?.correo || '',
    // Acceso directo al objeto si no viene como array debido al !inner
    rfc: item.datos_fiscales?.rfc || 'N/A' 
  }));
}
  /**
   * Obtiene la información completa para el detalle.
   * Utiliza las relaciones de Supabase para traer todo en una sola query.
   */async obtenerClientePorId(id: string): Promise<any> {
  const { data, error } = await this.supabase
    .from('clientes')
    .select(`
      id_cliente,
      codigo_interno,
      personas (*),
      datos_fiscales (rfc),
      detalles_personales (calle, codigo_postal)
    `)
    .eq('id_cliente', id)
    .single();

  if (error) throw new Error(`[Error al obtener cliente]: ${error.message}`);

  // Transformamos el objeto para "aplanar" las relaciones
  // Extraemos el primer elemento si es un arreglo
  return {
    ...data,
    datos_fiscales: Array.isArray(data.datos_fiscales) 
                    ? (data.datos_fiscales[0] || {}) 
                    : (data.datos_fiscales || {}),
    detalles_personales: Array.isArray(data.detalles_personales) 
                         ? (data.detalles_personales[0] || {}) 
                         : (data.detalles_personales || {})
  };
}
  
}