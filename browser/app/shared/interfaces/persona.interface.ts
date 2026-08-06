export interface Persona {
  id_persona: number;          // Opcional (?) porque al registrar es autogenerado por el SERIAL de Supabase
  nombres: string;              // VARCHAR(100) NOT NULL
  apellido_paterno: string;     // VARCHAR(100) NOT NULL
  apellido_materno: string | null; // VARCHAR(100) Puede ser nulo
  genero: string | null;        // VARCHAR(20) Puede ser nulo
  curp: string | null;          // VARCHAR(18) UNIQUE Puede ser nulo (según el script SQL)
  fecha_nacimiento: string | null; // DATE (Representado como string YYYY-MM-DD en JS/TS) o null
  correo: string;               // VARCHAR(150) UNIQUE NOT NULL
}