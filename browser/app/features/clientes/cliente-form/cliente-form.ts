import { Component, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClienteService } from '../../../core/services/cliente.service'; 
import {DetallesPersonales} from '../../../shared/interfaces/detalles-personales-interface';
import { DatosFiscales } from '../../../shared/interfaces/datos.fiscales.interface'; 
import { Persona } from '../../../shared/interfaces/persona.interface'; 
import { ClienteListComponent } from '../cliente-list/cliente-list'; 
import { ClienteDetailComponent } from '../cliente-detail/cliente-detail';

@Component({
  selector: 'app-cliente-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ClienteListComponent, ClienteDetailComponent],
  templateUrl: './cliente-form.html',
  styleUrl: './cliente-form.scss',
})
export class ClienteForm {
  private fb = inject(FormBuilder);
  private clienteService = inject(ClienteService);

  // Señal para controlar la vista actual
  protected currentView = signal<string>('registro');
  
  // Señal para almacenar el ID del cliente seleccionado para ver detalles
  protected selectedClientId = signal<string | null>(null);

  public changeView = output<string>();

  protected isSubmitting = signal<boolean>(false);
  protected errorMessage = signal<string | null>(null);
  protected successMessage = signal<string | null>(null);

  public form: FormGroup = this.fb.group({
    nombres: ['', [Validators.required, Validators.maxLength(100)]],
    apellido_paterno: ['', [Validators.required, Validators.maxLength(100)]],
    apellido_materno: ['', [Validators.maxLength(100)]],
    genero: [''],
    curp: ['', [Validators.required, Validators.minLength(18), Validators.maxLength(18)]],
    fecha_nacimiento: ['', [Validators.required]],
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    rfc: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(13)]],
    calle: ['', [Validators.required, Validators.maxLength(255)]],
    codigo_postal: ['', [Validators.required, Validators.maxLength(10)]]
  });

  // Método para cambiar de vista manualmente (botones del menú)
  onNavigate(view: string) {
    this.currentView.set(view);
    this.changeView.emit(view);
  }

  // Método que recibe el evento desde app-cliente-list
  onNavigateToDetail(id: string) {
    this.selectedClientId.set(id);
    this.currentView.set('detalle');
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const formValues = this.form.value;

    const personaInput: Omit<Persona, 'id_persona'> = {
      nombres: formValues.nombres,
      apellido_paterno: formValues.apellido_paterno,
      apellido_materno: formValues.apellido_materno || null,
      genero: formValues.genero || null,
      curp: formValues.curp ? formValues.curp.toUpperCase().trim() : null,
      fecha_nacimiento: formValues.fecha_nacimiento || null,
      correo: formValues.correo.toLowerCase().trim()
    };

    const fiscalInput: Omit<DatosFiscales, 'id_dato_fiscal' | 'id_cliente'> = {
      rfc: formValues.rfc.toUpperCase().trim()
    };

    const direccionInput: Omit<DetallesPersonales, 'id_detalle_personal' | 'id_cliente'> = {
      calle: formValues.calle,
      codigo_postal: formValues.codigo_postal
    };

    try {
      const resultado = await this.clienteService.registrarClienteFlujoCompleto(
        personaInput,
        fiscalInput,
        direccionInput
      );

      if (resultado.success) {
        this.successMessage.set(`${resultado.message} Código asignado: ${resultado.codigo_interno}`);
        this.form.reset(); 
      }
    } catch (error: any) {
      this.errorMessage.set(error.message || 'Ocurrió un error inesperado al registrar al cliente.');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}