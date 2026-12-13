using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StreetFit.Data;
using StreetFit.Models;
using StreetFit.Services;
using System.Security.Claims;

namespace StreetFit.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StoreController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IPaymentService _paymentService;

        public StoreController(ApplicationDbContext context, IPaymentService paymentService)
        {
            _context = context;
            _paymentService = paymentService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<StoreProduct>>> GetProducts()
        {
            return await _context.Products.ToListAsync();
        }

        [HttpPost]
        public async Task<IActionResult> AddProduct([FromBody] StoreProduct product)
        {
            _context.Products.Add(product);
            await _context.SaveChangesAsync();
            return Ok(product);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound("Product not found");

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Product deleted" });
        }

        [HttpPost("purchase")]
        [Authorize]
        public async Task<IActionResult> PurchaseProduct([FromBody] PurchaseRequest request)
        {
            var product = await _context.Products.FindAsync(request.ProductId);
            if (product == null) return NotFound("Product not found");

            if (product.Stock < request.Quantity)
                return BadRequest("Not enough stock");

            var userId = User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier);
            var totalAmount = product.SellingPrice * request.Quantity;

            var paymentSuccess = await _paymentService.ProcessPaymentAsync(userId!, totalAmount, $"Purchase of {product.Name}", request.PaymentMethod);

            if (paymentSuccess)
            {
                product.Stock -= request.Quantity;

                var order = new Order
                {
                    UserId = userId!,
                    Status = "Paid",
                    OrderDate = DateTime.UtcNow,
                    ShippingAddress = request.ShippingAddress,
                    OrderItems = new List<OrderItem>
                    {
                        new OrderItem
                        {
                            ProductId = product.StoreProductID,
                            Quantity = request.Quantity,
                            UnitPrice = product.SellingPrice
                        }
                    }
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();
                return Ok(new { message = "Purchase successful", orderId = order.OrderID });
            }

            return BadRequest("Payment failed");
        }

        [HttpGet("my-orders")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<OrderResponseDTO>>> GetMyOrders()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new OrderResponseDTO
                {
                    OrderID = o.OrderID,
                    OrderDate = o.OrderDate,
                    Status = o.Status,
                    TotalAmount = o.OrderItems.Sum(oi => oi.UnitPrice * oi.Quantity),
                    ProductName = o.OrderItems.FirstOrDefault()!.Product!.Name,
                    ShippingAddress = o.ShippingAddress
                })
                .ToListAsync();

            return Ok(orders);
        }

        [HttpGet("all-orders")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<OrderResponseDTO>>> GetAllOrders()
        {
            var orders = await _context.Orders
                .Include(o => o.User)
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new OrderResponseDTO
                {
                    OrderID = o.OrderID,
                    OrderDate = o.OrderDate,
                    Status = o.Status,
                    TotalAmount = o.OrderItems.Sum(oi => oi.UnitPrice * oi.Quantity),
                    ProductName = o.OrderItems.FirstOrDefault()!.Product!.Name,
                    ShippingAddress = o.ShippingAddress,
                    CustomerName = o.User != null ? o.User.FullName : "Unknown",
                    CustomerEmail = o.User != null ? o.User.Email : "Unknown"
                })
                .ToListAsync();

            return Ok(orders);
        }

        [HttpPut("orders/{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] OrderStatusUpdateDTO dto)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null) return NotFound("Order not found");
            order.Status = dto.Status;
            await _context.SaveChangesAsync();
            return Ok(new { message = "Order status updated successfully." });
        }
    }

    public class PurchaseRequest
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
        public string PaymentMethod { get; set; } = "Visa";
        public string? ShippingAddress { get; set; }
    }

    public class OrderResponseDTO
    {
        public int OrderID { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string? ShippingAddress { get; set; }
        public string? CustomerName { get; set; }
        public string? CustomerEmail { get; set; }
    }

    public class OrderStatusUpdateDTO
    {
        public string Status { get; set; } = string.Empty;
    }
}
