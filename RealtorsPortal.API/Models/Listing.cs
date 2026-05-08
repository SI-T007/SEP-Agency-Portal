using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RealtorsPortal.API.Models
{
    public enum ListingType
    {
        Buy,
        Sell,
        Rent
    }

    public enum ListingStatus
    {
        Pending,
        Approved,
        Expired,
        Rejected,
        Disabled
    }

    public class Listing
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }

        public ListingType Type { get; set; }
        public ListingStatus Status { get; set; } = ListingStatus.Pending;

        public bool IsFeatured { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? ExpiryDate { get; set; }

        // Foreign Keys
        public int CategoryId { get; set; }
        public Category? Category { get; set; }

        public string UserId { get; set; } = string.Empty;
        [ForeignKey(nameof(UserId))]
        public ApplicationUser? User { get; set; }

        // Detailed Location Fields
        public int CountryId { get; set; }
        [ForeignKey(nameof(CountryId))]
        public Country? Country { get; set; }
        
        public int RegionId { get; set; }
        [ForeignKey(nameof(RegionId))]
        public Region? Region { get; set; }
        
        public int CityId { get; set; }
        [ForeignKey(nameof(CityId))]
        public City? City { get; set; }
        
        public int AreaId { get; set; }
        [ForeignKey(nameof(AreaId))]
        public Area? Area { get; set; }
        
        public ICollection<ListingImage> Images { get; set; } = new List<ListingImage>();

        // View Tracking
        public int Views { get; set; }

        [NotMapped]
        public int Inquiries { get; set; }
    }
}
