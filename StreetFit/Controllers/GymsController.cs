using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StreetFit.Data;
using StreetFit.DTOs;
using StreetFit.Models;
using System.Security.Claims;

namespace StreetFit.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class GymsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public GymsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<GymProfileDTO>>> GetGyms()
        {
            return await _context.Gyms
                .Where(g => g.Approved)
                .Select(g => new GymProfileDTO
                {
                    GymProfileID = g.GymProfileID,
                    Name = g.Name,
                    Bio = g.Bio,
                    Location = g.Location,
                    Website = g.Website,
                    LogoUrl = g.LogoUrl,
                    Approved = g.Approved,
                    OwnerId = g.OwnerId,
                    SessionPrice = g.SessionPrice
                })
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<GymProfileDTO>> GetGymById(int id)
        {
            var gym = await _context.Gyms.FirstOrDefaultAsync(g => g.GymProfileID == id);
            if (gym == null) return NotFound();

            return Ok(new GymProfileDTO
            {
                GymProfileID = gym.GymProfileID,
                Name = gym.Name,
                Bio = gym.Bio,
                Location = gym.Location,
                Website = gym.Website,
                LogoUrl = gym.LogoUrl,
                Approved = gym.Approved,
                OwnerId = gym.OwnerId,
                SessionPrice = gym.SessionPrice
            });
        }

        [HttpPost]
        [Authorize(Roles = "Gym")]
        public async Task<ActionResult<GymProfile>> CreateGymProfile(GymProfileDTO dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var gym = new GymProfile
            {
                Name = dto.Name,
                Bio = dto.Bio,
                Location = dto.Location,
                Website = dto.Website,
                LogoUrl = dto.LogoUrl,
                Approved = false, // Requires admin approval
                OwnerId = userId!
            };

            _context.Gyms.Add(gym);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetGyms), new { id = gym.GymProfileID }, gym);
        }

        [HttpGet("profile")]
        [Authorize(Roles = "Gym")]
        public async Task<ActionResult<GymProfile>> GetProfile()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var gym = await _context.Gyms.FirstOrDefaultAsync(g => g.OwnerId == userId);
            
            if (gym == null)
            {
                return NotFound(new { message = "Gym profile not found." });
            }

            return Ok(gym);
        }

        [HttpPut("profile")]
        [Authorize(Roles = "Gym")]
        public async Task<ActionResult> UpdateProfile(GymUpdateDTO dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var gym = await _context.Gyms.FirstOrDefaultAsync(g => g.OwnerId == userId);

            if (gym == null)
            {
                gym = new GymProfile
                {
                    OwnerId = userId!,
                    Name = "My Facility", // Default name, as UpdateDTO doesn't have it
                    Bio = dto.Bio,
                    Location = dto.Location ?? "Location Pending",
                    LogoUrl = dto.LogoUrl
                };
                _context.Gyms.Add(gym);
            }
            else
            {
                gym.Bio = dto.Bio ?? gym.Bio;
                if (!string.IsNullOrEmpty(dto.Location)) gym.Location = dto.Location;
                gym.LogoUrl = dto.LogoUrl ?? gym.LogoUrl;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Gym profile updated successfully." });
        }
    }
}
