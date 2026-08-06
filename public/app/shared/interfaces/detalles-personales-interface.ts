export interface DetallesPersonales {
  id_detalle_personal: number; // SERIAL PRIMARY KEY (Autoincremental en Supabase)
  id_cliente: number;          // INT UNIQUE NOT NULL (Llave foránea hacia tu tabla clientes)
  calle: string;               // VARCHAR(255) NOT NULL
  codigo_postal: string;       // VARCHAR(10) NOT NULL
}