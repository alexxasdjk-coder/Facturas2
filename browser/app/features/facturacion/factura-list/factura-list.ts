import { Component, OnInit, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FacturasService } from '../../../core/services/factura.service';
import { Factura } from '../../../shared/interfaces/factura.interface';

@Component({
  selector: 'app-factura-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './factura-list.html',
  styleUrls: ['./factura-list.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush // Mejora rendimiento
})
export class FacturaListComponent implements OnInit {
  // Estados reactivos con Signals
  protected facturas = signal<Factura[]>([]);
  protected loading = signal<boolean>(false);
  protected error = signal<string | null>(null);

  constructor(private facturasService: FacturasService) {}

  async ngOnInit() {
    await this.cargarFacturas();
  }

  async cargarFacturas() {
    this.loading.set(true);
    this.error.set(null);
    
    try {
      const datos = await this.facturasService.obtenerTodasLasFacturas();
      // Limitamos a los últimos 20 para evitar sobrecarga de renderizado
      this.facturas.set(datos.slice(0, 20));
    } catch (err) {
      this.error.set('No se pudieron cargar las facturas.');
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  public selectFactura = output<string>();

protected verDetalles(id: number): void {
  // Emitimos el ID numérico
  this.selectFactura.emit(id.toString());
}
}