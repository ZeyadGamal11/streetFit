using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;

namespace StreetFit.Models
{
    public class ApplicationUser : IdentityUser
    {
        [Required]
        public string FullName { get; set; } = string.Empty;

        public string? ProfilePictureUrl { get; set; }

        public string? AreaOfInterest { get; set; } // Added Area of Interest

        // UserType indicates if the user is an Admin, User, Gym Owner, or Trainer
        [Required]
        public string UserType { get; set; } = "User";
        
        public bool IsBlocked { get; set; } = false;
        
        // Navigation properties
        public GymProfile? OwnedGym { get; set; }
        public TrainerProfile? TrainerProfile { get; set; }
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
        public ICollection<Order> Orders { get; set; } = new List<Order>();
        public ICollection<Review> Reviews { get; set; } = new List<Review>();
        public ICollection<Subscription> Subscriptions { get; set; } = new List<Subscription>();
    }
}
