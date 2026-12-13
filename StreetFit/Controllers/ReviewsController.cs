using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StreetFit.Data;
using StreetFit.Models;
using System.Security.Claims;

namespace StreetFit.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ReviewsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReviewsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> CreateReview([FromBody] ReviewRequest dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (dto.Rating < 1 || dto.Rating > 5)
            {
                return BadRequest("Rating must be between 1 and 5.");
            }

            var review = new Review
            {
                ReviewerId = userId!,
                TargetId = dto.TargetId,
                TargetType = dto.TargetType,
                Rating = dto.Rating,
                Comment = dto.Comment,
                CreatedAt = DateTime.UtcNow
            };

            _context.Reviews.Add(review);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Review submitted successfully!" });
        }
    }

    public class ReviewRequest
    {
        public int TargetId { get; set; }
        public string TargetType { get; set; } = "Trainer"; // "Gym" or "Trainer"
        public int Rating { get; set; }
        public string? Comment { get; set; }
    }
}
