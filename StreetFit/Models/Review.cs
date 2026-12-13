using System.ComponentModel.DataAnnotations;

namespace StreetFit.Models
{
    public class Review
    {
        public int ReviewID { get; set; }

        [Required]
        public string ReviewerId { get; set; } = string.Empty;
        public ApplicationUser? Reviewer { get; set; }

        // Can be a GymID or TrainerID. We will handle the target conceptually.
        [Required]
        public int TargetId { get; set; }

        // Enum or string indicating whether the TargetId is for a Gym or Trainer
        [Required]
        public string TargetType { get; set; } = string.Empty; // "Gym" or "Trainer"

        [Required]
        [Range(1, 5)]
        public int Rating { get; set; }

        public string? Comment { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
