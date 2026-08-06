import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TipoFacturacion } from '../../../shared/interfaces/tipos.facturacion';
import { FacturasService } from '../../../core/services/factura.service';
import { FacturaListComponent } from '../factura-list/factura-list';
import { FacturaPreviewComponent } from '../factura-preview/factura-preview';

@Component({
  selector: 'app-factura-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FacturaListComponent, FacturaPreviewComponent],
  templateUrl: './factura-form.html',
  styleUrls: ['./factura-form.scss']
})
export class FacturaFormComponent implements OnInit {
  facturaForm: FormGroup;
  pedidosPendientes: any[] = [];
  tiposFacturacion: TipoFacturacion[] = [];
  loading = false;

  protected currentView = signal<string>('registro');
  protected selectedFacturaId = signal<string | null>(null);
  protected facturaDataParaPreview = signal<any>(null);

  constructor(private fb: FormBuilder, private facturasService: FacturasService) {
    this.facturaForm = this.fb.group({
      id_pedido: ['', Validators.required],
      id_tipo_facturacion: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    // Precarga silenciosa en segundo plano al montar el componente
    this.cargarCatalogos(false);
  }

  async cargarCatalogos(forzar: boolean = false): Promise<void> {
    // Solo mostramos indicador de carga si no hay datos previos para evitar parpadeos
    if (this.pedidosPendientes.length === 0) {
      this.loading = true;
    }

    try {
      const data = await this.facturasService.obtenerDatosParaFormulario(forzar);
      this.pedidosPendientes = data.pedidosPendientes;
      this.tiposFacturacion = data.tiposFacturacion;
    } catch (error) {
      console.error('Error cargando catálogos:', error);
    } finally {
      this.loading = false;
    }
  }

  onNavigate(view: string = 'registro'): void {
    this.currentView.set(view);
    if (view === 'registro') {
      // Refresca de forma inteligente asegurando datos frescos
      this.cargarCatalogos(true);
    }
  }

  async onNavigateToDetail(id: string): Promise<void> {
    this.loading = true;
    try {
      const data = await this.facturasService.obtenerDetalleFactura(Number(id));
      this.facturaDataParaPreview.set(data);
      this.selectedFacturaId.set(id);
      this.currentView.set('detalle');
    } catch (error) {
      console.error('Error al cargar detalle:', error);
    } finally {
      this.loading = false;
    }
  }
  
  async onSubmit(): Promise<void> {
    if (this.facturaForm.valid) {
      this.loading = true;
      try {
        await this.facturasService.registrarFactura(this.facturaForm.value);
        alert('Factura creada correctamente');
        this.facturaForm.reset();
        this.onNavigate('lista');
      } catch (error) {
        console.error('Error al guardar:', error);
      } finally {
        this.loading = false;
      }
    }
  }
}