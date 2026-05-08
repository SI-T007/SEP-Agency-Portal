using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RealtorsPortal.API.Models
{
    public class Inquiry
    {
        public int Id { get; set; }

        public int ListingId { get; set; }
        [ForeignKey(nameof(ListingId))]
        public Listing? Listing { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty;
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
        [Required]
        public string Message { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class Settings
    {
        public int Id { get; set; }
        public string CurrencySymbol { get; set; } = "$";
        public int AdsPerPage { get; set; } = 10;
        public int ImagesPerAd { get; set; } = 5;
        public bool FeaturedAdsEnabled { get; set; } = true;
        public bool ExtendedAdsEnabled { get; set; } = true;
        public int AdExpirationDays { get; set; } = 30;
        public string? PaypalClientId { get; set; }
        public string? PaypalSecret { get; set; }
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }

    public class Review
    {
        public int Id { get; set; }

        public int ListingId { get; set; }
        [ForeignKey(nameof(ListingId))]
        public Listing? Listing { get; set; }

        public string UserId { get; set; } = string.Empty;
        [ForeignKey(nameof(UserId))]
        public ApplicationUser? User { get; set; }

        [Range(1, 5)]
        public int Rating { get; set; }

        [MaxLength(1000)]
        public string? Comment { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
