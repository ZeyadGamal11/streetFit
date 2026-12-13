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
    public class TrainersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TrainersController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TrainerPublicDTO>>> GetTrainers()
        {
            return await _context.Trainers
                .Include(t => t.User)
                .Include(t => t.Skills)
                .Include(t => t.Bookings) // Optional, just in case
                .Select(t => new TrainerPublicDTO
                {
                    TrainerProfileID = t.TrainerProfileID,
                    FullName = t.User != null ? t.User.FullName : "Unknown",
                    Bio = t.Bio,
                    ImageUrl = t.ImageUrl,
                    Location = t.Location,
                    Facts = t.Facts,
                    // calculate average rating on the fly (for a real app, you'd cache this or aggregate)
                    AverageRating = _context.Reviews.Where(r => r.TargetId == t.TrainerProfileID && r.TargetType == "Trainer").Any() ? 
                                    _context.Reviews.Where(r => r.TargetId == t.TrainerProfileID && r.TargetType == "Trainer").Average(r => r.Rating) : 5.0,
                    PricePerSession = t.PricePerSession,
                    PricePerMonth = t.PricePerMonth,
                    IsFreelance = t.IsFreelance,
                    GymId = t.GymId,
                    AvailabilitySlots = t.AvailabilitySlots,
                    Skills = t.Skills.Select(s => new SkillPublicDTO
                    {
                        Id = s.Id,
                        Name = s.Name,
                        Description = s.Description,
                        ImageUrl = s.ImageUrl,
                        Price = s.Price,
                        Duration = s.Duration
                    }).ToList()
                })
                .ToListAsync();
        }

        [HttpGet("public-stats")]
        [AllowAnonymous]
        public async Task<IActionResult> GetPublicStats()
        {
            var trainersCount = await _context.Trainers.CountAsync();
            var gymsCount = await _context.Gyms.CountAsync();
            var activeUsersCount = await _context.Users.CountAsync(u => u.UserType == "User");
            var bookingsCount = await _context.Bookings.CountAsync();

            return Ok(new
            {
                trainers = trainersCount,
                gyms = gymsCount,
                activeUsers = activeUsersCount > 0 ? activeUsersCount : 12,
                bookings = bookingsCount
            });
        }

        [HttpPost]
        [Authorize(Roles = "Trainer")]
        public async Task<ActionResult<TrainerProfile>> CreateTrainerProfile(TrainerPublicDTO dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var trainer = new TrainerProfile
            {
                Bio = dto.Bio,
                ImageUrl = dto.ImageUrl,
                PricePerSession = dto.PricePerSession,
                PricePerMonth = dto.PricePerMonth,
                IsFreelance = dto.IsFreelance,
                GymId = dto.GymId,
                AvailabilitySlots = dto.AvailabilitySlots,
                UserId = userId!
            };

            _context.Trainers.Add(trainer);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTrainers), new { id = trainer.TrainerProfileID }, trainer);
        }

        [HttpGet("profile")]
        [Authorize(Roles = "Trainer,Gym")]
        public async Task<ActionResult<TrainerProfile>> GetProfile(int? trainerId = null)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            TrainerProfile? trainer;

            if (userRole == "Trainer")
            {
                trainer = await _context.Trainers.Include(t => t.Skills).FirstOrDefaultAsync(t => t.UserId == userId);
            }
            else // Gym Owner
            {
                if (trainerId == null) return BadRequest(new { message = "TrainerId is required for gym owners." });
                
                var gym = await _context.Gyms.FirstOrDefaultAsync(g => g.OwnerId == userId);
                if (gym == null) return Forbid();

                trainer = await _context.Trainers.Include(t => t.Skills).FirstOrDefaultAsync(t => t.TrainerProfileID == trainerId && t.GymId == gym.GymProfileID);
            }
            
            if (trainer == null)
            {
                return NotFound(new { message = "Trainer profile not found." });
            }

            return Ok(trainer);
        }

        [HttpPut("profile")]
        [Authorize(Roles = "Trainer,Gym")]
        public async Task<ActionResult> UpdateProfile(TrainerUpdateDTO dto, int? trainerId = null)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userRole = User.FindFirstValue(ClaimTypes.Role);

            TrainerProfile? trainer;

            if (userRole == "Trainer")
            {
                trainer = await _context.Trainers.FirstOrDefaultAsync(t => t.UserId == userId);
            }
            else // Gym Owner
            {
                if (trainerId == null) return BadRequest(new { message = "TrainerId is required for gym owners." });

                var gym = await _context.Gyms.FirstOrDefaultAsync(g => g.OwnerId == userId);
                if (gym == null) return Forbid();

                trainer = await _context.Trainers.FirstOrDefaultAsync(t => t.TrainerProfileID == trainerId && t.GymId == gym.GymProfileID);
            }

            if (trainer == null)
            {
                if (userRole == "Trainer")
                {
                    trainer = new TrainerProfile
                    {
                        UserId = userId!,
                        Bio = dto.Bio,
                        Facts = dto.Facts,
                        Location = dto.Location,
                        PricePerSession = dto.PricePerSession ?? 0m,
                        AvailabilitySlots = dto.AvailabilitySlots,
                        GymId = dto.GymId
                    };
                    _context.Trainers.Add(trainer);
                }
                else
                {
                    return NotFound(new { message = "Trainer profile not found or not associated with your gym." });
                }
            }
            else
            {
                trainer.Bio = dto.Bio ?? trainer.Bio;
                trainer.Facts = dto.Facts ?? trainer.Facts;
                trainer.Location = dto.Location ?? trainer.Location;
                if (dto.PricePerSession.HasValue) trainer.PricePerSession = dto.PricePerSession.Value;
                trainer.AvailabilitySlots = dto.AvailabilitySlots ?? trainer.AvailabilitySlots;
                // Only allow gym owners to change gymId or potentially restrict this
                if (dto.GymId.HasValue) trainer.GymId = dto.GymId.Value;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Profile updated successfully." });
        }

        [HttpGet("gym/{gymId}")]
        public async Task<ActionResult<IEnumerable<TrainerPublicDTO>>> GetGymTrainers(int gymId)
        {
            return await _context.Trainers
                .Where(t => t.GymId == gymId)
                .Include(t => t.User)
                .Include(t => t.Skills)
                .Select(t => new TrainerPublicDTO
                {
                    TrainerProfileID = t.TrainerProfileID,
                    FullName = t.User != null ? t.User.FullName : "Unknown",
                    Bio = t.Bio,
                    ImageUrl = t.ImageUrl,
                    Location = t.Location,
                    Facts = t.Facts,
                    AverageRating = _context.Reviews.Where(r => r.TargetId == t.TrainerProfileID && r.TargetType == "Trainer").Any() ? 
                                    _context.Reviews.Where(r => r.TargetId == t.TrainerProfileID && r.TargetType == "Trainer").Average(r => r.Rating) : 5.0,
                    PricePerSession = t.PricePerSession,
                    PricePerMonth = t.PricePerMonth,
                    IsFreelance = t.IsFreelance,
                    GymId = t.GymId,
                    AvailabilitySlots = t.AvailabilitySlots,
                    Skills = t.Skills.Select(s => new SkillPublicDTO
                    {
                        Id = s.Id,
                        Name = s.Name,
                        Description = s.Description,
                        ImageUrl = s.ImageUrl,
                        Price = s.Price,
                        Duration = s.Duration
                    }).ToList()
                })
                .ToListAsync();
        }

        public class SkillDTO
        {
            public int? Id { get; set; }
            public string Name { get; set; } = string.Empty;
            public string? Description { get; set; }
            public string? ImageUrl { get; set; }
            public decimal Price { get; set; }
            public int Duration { get; set; }
        }

        [HttpPost("skills")]
        [Authorize(Roles = "Trainer")]
        public async Task<ActionResult> AddSkill(SkillDTO dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var trainer = await _context.Trainers.FirstOrDefaultAsync(t => t.UserId == userId);
            if (trainer == null) return NotFound(new { message = "Trainer profile not found." });

            var skill = new Skill
            {
                Name = dto.Name,
                Description = dto.Description,
                ImageUrl = dto.ImageUrl,
                Price = dto.Price,
                Duration = dto.Duration,
                TrainerProfileId = trainer.TrainerProfileID
            };

            _context.Skills.Add(skill);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Skill added successfully", skillId = skill.Id });
        }

        [HttpPut("skills/{id}")]
        [Authorize(Roles = "Trainer")]
        public async Task<ActionResult> UpdateSkill(int id, SkillDTO dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var trainer = await _context.Trainers.FirstOrDefaultAsync(t => t.UserId == userId);
            if (trainer == null) return NotFound(new { message = "Trainer profile not found." });

            var skill = await _context.Skills.FirstOrDefaultAsync(s => s.Id == id && s.TrainerProfileId == trainer.TrainerProfileID);
            if (skill == null) return NotFound(new { message = "Skill not found." });

            skill.Name = dto.Name;
            skill.Description = dto.Description;
            skill.ImageUrl = dto.ImageUrl;
            skill.Price = dto.Price;
            skill.Duration = dto.Duration;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Skill updated successfully" });
        }

        [HttpDelete("skills/{id}")]
        [Authorize(Roles = "Trainer")]
        public async Task<ActionResult> DeleteSkill(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var trainer = await _context.Trainers.FirstOrDefaultAsync(t => t.UserId == userId);
            if (trainer == null) return NotFound(new { message = "Trainer profile not found." });

            var skill = await _context.Skills.FirstOrDefaultAsync(s => s.Id == id && s.TrainerProfileId == trainer.TrainerProfileID);
            if (skill == null) return NotFound(new { message = "Skill not found." });

            _context.Skills.Remove(skill);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Skill deleted successfully" });
        }

        [HttpGet("skills")]
        [Authorize(Roles = "Trainer")]
        public async Task<ActionResult> GetSkills()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var trainer = await _context.Trainers.FirstOrDefaultAsync(t => t.UserId == userId);
            if (trainer == null) return NotFound(new { message = "Trainer profile not found." });

            var skills = await _context.Skills.Where(s => s.TrainerProfileId == trainer.TrainerProfileID).ToListAsync();
            return Ok(skills);
        }
    }
}
