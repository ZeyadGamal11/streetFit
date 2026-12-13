using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StreetFit.Models
{
    public class StoreProduct
    {
        public int StoreProductID { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        [Required]
        [Column(TypeName = "decimal(18,2)")]
        public decimal BasePrice { get; set; }

        [NotMapped]
        public decimal SellingPrice => BasePrice * 1.20m; // 20% Platform Markup

        public int Stock { get; set; }
        
        public string? Category { get; set; }

        public string? ImageUrl { get; set; }
    }
}
