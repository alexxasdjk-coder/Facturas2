import { Component, input, output, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-factura-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './factura-preview.html',
  styleUrls: ['./factura-preview.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FacturaPreviewComponent implements OnInit {
  // Mantenemos tu input original para los datos
  public previewData = input<any>(null);
  
  // Agregamos el input faltante que el formulario está buscando
  public facturaId = input<string>(''); 
  
  // Emite la confirmación para crear la factura
  public confirmCreate = output<void>();
  
  // Corregido: cambiamos 'cancel' por 'backToPage' para que coincida 
  // con lo que tu factura-form.html está buscando
  public backToPage = output<void>();

  protected onConfirm(): void {
    this.confirmCreate.emit();
  }

  ngOnInit() {
    console.log('Datos recibidos en el preview:', this.previewData());
  }

  protected onCancel(): void {
    this.backToPage.emit();
  }

  // NUEVO: Normalizador de datos para que siempre sean un arreglo (arregla el problema de los múltiples productos)
  protected get detalles(): any[] {
    const data = this.previewData();
    if (!data) return [];
    
    // Buscamos los detalles en las rutas posibles donde Supabase los entrega
    const rawDetalles = data.pedidos?.detalles_pedidos || data.detalles_pedidos || [];
    
    // Si es un objeto único (no array), lo convertimos en un arreglo de un solo elemento
    return Array.isArray(rawDetalles) ? rawDetalles : [rawDetalles];
  }
}