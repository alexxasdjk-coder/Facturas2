import { Factura } from './factura.interface';

export interface FacturaDetalle extends Factura {
  pedidos: {
    folio_pedido: string;
    fecha_pedido: Date;
    clientes: {
      codigo_interno: string;
      personas: {
        nombres: string;
        apellido_paterno: string;
        apellido_materno: string;
        correo: string;
      };
      datos_fiscales: {
        rfc: string;
      };
    };
    detalles_pedidos: Array<{
      id_detalle_pedido?: number; // Agregado opcional para el track del @for
      cantidad: number;
      productos: {
        nombre: string;
        precio_base: number;
      };
    }>;
  };
  tipos_facturacion: {
    id_tipo_facturacion: number;
    clave_tipo: string;
    descripcion: string;
  };
}