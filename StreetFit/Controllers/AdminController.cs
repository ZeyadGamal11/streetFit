using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StreetFit.Data;
using StreetFit.Models;
using System.Security.Claims;

namespace StreetFit.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    // [Authorize(Roles = "Admin")] // Uncomment when ready to enforce security
    public class AdminController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public AdminController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        // --- USERS MANAGEMENT ---
        
        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _userManager.Users
                .Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.UserType,
                    u.IsBlocked
                })
                .ToListAsync();
            return Ok(users);
        }

        [HttpPost("users/{id}/block")]
        public async Task<IActionResult> ToggleBlockUser(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null) return NotFound("User not found");

            user.IsBlocked = !user.IsBlocked;
            await _userManager.UpdateAsync(user);
            
            return Ok(new { message = user.IsBlocked ? "User blocked successfully" : "User unblocked successfully" });
        }

        [HttpDelete("users/{id}")]
        public async Task<IActionResult> DeleteUser(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null) return NotFound("User not found");

            // Avoid deleting the main admin
            if (user.UserType == "Admin" || user.Email == "admin@streetfit.com")
            {
                return BadRequest("Cannot delete system administrator.");
            }

            await _userManager.DeleteAsync(user);
            return Ok(new { message = "User deleted successfully" });
        }

        // --- TRAINERS MANAGEMENT ---

        [HttpGet("trainers")]
        public async Task<IActionResult> GetAllTrainers()
        {
            var trainers = await _context.Trainers
                .Include(t => t.User)
                .Select(t => new
                {
                    t.TrainerProfileID,
                    t.UserId,
                    FullName = t.User != null ? t.User.FullName : "N/A",
                    Email = t.User != null ? t.User.Email : "N/A",
                    t.IsApproved,
                    t.IsSuspended,
                    t.PricePerSession,
                    t.PricePerMonth
                })
                .ToListAsync();
            return Ok(trainers);
        }

        [HttpPost("trainers/{id}/approve")]
        public async Task<IActionResult> ToggleApproveTrainer(int id)
        {
            var trainer = await _context.Trainers.FindAsync(id);
            if (trainer == null) return NotFound("Trainer not found");

            trainer.IsApproved = !trainer.IsApproved;
            await _context.SaveChangesAsync();

            return Ok(new { message = trainer.IsApproved ? "Trainer approved" : "Trainer approval revoked" });
        }

        [HttpPost("trainers/{id}/suspend")]
        public async Task<IActionResult> ToggleSuspendTrainer(int id)
        {
            var trainer = await _context.Trainers.FindAsync(id);
            if (trainer == null) return NotFound("Trainer not found");

            trainer.IsSuspended = !trainer.IsSuspended;
            await _context.SaveChangesAsync();

            return Ok(new { message = trainer.IsSuspended ? "Trainer suspended" : "Trainer suspension lifted" });
        }

        // --- GYM OWNERS MANAGEMENT ---

        [HttpPost("gyms")]
        public async Task<IActionResult> AddGym([FromBody] GymProfile gym)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            gym.Approved = true;
            gym.OwnerId = userId ?? "admin";
            _context.Gyms.Add(gym);
            await _context.SaveChangesAsync();
            return Ok(gym);
        }

        [HttpDelete("gyms/{id}")]
        public async Task<IActionResult> DeleteGym(int id)
        {
            var gym = await _context.Gyms.FindAsync(id);
            if (gym == null) return NotFound("Gym not found");
            _context.Gyms.Remove(gym);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Gym deleted" });
        }

        [HttpGet("gyms")]
        public async Task<IActionResult> GetAllGyms()
        {
            var gyms = await _context.Gyms
                .Include(g => g.Owner)
                .Select(g => new
                {
                    g.GymProfileID,
                    g.Name,
                    g.Location,
                    OwnerName = g.Owner != null ? g.Owner.FullName : "N/A",
                    g.Approved,
                    g.IsSuspended,
                    g.WalletBalance
                })
                .ToListAsync();
            return Ok(gyms);
        }

        [HttpPost("gyms/{id}/approve")]
        public async Task<IActionResult> ToggleApproveGym(int id)
        {
            var gym = await _context.Gyms.FindAsync(id);
            if (gym == null) return NotFound("Gym not found");

            gym.Approved = !gym.Approved;
            await _context.SaveChangesAsync();

            return Ok(new { message = gym.Approved ? "Gym approved" : "Gym approval revoked" });
        }

        [HttpPost("gyms/{id}/suspend")]
        public async Task<IActionResult> ToggleSuspendGym(int id)
        {
            var gym = await _context.Gyms.FindAsync(id);
            if (gym == null) return NotFound("Gym not found");

            gym.IsSuspended = !gym.IsSuspended;
            await _context.SaveChangesAsync();

            return Ok(new { message = gym.IsSuspended ? "Gym suspended" : "Gym suspension lifted" });
        }

        // --- SESSIONS / BOOKINGS MANAGEMENT ---

        [HttpGet("sessions")]
        public async Task<IActionResult> GetAllSessions()
        {
            var bookings = await _context.Bookings
                .Include(b => b.User)
                .Include(b => b.Trainer)
                .ThenInclude(t => t!.User)
                .Select(b => new
                {
                    b.BookingID,
                    b.Status,
                    b.SessionDateTime,
                    b.Price,
                    ClientName = b.User != null ? b.User.FullName : "Unknown Client",
                    TrainerName = (b.Trainer != null && b.Trainer.User != null) ? b.Trainer.User.FullName : "Freelance/External"
                })
                .ToListAsync();
            return Ok(bookings);
        }

        [HttpDelete("sessions/{id}")]
        public async Task<IActionResult> DeleteSession(int id)
        {
            var booking = await _context.Bookings.FindAsync(id);
            if (booking == null) return NotFound();

            _context.Bookings.Remove(booking);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Booking deleted successfully" });
        }

        // --- COMPLAINTS MANAGEMENT ---

        [HttpGet("complaints")]
        public async Task<IActionResult> GetAllComplaints()
        {
            var complaints = await _context.Complaints
                .Include(c => c.Reporter)
                .Include(c => c.ReportedUser)
                .Select(c => new
                {
                    c.ComplaintID,
                    c.Description,
                    c.Status,
                    c.ActionTaken,
                    c.CreatedAt,
                    ReporterName = c.Reporter!.FullName,
                    ReportedUserName = c.ReportedUser != null ? c.ReportedUser.FullName : "N/A"
                })
                .ToListAsync();
            return Ok(complaints);
        }

        [HttpPost("complaints/{id}/resolve")]
        public async Task<IActionResult> ResolveComplaint(int id, [FromBody] string actionTaken)
        {
            var complaint = await _context.Complaints.FindAsync(id);
            if (complaint == null) return NotFound();

            complaint.Status = "Resolved";
            complaint.ActionTaken = actionTaken;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Complaint marked as resolved." });
        }

        // --- PLATFORM STATS ---
        
        [HttpGet("stats")]
        public async Task<IActionResult> GetPlatformStats()
        {
            var userCount = await _userManager.Users.CountAsync();
            var trainerCount = await _context.Trainers.CountAsync();
            var gymCount = await _context.Gyms.CountAsync();
            var bookingCount = await _context.Bookings.CountAsync();
            var complaintCount = await _context.Complaints.CountAsync(c => c.Status == "Open");
            
            var totalRevenue = await _context.Bookings.Where(b => b.Status == "Completed" || b.Status == "Paid").SumAsync(b => (decimal?)b.Price) ?? 0m;

            return Ok(new
            {
                TotalUsers = userCount,
                TotalTrainers = trainerCount,
                TotalGyms = gymCount,
                ActiveComplaints = complaintCount,
                TotalRevenue = totalRevenue * 0.20m // 20% commission
            });
        }
    }
}
