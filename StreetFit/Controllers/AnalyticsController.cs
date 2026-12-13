using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StreetFit.Data;
using System.Security.Claims;

namespace StreetFit.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AnalyticsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AnalyticsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("admin")]
        [Authorize]
        public async Task<IActionResult> GetAdminAnalytics()
        {
            // Group by Month for the current year
            var currentYear = DateTime.Now.Year;

            // Store Revenue
            var storeOrders = await _context.Orders
                .Include(o => o.OrderItems)
                .Where(o => (o.Status == "Paid" || o.Status == "Delivered") && o.OrderDate.Year == currentYear)
                .Select(o => new { o.OrderDate.Month, Total = o.OrderItems.Sum(oi => (decimal?)(oi.UnitPrice * oi.Quantity)) ?? 0m })
                .GroupBy(o => o.Month)
                .Select(g => new { Month = g.Key, Total = g.Sum(x => (decimal?)x.Total) ?? 0m })
                .ToListAsync();

            // Session Commission (Assuming admin takes 10% of bookings, or just total booking revenue)
            var bookings = await _context.Bookings
                .Where(b => (b.Status == "Paid" || b.Status == "Confirmed") && b.SessionDateTime.Year == currentYear)
                .GroupBy(b => b.SessionDateTime.Month)
                .Select(g => new { Month = g.Key, Total = g.Sum(b => (decimal?)b.Price) ?? 0m }) // Representing commission or total
                .ToListAsync();

            // Subscription Revenue
            var subscriptions = await _context.Subscriptions
                .Where(s => s.IsActive && s.EndDate.Year == currentYear)
                .GroupBy(s => s.EndDate.Month)
                .Select(g => new { Month = g.Key, Total = g.Count() * 500m })
                .ToListAsync();

            var chartData = new List<object>();
            var months = new[] { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" };

            for (int i = 1; i <= 12; i++)
            {
                chartData.Add(new
                {
                    name = months[i - 1],
                    store = storeOrders.FirstOrDefault(x => x.Month == i)?.Total ?? 0,
                    commission = bookings.FirstOrDefault(x => x.Month == i)?.Total ?? 0,
                    subscription = subscriptions.FirstOrDefault(x => x.Month == i)?.Total ?? 0
                });
            }

            return Ok(chartData);
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetUserAnalytics(string userId)
        {
            var currentYear = DateTime.Now.Year;
            var months = new[] { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" };
            
            var sessions = await _context.Bookings
                .Where(b => b.UserId == userId && b.SessionDateTime.Year == currentYear)
                .GroupBy(b => b.SessionDateTime.Month)
                .Select(g => new { Month = g.Key, Count = g.Count() })
                .ToListAsync();

            var products = await _context.OrderItems
                .Include(oi => oi.Order)
                .Where(oi => oi.Order != null && oi.Order.UserId == userId && oi.Order.OrderDate.Year == currentYear)
                .GroupBy(oi => oi.Order!.OrderDate.Month)
                .Select(g => new { Month = g.Key, Count = g.Sum(oi => oi.Quantity) })
                .ToListAsync();

            var chartData = new List<object>();
            for (int i = 1; i <= 12; i++)
            {
                chartData.Add(new
                {
                    name = months[i - 1],
                    sessions = sessions.FirstOrDefault(x => x.Month == i)?.Count ?? 0,
                    products = products.FirstOrDefault(x => x.Month == i)?.Count ?? 0
                });
            }

            return Ok(chartData);
        }

        [HttpGet("trainer/me")]
        [Authorize(Roles = "Trainer")]
        public async Task<IActionResult> GetMyTrainerAnalytics()
        {
            var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var trainer = await _context.Trainers.FirstOrDefaultAsync(t => t.UserId == currentUserId);
            if (trainer == null) return NotFound();

            var currentYear = DateTime.Now.Year;
            var months = new[] { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" };
            
            var revenue = await _context.Bookings
                .Where(b => b.TrainerId == trainer.TrainerProfileID && (b.Status == "Paid" || b.Status == "Confirmed") && b.SessionDateTime.Year == currentYear)
                .GroupBy(b => b.SessionDateTime.Month)
                .Select(g => new { Month = g.Key, Total = g.Sum(b => (decimal?)b.Price) ?? 0m })
                .ToListAsync();

            var chartData = new List<object>();
            for (int i = 1; i <= 12; i++)
            {
                chartData.Add(new
                {
                    name = months[i - 1],
                    revenue = revenue.FirstOrDefault(x => x.Month == i)?.Total ?? 0
                });
            }

            return Ok(chartData);
        }

        [HttpGet("gym/me")]
        [Authorize(Roles = "Gym")]
        public async Task<IActionResult> GetMyGymAnalytics()
        {
            var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var months = new[] { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" };

            var gym = await _context.Gyms.FirstOrDefaultAsync(g => g.OwnerId == currentUserId);

            // If no gym profile yet, return empty chart data (12 zero months) instead of 404
            if (gym == null)
            {
                var emptyData = Enumerable.Range(1, 12).Select(i => new { name = months[i - 1], revenue = 0m }).ToList<object>();
                return Ok(emptyData);
            }

            var currentYear = DateTime.Now.Year;
            
            var trainersInGym = await _context.Trainers.Where(t => t.GymId == gym.GymProfileID).Select(t => t.TrainerProfileID).ToListAsync();

            var revenue = await _context.Bookings
                .Where(b => trainersInGym.Contains(b.TrainerId) && (b.Status == "Paid" || b.Status == "Confirmed") && b.SessionDateTime.Year == currentYear)
                .GroupBy(b => b.SessionDateTime.Month)
                .Select(g => new { Month = g.Key, Total = g.Sum(b => (decimal?)b.Price) ?? 0m })
                .ToListAsync();

            var chartData = new List<object>();
            for (int i = 1; i <= 12; i++)
            {
                chartData.Add(new
                {
                    name = months[i - 1],
                    revenue = revenue.FirstOrDefault(x => x.Month == i)?.Total ?? 0
                });
            }

            return Ok(chartData);
        }
    }
}
