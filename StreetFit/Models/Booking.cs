using System.ComponentModel.DataAnnotations;

namespace StreetFit.Models
{
    public class Booking
    {
        public int BookingID { get; set; }

        [Required]
        public string UserId { get; set; } = string.Empty;
        public ApplicationUser? User { get; set; }

        [Required]
        public int TrainerId { get; set; }
        public TrainerProfile? Trainer { get; set; }

        [Required]
        public DateTime SessionDateTime { get; set; }

        public string? Location { get; set; } // Added for Scope Coordination

        [System.ComponentModel.DataAnnotations.Schema.Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }

        [System.ComponentModel.DataAnnotations.Schema.NotMapped]
        public decimal NetProfit => Price * 0.80m; // 20% commission deduction

        [Required]
        public string Status { get; set; } = "Pending"; // Pending, Confirmed, Cancelled
    }
}
