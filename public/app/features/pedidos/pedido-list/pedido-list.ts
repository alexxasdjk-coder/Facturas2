import { Component, inject, signal, OnInit, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PedidosService } from '../../../core/services/pedido.service';

@Component({
  selector: 'app-pedido-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pedido-list.html',
  styleUrl: './pedido-list.scss'
})
export class PedidoListComponent implements OnInit {
  private pedidosService = inject(PedidosService);

  // Mantenemos una sola salida para consistencia
  public selectPedido = output<number>();

  protected listaPedidos = signal<any[]>([]);
  protected isLoading = signal<boolean>(true);
  protected errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.cargarPedidos();
  }

  public async cargarPedidos(): Promise<void> {
    try {
      this.isLoading.set(true);
      this.errorMessage.set(null);
      
      const datos = await this.pedidosService.obtenerTodosLosPedidos();
      
      // Aplicamos slice para asegurar que no exceda los 20 elementos
      this.listaPedidos.set(datos.slice(0, 10));
      
    } catch (error: any) {
      console.error(error);
      this.errorMessage.set('No se pudieron recuperar los pedidos.');
    } finally {
      this.isLoading.set(false);
    }
  }

  protected verDetalles(id: number): void {
    this.selectPedido.emit(id);
  }
}