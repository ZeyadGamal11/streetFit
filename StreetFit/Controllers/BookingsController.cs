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
    [Authorize]
    public class BookingsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IPaymentService _paymentService;

        public BookingsController(ApplicationDbContext context, IPaymentService paymentService)
        {
            _context = context;
            _paymentService = paymentService;
        }

        [HttpPost("create")]
        public async Task<IActionResult> CreateBooking([FromBody] BookingRequest model)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var trainer = await _context.Trainers.FindAsync(model.TrainerId);

            if (trainer == null)
                return NotFound("Trainer not found");

            var finalPrice = model.Price > 0 ? model.Price : (trainer.PricePerSession > 0 ? trainer.PricePerSession : 250m);

            // Create pending booking
            var booking = new Booking
            {
                UserId = userId!,
                TrainerId = model.TrainerId,
                SessionDateTime = model.SessionDateTime,
                Price = finalPrice,
                Status = "Pending"
            };

            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            // Process payment
            var paymentSuccess = await _paymentService.ProcessPaymentAsync(userId!, booking.Price, $"Booking for {model.SessionDateTime}", model.PaymentMethod);

            if (paymentSuccess)
            {
                booking.Status = "Paid";
                await _context.SaveChangesAsync();
                return Ok(new { 
                    message = "Booking confirmed and paid", 
                    bookingId = booking.BookingID,
                    status = booking.Status
                });
            }

            return BadRequest(new { message = "Payment failed" });
        }
        [HttpGet("my-bookings")]
        [Authorize(Roles = "User")]
        public async Task<ActionResult<IEnumerable<BookingResponseDTO>>> GetMyBookings()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            var bookings = await _context.Bookings
                .Include(b => b.Trainer)
                .Where(b => b.UserId == userId)
                .OrderBy(b => b.SessionDateTime)
                .Select(b => new BookingResponseDTO
                {
                    BookingId = b.BookingID,
                    SessionDateTime = b.SessionDateTime,
                    Status = b.Status,
                    Price = b.Price,
                    OtherPartyName = "Coach #" + b.TrainerId // In a real app, join with ApplicationUser
                })
                .ToListAsync();

            return Ok(bookings);
        }

        [HttpGet("trainer-bookings")]
        [Authorize(Roles = "Trainer")]
        public async Task<ActionResult<IEnumerable<BookingResponseDTO>>> GetTrainerBookings()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var trainer = await _context.Trainers.FirstOrDefaultAsync(t => t.UserId == userId);

            if (trainer == null) return NotFound("Trainer profile not found");

            var bookings = await _context.Bookings
                .Include(b => b.User)
                .Where(b => b.TrainerId == trainer.TrainerProfileID)
                .OrderBy(b => b.SessionDateTime)
                .Select(b => new BookingResponseDTO
                {
                    BookingId = b.BookingID,
                    SessionDateTime = b.SessionDateTime,
                    Status = b.Status,
                    Price = b.Price,
                    OtherPartyName = b.User!.FullName
                })
                .ToListAsync();

            return Ok(bookings);
        }
    }

    public class BookingRequest
    {
        public int TrainerId { get; set; }
        public DateTime SessionDateTime { get; set; }
        public string PaymentMethod { get; set; } = "Visa";
        public decimal Price { get; set; }
    }

    public class BookingResponseDTO
    {
        public int BookingId { get; set; }
        public DateTime SessionDateTime { get; set; }
        public string Status { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string OtherPartyName { get; set; } = string.Empty;
    }
}
