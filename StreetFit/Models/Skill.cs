using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StreetFit.Models
{
    public class Skill
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        public string Name { get; set; } = string.Empty;
        
        public string? Description { get; set; }
        
        public string? ImageUrl { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; } = 0m;

        public int Duration { get; set; } = 60; // in minutes
        
        [Required]
        public int TrainerProfileId { get; set; }
        public TrainerProfile? TrainerProfile { get; set; }
    }
}
