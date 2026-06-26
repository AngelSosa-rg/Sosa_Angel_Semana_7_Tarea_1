namespace Backend.Models
{
    public class Factura
    {
        public int Id { get; set; }

        public string Cliente { get; set; } = string.Empty;

        public string Cedula { get; set; } = string.Empty;

        public string Correo { get; set; } = string.Empty;

        public string Direccion { get; set; } = string.Empty;

        public string FormaPago { get; set; } = string.Empty;

        public string Estado { get; set; } = string.Empty;

        public string Observaciones { get; set; } = string.Empty;

        public DateTime Fecha { get; set; }

        public List<DetalleFactura> Detalles { get; set; } = new List<DetalleFactura>();

        public decimal Subtotal { get; set; }

        public decimal DescuentoPorcentaje { get; set; }

        public decimal DescuentoValor { get; set; }

        public decimal Iva { get; set; }

        public decimal Total { get; set; }
    }
}