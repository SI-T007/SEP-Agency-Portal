using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RealtorsPortal.API.Models
{
    public class SubscriptionPackage
    {
        public int Id { get; set; }
        [Required]
        public string Name { get; set; } = string.Empty;
        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }
        public int DurationDays { get; set; }
        public int MaxAds { get; set; }
        public int MaxImages { get; set; }
        public bool Status { get; set; } = true;
    }

    public class UserSubscription
    {
        public int Id { get; set; }

        public string UserId { get; set; } = string.Empty;
        [ForeignKey(nameof(UserId))]
        public ApplicationUser? User { get; set; }

        public int PackageId { get; set; }
        [ForeignKey(nameof(PackageId))]
        public SubscriptionPackage? Package { get; set; }

        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsActive { get; set; } = true; // or derived from date
    }

    public class Payment
    {
        public int Id { get; set; }

        public string UserId { get; set; } = string.Empty;
        [ForeignKey(nameof(UserId))]
        public ApplicationUser? User { get; set; }

        public int PackageId { get; set; }
        [ForeignKey(nameof(PackageId))]
        public SubscriptionPackage? Package { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Amount { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
        public string TransactionId { get; set; } = string.Empty;
        public DateTime PaymentDate { get; set; } = DateTime.UtcNow;
        public string Status { get; set; } = "Completed";
    }
}
