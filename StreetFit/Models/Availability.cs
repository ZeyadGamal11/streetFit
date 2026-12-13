using System.ComponentModel.DataAnnotations;

namespace StreetFit.Models
{
    public class Availability
    {
        public int AvailabilityID { get; set; }

        [Required]
        public int TrainerId { get; set; }
        public TrainerProfile? Trainer { get; set; }

        [Required]
        public DayOfWeek DayOfWeek { get; set; }

        [Required]
        public TimeSpan StartTime { get; set; }

        [Required]
        public TimeSpan EndTime { get; set; }
    }
}
