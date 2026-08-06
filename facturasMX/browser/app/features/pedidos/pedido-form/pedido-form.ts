import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { PedidosService } from '../../../core/services/pedido.service';
import { PedidoDetailComponent } from '../pedido-detail/pedido-detail';
import { PedidoListComponent } from '../pedido-list/pedido-list';

@Component({
  selector: 'app-pedido-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,PedidoListComponent,PedidoDetailComponent],
  templateUrl: './pedido-form.html',
  styleUrl: './pedido-form.scss'
})
export class PedidoFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private pedidosService = inject(PedidosService);

  // Estados reactivos mediante Signals
  protected pedidoForm!: FormGroup;
  protected clientes = signal<any[]>([]);
  protected productos = signal<any[]>([]);
  protected isLoading = signal<boolean>(true);
  protected isSaving = signal<boolean>(false);
  protected message = signal<{ type: 'success' | 'error', text: string } | null>(null);

  ngOnInit(): void {
    this.initForm();
    this.cargarCatalogos();
  }

  private initForm(): void {
    this.pedidoForm = this.fb.group({
      id_cliente: ['', Validators.required],
      folio_pedido: ['', [Validators.required, Validators.minLength(3)]],
      fecha_pedido: [this.getFechaLocalActual(), Validators.required],
      detalles: this.fb.array([], Validators.required)
    });
    // Agrega el primer renglón de producto por defecto
    this.agregarFilaProducto();
  }

  get detalles(): FormArray {
    return this.pedidoForm.get('detalles') as FormArray;
  }

  protected agregarFilaProducto(): void {
    const fila = this.fb.group({
      id_producto: ['', Validators.required],
      cantidad: [1, [Validators.required, Validators.min(1)]]
    });
    this.detalles.push(fila);
  }

  protected removerFilaProducto(index: number): void {
    if (this.detalles.length > 1) {
      this.detalles.removeAt(index);
    }
  }

  private async cargarCatalogos(): Promise<void> {
    try {
      this.isLoading.set(true);
      const catalogos = await this.pedidosService.obtenerCatalogosParaPedido();
      this.clientes.set(catalogos.clientes);
      this.productos.set(catalogos.productos);
    } catch (error: any) {
      console.error(error);
      this.message.set({ type: 'error', text: 'Error al conectar con la base de datos al cargar catálogos.' });
    } finally {
      this.isLoading.set(false);
    }
  }

  protected async guardarPedido(): Promise<void> {
    if (this.pedidoForm.invalid) {
      this.pedidoForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.message.set(null);
    const formValues = this.pedidoForm.value;

    try {
      await this.pedidosService.registrarPedido(
        Number(formValues.id_cliente),
        formValues.folio_pedido,
        formValues.fecha_pedido,
        formValues.detalles
      );

      this.message.set({ type: 'success', text: '¡El pedido y sus partidas se registraron correctamente!' });
      this.detalles.clear();
      this.initForm();
    } catch (error: any) {
      console.error(error);
      this.message.set({ type: 'error', text: error.message || 'Error al intentar procesar la transacción.' });
    } finally {
      this.isSaving.set(false);
    }
  }

  private getFechaLocalActual(): string {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  }



  protected currentView = signal<string>('registro');
protected selectedPedidoId = signal<string | null>(null);

onNavigate(view: string) {
  this.currentView.set(view);
}

onNavigateToDetail(id: number) {
  this.selectedPedidoId.set(id.toString()); // Convertimos a string para el signal del padre
  this.currentView.set('detalle');
}
}