using System.ComponentModel.DataAnnotations;

namespace StreetFit.Models
{
    public class Complaint
    {
        public int ComplaintID { get; set; }

        [Required]
        public string ReporterId { get; set; } = string.Empty;
        public ApplicationUser? Reporter { get; set; }

        public string? ReportedUserId { get; set; }
        public ApplicationUser? ReportedUser { get; set; }

        [Required]
        public string Description { get; set; } = string.Empty;

        public string Status { get; set; } = "Pending"; // Pending, Resolved, Dismissed
        
        public string? ActionTaken { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
