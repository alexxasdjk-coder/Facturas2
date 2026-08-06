import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class HomeComponent {
  private router = inject(Router);
  private auth0Service = inject(AuthService);

  protected isMenuOpen = signal<boolean>(false);

  toggleMenu() { this.isMenuOpen.update(v => !v); }
  closeMenu() { this.isMenuOpen.set(false); }

  async logout() {
    this.closeMenu();
    try {
      this.auth0Service.logout({ 
        logoutParams: { 
          returnTo: window.location.origin 
        } 
      });
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  }
}