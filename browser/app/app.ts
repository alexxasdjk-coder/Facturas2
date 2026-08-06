import { Component, inject, signal, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router'; 
import { Location } from '@angular/common';
import { Auth } from './core/services/auth.service';
import { AuthService } from '@auth0/auth0-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  // Volvemos a incluir RouterLink y RouterLinkActive para que funcionen en el HTML
  imports: [RouterOutlet], 
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private router = inject(Router);
  private location = inject(Location);
  private authService = inject(Auth);
  private auth0Service = inject(AuthService);

  // Señal para controlar la apertura del menú en dispositivos móviles
  protected isMenuOpen = signal<boolean>(false);
  private routeTrigger = signal(0);

  constructor() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.routeTrigger.update(n => n + 1);
      }
    });
  }

  isLoginPage = computed(() => {
    this.routeTrigger();
    const path = this.location.path(); 
    // He añadido '/registro' para cubrir tu necesidad de autenticación completa
    return path === '' || path === '/' || path.includes('/login') || path.includes('/registro');
  });

  toggleMenu() {
    this.isMenuOpen.update(v => !v);
  }

  closeMenu() {
    this.isMenuOpen.set(false);
  }

  async logout() {
    this.closeMenu();
    try {
      await this.authService.signOut(); 
    } catch (error) {
      console.error(error);
    } finally {
      // Auth0 limpiará la sesión global y redirigirá al origen de la app (disparando el Auth0 Universal Login si se intenta entrar de nuevo)
      this.auth0Service.logout({ 
        logoutParams: { 
          returnTo: window.location.origin 
        } 
      });
    }
  }
}