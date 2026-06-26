namespace Backend.Models
{
    public class DetalleFactura
    {
        public string Producto { get; set; } = string.Empty;

        public int Cantidad { get; set; }

        public decimal PrecioUnitario { get; set; }
    }
}