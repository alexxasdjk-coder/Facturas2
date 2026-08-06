import { Component, inject, OnInit, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClienteService } from '../../../core/services/cliente.service';

@Component({
  selector: 'app-cliente-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cliente-list.html',
  styleUrl: './cliente-list.scss',
})
export class ClienteListComponent implements OnInit {
  private clienteService = inject(ClienteService);
  
  protected clientes = signal<any[]>([]);
  protected isLoading = signal<boolean>(false);
  
  // Output para comunicar el ID al padre
  public selectCliente = output<string>();

  async ngOnInit(): Promise<void> {
    await this.cargarClientes();
  }

  private async cargarClientes(): Promise<void> {
    this.isLoading.set(true);
    try {
      const data = await this.clienteService.obtenerTodosLosClientes();
      this.clientes.set(data);
    } catch (error) {
      console.error('Error al cargar clientes', error);
    } finally {
      this.isLoading.set(false);
    }
  }

  // Método invocado desde el HTML
  protected verDetalles(id: string): void {
    this.selectCliente.emit(id);
  }
}