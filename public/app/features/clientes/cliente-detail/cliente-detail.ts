import { Component, inject, input, signal, OnInit, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClienteService } from '../../../core/services/cliente.service';

@Component({
  selector: 'app-cliente-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cliente-detail.html',
  styleUrl: './cliente-detail.scss',
})
export class ClienteDetailComponent implements OnInit {
  // Recibimos el ID del cliente que queremos ver
  public clienteId = input.required<string>();
  
  // Output para avisar al componente padre que queremos volver a la lista
  public backToPage = output<string>(); 
  
  private clienteService = inject(ClienteService);
  
  protected cliente = signal<any | null>(null);
  protected isLoading = signal<boolean>(true);
  protected errorMessage = signal<string | null>(null);

  async ngOnInit() {
    await this.cargarDetalle();
  }

  // Método para manejar la navegación de regreso
  goBack() {
    this.backToPage.emit('lista');
  }

  async cargarDetalle() {
    this.isLoading.set(true);
    try {
      // Llamamos al servicio para obtener los datos específicos
      const data = await this.clienteService.obtenerClientePorId(this.clienteId());
      this.cliente.set(data);
    } catch (error) {
      this.errorMessage.set('No se pudo cargar la información del cliente.');
    } finally {
      this.isLoading.set(false);
    }
  }
}