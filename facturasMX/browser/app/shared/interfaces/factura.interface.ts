export interface Factura {
  id_facturacion: number;
  id_pedido: number;
  id_tipo_facturacion: number;
  uuid_sat: string | null;
  fecha_timbrado: Date | null;
  estatus_sat: string;
  
  // Ajuste: Supabase devuelve la relación como un array o un objeto 
  // dependiendo de la configuración de la Foreign Key. 
  // Usaremos 'any' o un tipo ajustado para evitar el conflicto.
  pedidos?: any; 
}