import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/dashboard.service';
import { FacturasService } from '../../core/services/factura.service';
import { Factura } from '../../shared/interfaces/factura.interface';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, BaseChartDirective],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class DashboardComponent implements OnInit {
  // Signals principales de datos y estado
  facturas = signal<Factura[]>([]);
  cargando = signal<boolean>(true);
  errorMsg = signal<string>('');

  // Signal para controlar la factura seleccionada y su detalle en pantalla
  facturaSeleccionada = signal<any | null>(null);
  cargandoDetalle = signal<boolean>(false);

  // KPIs Computados reactivos
  totalRegistros = computed(() => this.facturas().length);
  
  totalTimbradas = computed(() => 
    this.facturas().filter(f => f.estatus_sat === 'Timbrada').length
  );
  
  totalPendientes = computed(() => 
    this.facturas().filter(f => f.estatus_sat === 'Pendiente').length
  );

  totalCanceladas = computed(() => 
    this.facturas().filter(f => f.estatus_sat === 'Cancelada').length
  );

  // Configuración Chart 1: Dona (Estatus Fiscal)
  public pieChartType: ChartType = 'doughnut';
  public pieChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' }
    }
  };
  public pieChartData = computed<ChartConfiguration['data']>(() => ({
    labels: ['Timbradas', 'Pendientes', 'Canceladas'],
    datasets: [{
      data: [this.totalTimbradas(), this.totalPendientes(), this.totalCanceladas()],
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444']
    }]
  }));

  // Configuración Chart 2: Barras (Volumen Comparativo)
  public barChartType: ChartType = 'bar';
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: { beginAtZero: true, ticks: { precision: 0 } }
    }
  };
  public barChartData = computed<ChartConfiguration['data']>(() => ({
    labels: ['Timbradas', 'Pendientes', 'Canceladas'],
    datasets: [{
      data: [this.totalTimbradas(), this.totalPendientes(), this.totalCanceladas()],
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
      borderRadius: 6
    }]
  }));

  constructor(
    private dashboardService: DashboardService,
    private facturasService: FacturasService
  ) {}

  ngOnInit(): void {
    this.cargarDatosDashboard();
  }

  async cargarDatosDashboard(): Promise<void> {
    this.cargando.set(true);
    this.errorMsg.set('');
    try {
      const data = await this.dashboardService.obtenerTodasLasFacturas();
      this.facturas.set(data);
    } catch (error: any) {
      console.error('Error al cargar datos del dashboard:', error);
      this.errorMsg.set('No se pudieron sincronizar los datos de facturación con Supabase.');
    } finally {
      this.cargando.set(false);
    }
  }

  // Método para obtener y mostrar el detalle profundo de la factura seleccionada
  async verDetalleFactura(idFacturacion: number, event: Event): Promise<void> {
    event.preventDefault();
    this.cargandoDetalle.set(true);
    try {
      const detalle = await this.facturasService.obtenerDetalleFactura(idFacturacion);
      this.facturaSeleccionada.set(detalle);
    } catch (error) {
      console.error('Error al obtener el detalle de la factura:', error);
      this.errorMsg.set('No se pudo cargar el detalle completo de la factura.');
    } finally {
      this.cargandoDetalle.set(false);
    }
  }

  // Método para cerrar la vista de detalle y regresar a la tabla principal
  cerrarDetalle(): void {
    this.facturaSeleccionada.set(null);
  }

  // Función auxiliar segura para validar arreglos desde las plantillas HTML
  protected isArray(value: any): boolean {
    return Array.isArray(value);
  }
}