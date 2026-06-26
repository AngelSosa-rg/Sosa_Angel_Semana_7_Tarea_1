import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import jsPDF from 'jspdf';

interface DetalleFactura {
  producto: string;
  cantidad: number;
  precioUnitario: number;
}

interface Factura {
  id?: number;
  cliente: string;
  cedula: string;
  correo: string;
  direccion: string;
  formaPago: string;
  estado: string;
  observaciones: string;
  detalles: DetalleFactura[];
  fecha?: string;
  subtotal?: number;
  descuentoPorcentaje: number;
  descuentoValor?: number;
  iva?: number;
  total?: number;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  apiUrl = 'http://localhost:5080/api/facturas';

  formasPago: string[] = ['Efectivo', 'Transferencia', 'Tarjeta', 'Crédito'];
  estadosFactura: string[] = ['Pagada', 'Pendiente', 'Anulada'];

  factura: Factura = {
    cliente: '',
    cedula: '',
    correo: '',
    direccion: '',
    formaPago: 'Efectivo',
    estado: 'Pagada',
    observaciones: '',
    descuentoPorcentaje: 0,
    detalles: [
      {
        producto: '',
        cantidad: 1,
        precioUnitario: 0
      }
    ]
  };

  facturaGenerada: Factura | null = null;

  constructor(private http: HttpClient) {}

  agregarProducto() {
    this.factura.detalles.push({
      producto: '',
      cantidad: 1,
      precioUnitario: 0
    });
  }

  eliminarProducto(index: number) {
    this.factura.detalles.splice(index, 1);
  }

  validarFactura(): boolean {
    if (!this.factura.cliente.trim()) {
      alert('Ingrese el nombre del cliente.');
      return false;
    }

    if (!this.factura.cedula.trim()) {
      alert('Ingrese la cédula o RUC.');
      return false;
    }

    if (!this.factura.direccion.trim()) {
      alert('Ingrese la dirección del cliente.');
      return false;
    }

    for (let i = 0; i < this.factura.detalles.length; i++) {
      const item = this.factura.detalles[i];

      if (!item.producto.trim()) {
        alert(`Ingrese el nombre del producto en la fila ${i + 1}.`);
        return false;
      }

      if (item.cantidad <= 0) {
        alert(`La cantidad del producto ${item.producto} debe ser mayor a 0.`);
        return false;
      }

      if (item.precioUnitario <= 0) {
        alert(`El precio del producto ${item.producto} debe ser mayor a 0.`);
        return false;
      }
    }

    if (this.factura.descuentoPorcentaje < 0 || this.factura.descuentoPorcentaje > 100) {
      alert('El descuento debe estar entre 0 y 100.');
      return false;
    }

    return true;
  }

  guardarFactura() {
    if (!this.validarFactura()) {
      return;
    }

    this.http.post<Factura>(this.apiUrl, this.factura).subscribe({
      next: (respuesta) => {
        this.facturaGenerada = respuesta;
        alert('Factura guardada correctamente.');
      },
      error: (error) => {
        console.error(error);
        alert('Error al conectar con el backend.');
      }
    });
  }

  generarReportePDF() {
    if (!this.facturaGenerada) {
      alert('Primero debe guardar la factura.');
      return;
    }

    const factura = this.facturaGenerada;
    const doc = new jsPDF();

    const money = (valor: number | undefined) => {
      return `$${(valor ?? 0).toFixed(2)}`;
    };

    // ENCABEZADO DE EMPRESA
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('COMERCIAL SOSA', 20, 22);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('RUC: 1765467876001', 20, 31);
    doc.text('Dirección: Santo Domingo, Ecuador', 20, 38);
    doc.text('Teléfono: 0990100950', 20, 45);
    doc.text('Correo: comercial@sosa.com', 20, 52);

    // TÍTULO DEL REPORTE
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('REPORTE DE FACTURA', 125, 28);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Factura N°: ${factura.id}`, 125, 39);
    doc.text(`Fecha: ${new Date(factura.fecha || '').toLocaleDateString()}`, 125, 46);
    doc.text(`Estado: ${factura.estado}`, 125, 53);

    doc.setDrawColor(29, 53, 87);
    doc.setLineWidth(0.6);
    doc.line(20, 62, 190, 62);

    // DATOS DEL CLIENTE
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Datos del cliente', 20, 75);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    doc.text(`Cliente: ${factura.cliente}`, 20, 86);
    doc.text(`Cédula/RUC: ${factura.cedula}`, 110, 86);

    doc.text(`Correo: ${factura.correo || 'No registrado'}`, 20, 95);
    doc.text(`Dirección: ${factura.direccion}`, 110, 95);

    doc.text(`Forma de pago: ${factura.formaPago}`, 20, 104);

    doc.setDrawColor(210, 215, 222);
    doc.line(20, 113, 190, 113);

    // TABLA DE PRODUCTOS
    let y = 125;

    doc.setFillColor(29, 53, 87);
    doc.rect(20, y, 170, 10, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Producto', 23, y + 7);
    doc.text('Cantidad', 88, y + 7);
    doc.text('Precio Unitario', 120, y + 7);
    doc.text('Total', 165, y + 7);

    y += 16;

    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');

    factura.detalles.forEach((item, index) => {
      const totalLinea = item.cantidad * item.precioUnitario;

      if (y > 245) {
        doc.addPage();
        y = 25;

        doc.setFillColor(29, 53, 87);
        doc.rect(20, y, 170, 10, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.text('Producto', 23, y + 7);
        doc.text('Cantidad', 88, y + 7);
        doc.text('Precio Unitario', 120, y + 7);
        doc.text('Total', 165, y + 7);

        y += 16;

        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'normal');
      }

      if (index % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(20, y - 6, 170, 10, 'F');
      }

      doc.text(item.producto, 23, y);
      doc.text(item.cantidad.toString(), 92, y);
      doc.text(money(item.precioUnitario), 122, y);
      doc.text(money(totalLinea), 166, y);

      doc.setDrawColor(225, 231, 239);
      doc.line(20, y + 4, 190, y + 4);

      y += 11;
    });

    // CAJA DE TOTALES
    y += 8;

    if (y > 230) {
      doc.addPage();
      y = 30;
    }

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(210, 215, 222);
    doc.roundedRect(112, y, 78, 42, 3, 3, 'FD');

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Subtotal:', 118, y + 10);
    doc.text(`Descuento ${factura.descuentoPorcentaje}%:`, 118, y + 18);
    doc.text('IVA 15%:', 118, y + 26);

    doc.setFont('helvetica', 'normal');
    doc.text(money(factura.subtotal), 165, y + 10);
    doc.text(money(factura.descuentoValor), 165, y + 18);
    doc.text(money(factura.iva), 165, y + 26);

    doc.setDrawColor(210, 215, 222);
    doc.line(118, y + 31, 184, y + 31);

    doc.setTextColor(25, 135, 84);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Total:', 118, y + 39);
    doc.text(money(factura.total), 165, y + 39);

    doc.setTextColor(0, 0, 0);

    // OBSERVACIONES
    y += 58;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Observaciones:', 20, y);

    doc.setFont('helvetica', 'normal');
    doc.text(factura.observaciones || 'Sin observaciones.', 48, y);

    // PIE DEL REPORTE
    doc.setFontSize(9);
    doc.setTextColor(90, 90, 90);
    doc.text('Reporte de factura digital.', 20, 285);

    doc.save(`Factura_${factura.id}.pdf`);
  }

  imprimirFactura() {
    if (!this.facturaGenerada) {
      alert('Primero debe guardar la factura.');
      return;
    }

    window.print();
  }

  limpiarFormulario() {
    this.factura = {
      cliente: '',
      cedula: '',
      correo: '',
      direccion: '',
      formaPago: 'Efectivo',
      estado: 'Pagada',
      observaciones: '',
      descuentoPorcentaje: 0,
      detalles: [
        {
          producto: '',
          cantidad: 1,
          precioUnitario: 0
        }
      ]
    };

    this.facturaGenerada = null;
  }
}