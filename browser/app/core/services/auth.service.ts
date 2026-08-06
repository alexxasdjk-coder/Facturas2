import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment'; 

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  /**
   *  Expone la instancia de Supabase de forma segura para otros servicios
   */
  public get supabaseClient(): SupabaseClient {
    return this.supabase;
  }

  /**
   * Inicio de sesión con correo y contraseña
   */
  async signIn(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   *  Obtiene la sesión actual de forma asíncrona
   */
  async getSession() {
    return await this.supabase.auth.getSession();
  }

  /**
   * Destruye la sesión actual
   * Se añade redirección forzada para limpiar el historial y prevenir navegación hacia atrás
   */
  async signOut() {
    const { error } = await this.supabase.auth.signOut();
    if (error) {
      throw error;
    }
    
    // Al cerrar sesión, forzamos la recarga al login para limpiar cualquier 
    // estado remanente en memoria y evitar el uso del botón "Atrás"
    window.location.href = '/login';
  }
  async resetPassword(email: string) {
  // Nota: Asegúrate de configurar la URL de redirección en el dashboard de Supabase
  // (Authentication -> URL Configuration -> Site URL / Redirect URLs)
  const { data, error } = await this.supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/update-password`,
  });

  if (error) {
    throw error;
  }
  return data;
}

}