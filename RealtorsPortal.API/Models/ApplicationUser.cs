using Microsoft.AspNetCore.Identity;

namespace RealtorsPortal.API.Models
{
    public enum UserRole
    {
        Admin,
        Agent,
        Seller
    }

    public class ApplicationUser : IdentityUser
    {
        public string? FullName { get; set; }
        public string? ProfilePictureUrl { get; set; }
        public bool IsActive { get; set; } = true;
        public UserRole Role { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public AgentProfile? AgentProfile { get; set; }
        public SellerProfile? SellerProfile { get; set; }
    }
}
