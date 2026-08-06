// app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from '../app/core/services/guards/auth.guard';

export const routes: Routes = [
  // 1. Ruta raíz que carga el Home y sus hijos (protegida por el authGuard de Auth0)
  {
    path: '', 
    canActivate: [authGuard], 
    loadComponent: () => import('./features/home/home').then(m => m.HomeComponent),
    children: [
      { 
        path: 'dashboard', 
        loadComponent: () => import('./features/dashboard/dashboard').then(m => m.DashboardComponent) 
      },
      { 
        path: 'clientes', 
        loadComponent: () => import('./features/clientes/cliente-form/cliente-form').then(m => m.ClienteForm) 
      },
      { 
        path: 'facturacion', 
        loadComponent: () => import('./features/facturacion/factura-form/factura-form').then(m => m.FacturaFormComponent) 
      },
      { 
        path: 'facturacionpreview', 
        loadComponent: () => import('./features/facturacion/factura-preview/factura-preview').then(m => m.FacturaPreviewComponent) 
      },
      { 
        path: 'pedidos', 
        loadComponent: () => import('./features/pedidos/pedido-form/pedido-form').then(m => m.PedidoFormComponent) 
      },
      {
        path: '',
        redirectTo: 'dashboard', 
        pathMatch: 'full'
      }
    ]
  },
  
  // 2. Cualquier ruta inválida redirige a la raíz para activar el flujo de login de Auth0
  { path: '**', redirectTo: '' }
];