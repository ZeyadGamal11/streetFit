using System.ComponentModel.DataAnnotations;

namespace StreetFit.Models
{
    public class Subscription
    {
        public int SubscriptionID { get; set; }

        [Required]
        public string UserId { get; set; } = string.Empty;
        public ApplicationUser? User { get; set; }

        public bool IsActive { get; set; } = false;
        
        public DateTime EndDate { get; set; }
        
        public string PlanType { get; set; } = "Monthly"; // Monthly, Yearly
    }
}
