using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StreetFit.Models
{
    public class TrainerProfile
    {
        public int TrainerProfileID { get; set; }

        [Required]
        public string UserId { get; set; } = string.Empty;
        public ApplicationUser? User { get; set; }

        public string? Bio { get; set; }
        public string? ImageUrl { get; set; }
        
        public string? Location { get; set; } = "Egypt";
        public string? Facts { get; set; } // Can store comma-separated facts or JSON

        [Column(TypeName = "decimal(18,2)")]
        public decimal PricePerSession { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? PricePerMonth { get; set; }

        public bool IsFreelance { get; set; } = true;

        public bool IsApproved { get; set; } = false;
        public bool IsSuspended { get; set; } = false;

        public int? GymId { get; set; }
        public GymProfile? Gym { get; set; }

        public string? AvailabilitySlots { get; set; } // JSON format

        [Column(TypeName = "decimal(18,2)")]
        public decimal WalletBalance { get; set; } = 0m; // Added Wallet for net profit

        public ICollection<Availability> Availabilities { get; set; } = new List<Availability>();
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
        public ICollection<Skill> Skills { get; set; } = new List<Skill>();
    }
}
