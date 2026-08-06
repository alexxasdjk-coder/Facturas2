import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, jest } from '@jest/globals'; // 👈 Asegúrate de importar jest
import { Auth } from './auth';

// 1. Simulamos por completo la librería de Supabase antes de configurar el módulo
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    auth: {
      signInWithPassword: jest.fn(() => Promise.resolve({ data: { user: {} }, error: null })),
      signUp: jest.fn(() => Promise.resolve({ data: { user: {} }, error: null }))
    }
  }))
}));

describe('Auth', () => {
  let service: Auth;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [Auth] // Aseguramos que el proveedor esté registrado
    });
    service = TestBed.inject(Auth);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});