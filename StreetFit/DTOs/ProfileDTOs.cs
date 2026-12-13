namespace StreetFit.DTOs
{
    public class GymProfileDTO
    {
        public int GymProfileID { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Bio { get; set; }
        public string Location { get; set; } = string.Empty;
        public string? Website { get; set; }
        public string? LogoUrl { get; set; }
        public bool Approved { get; set; }
        public string OwnerId { get; set; } = string.Empty;
        public decimal SessionPrice { get; set; }
    }

    public class TrainerPublicDTO
    {
        public int TrainerProfileID { get; set; }
        public string? FullName { get; set; }
        public string? Bio { get; set; }
        public string? ImageUrl { get; set; }
        public string? Location { get; set; }
        public string? Facts { get; set; }
        public double AverageRating { get; set; }
        public decimal PricePerSession { get; set; }
        public decimal? PricePerMonth { get; set; }
        public bool IsFreelance { get; set; }
        public int? GymId { get; set; }
        public string? AvailabilitySlots { get; set; }
        public ICollection<SkillPublicDTO> Skills { get; set; } = new List<SkillPublicDTO>();
    }

    public class SkillPublicDTO
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? ImageUrl { get; set; }
        public decimal Price { get; set; }
        public int Duration { get; set; }
    }
    public class GymUpdateDTO
    {
        public string? Bio { get; set; }
        public string? Location { get; set; }
        public string? LogoUrl { get; set; }
    }

    public class TrainerUpdateDTO
    {
        public string? Bio { get; set; }
        public string? Facts { get; set; }
        public string? Location { get; set; }
        public decimal? PricePerSession { get; set; }
        public string? AvailabilitySlots { get; set; }
        public int? GymId { get; set; }
    }
}
