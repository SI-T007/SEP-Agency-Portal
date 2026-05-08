using System.ComponentModel.DataAnnotations;

namespace RealtorsPortal.API.Models
{
    public class Category
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        // Navigation property for Listings
        public ICollection<Listing> Listings { get; set; } = new List<Listing>();
    }
}
