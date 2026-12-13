using System.ComponentModel.DataAnnotations;

namespace StreetFit.Models
{
    public class GymProfile
    {
        public int GymProfileID { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty;

        public string? Bio { get; set; }

        [Required]
        public string Location { get; set; } = string.Empty;
        
        public string? Website { get; set; }
        public string? LogoUrl { get; set; }
        public bool Approved { get; set; } = false;
        public bool IsSuspended { get; set; } = false;

        [Required]
        public string OwnerId { get; set; } = string.Empty;
        public ApplicationUser? Owner { get; set; }

        [System.ComponentModel.DataAnnotations.Schema.Column(TypeName = "decimal(18,2)")]
        public decimal WalletBalance { get; set; } = 0m; // Added Wallet for net profit

        [System.ComponentModel.DataAnnotations.Schema.Column(TypeName = "decimal(18,2)")]
        public decimal SessionPrice { get; set; } = 0m; // Added for booking gym sessions

        public ICollection<TrainerProfile> GymTrainers { get; set; } = new List<TrainerProfile>();
    }
}
