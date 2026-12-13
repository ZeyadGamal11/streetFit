using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using StreetFit.DTOs;
using StreetFit.Models;
using StreetFit.Data;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace StreetFit.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly IConfiguration _configuration;
        private readonly ApplicationDbContext _context;

        public AuthController(UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager, IConfiguration configuration, ApplicationDbContext context)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _configuration = configuration;
            _context = context;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDTO model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (model.Role == "Admin")
                return BadRequest(new { message = "Cannot register as Admin directly." });

            var userExists = await _userManager.FindByEmailAsync(model.Email);
            if (userExists != null)
                return BadRequest(new { message = "User already exists!" });

            ApplicationUser user = new()
            {
                Email = model.Email,
                SecurityStamp = Guid.NewGuid().ToString(),
                UserName = model.Email,
                FullName = model.FullName,
                UserType = model.Role
            };

            var result = await _userManager.CreateAsync(user, model.Password);
            if (!result.Succeeded)
            {
                var firstError = result.Errors.FirstOrDefault()?.Description ?? "User creation failed!";
                return BadRequest(new { message = firstError });
            }

            if (!await _roleManager.RoleExistsAsync(model.Role))
                await _roleManager.CreateAsync(new IdentityRole(model.Role));

            await _userManager.AddToRoleAsync(user, model.Role);

            int? profileId = null;

            if (model.Role == "Gym")
            {
                var gymProfile = new GymProfile
                {
                    OwnerId = user.Id,
                    Name = model.FullName,
                    Location = "Cairo"
                };
                _context.Gyms.Add(gymProfile);
                await _context.SaveChangesAsync();
                profileId = gymProfile.GymProfileID;
            }
            else if (model.Role == "Trainer")
            {
                var trainerProfile = new TrainerProfile
                {
                    UserId = user.Id,
                    Location = "Egypt"
                };
                _context.Trainers.Add(trainerProfile);
                await _context.SaveChangesAsync();
                profileId = trainerProfile.TrainerProfileID;
            }

            return Ok(new { message = "User created successfully!", userId = user.Id, profileId = profileId });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDTO model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var user = await _userManager.FindByEmailAsync(model.Email);
            if (user != null && await _userManager.CheckPasswordAsync(user, model.Password))
            {
                var userRoles = await _userManager.GetRolesAsync(user);

                var authClaims = new List<Claim>
                {
                    new Claim(ClaimTypes.Name, user.UserName ?? string.Empty),
                    new Claim(ClaimTypes.NameIdentifier, user.Id),
                    new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                };

                foreach (var userRole in userRoles)
                {
                    authClaims.Add(new Claim(ClaimTypes.Role, userRole));
                }

                var token = GetToken(authClaims);

                return Ok(new AuthResponseDTO
                {
                    Token = new JwtSecurityTokenHandler().WriteToken(token),
                    Email = user.Email ?? string.Empty,
                    Role = userRoles.FirstOrDefault() ?? "User",
                    UserId = user.Id
                });
            }
            return Unauthorized();
        }

        private JwtSecurityToken GetToken(List<Claim> authClaims)
        {
            var authSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"] ?? "super_secret_jwt_key_that_is_long_enough_12345"));

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"] ?? "StreetFitAPI",
                audience: _configuration["Jwt:Audience"] ?? "StreetFitUsers",
                expires: DateTime.Now.AddHours(3),
                claims: authClaims,
                signingCredentials: new SigningCredentials(authSigningKey, SecurityAlgorithms.HmacSha256)
                );

            return token;
        }
    }
}
