import { Component, inject, signal, input, effect, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PedidosService } from '../../../core/services/pedido.service';

@Component({
  selector: 'app-pedido-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pedido-detail.html',
  styleUrl: './pedido-detail.scss'
})
export class PedidoDetailComponent {
  private pedidosService = inject(PedidosService);

  // Unificamos en un solo input requerido de tipo number
  public idPedido = input.required<number>();
  public backToPage = output<string>();

  protected pedido = signal<any | null>(null);
  protected isLoading = signal<boolean>(false);
  protected errorMessage = signal<string | null>(null);

  constructor() {
    effect(() => {
      const id = this.idPedido();
      if (id) {
        this.cargarDetalle(id);
      }
    });
  }

  private async cargarDetalle(id: number): Promise<void> {
    try {
      this.isLoading.set(true);
      this.errorMessage.set(null);
      const data = await this.pedidosService.obtenerDetallePedido(id);
      this.pedido.set(data);
    } catch (error: any) {
      this.errorMessage.set('No se pudo recuperar la información.');
      this.pedido.set(null);
    } finally {
      this.isLoading.set(false);
    }
  }

  protected calcularTotal(): number {
    const datosPedido = this.pedido();
    if (!datosPedido || !datosPedido.detalles_pedidos) return 0;
    return datosPedido.detalles_pedidos.reduce((acc: number, item: any) => {
      return acc + ((item.productos?.precio_base || 0) * item.cantidad);
    }, 0);
  }

  goBack() {
    this.backToPage.emit('lista');
  }
  // ... imports
protected imprimirDetalle(): void {
  window.print();
}
}