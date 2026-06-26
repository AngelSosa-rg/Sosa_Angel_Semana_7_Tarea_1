using Backend.Models;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FacturasController : ControllerBase
    {
        private static List<Factura> facturas = new List<Factura>();

        [HttpGet]
        public ActionResult<List<Factura>> ObtenerFacturas()
        {
            return Ok(facturas);
        }

        [HttpPost]
        public ActionResult<Factura> CrearFactura(Factura factura)
        {
            factura.Id = facturas.Count + 1;
            factura.Fecha = DateTime.Now;

            factura.Subtotal = factura.Detalles.Sum(d => d.Cantidad * d.PrecioUnitario);

            if (factura.DescuentoPorcentaje < 0)
            {
                factura.DescuentoPorcentaje = 0;
            }

            if (factura.DescuentoPorcentaje > 100)
            {
                factura.DescuentoPorcentaje = 100;
            }

            factura.DescuentoValor = factura.Subtotal * factura.DescuentoPorcentaje / 100;

            decimal baseImponible = factura.Subtotal - factura.DescuentoValor;

            factura.Iva = baseImponible * 0.15m;
            factura.Total = baseImponible + factura.Iva;

            facturas.Add(factura);

            return Ok(factura);
        }
    }
}