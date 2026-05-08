using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using RealtorsPortal.API.Models;

namespace RealtorsPortal.API.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<Listing> Listings { get; set; }
        public DbSet<ListingImage> ListingImages { get; set; }
        public DbSet<Category> Categories { get; set; }
        
        // Profiles
        public DbSet<AgentProfile> AgentProfiles { get; set; }
        public DbSet<SellerProfile> SellerProfiles { get; set; }

        // Locations
        public DbSet<Country> Countries { get; set; }
        public DbSet<Region> Regions { get; set; }
        public DbSet<City> Cities { get; set; }
        public DbSet<Area> Areas { get; set; }

        // Subscriptions
        public DbSet<SubscriptionPackage> SubscriptionPackages { get; set; }
        public DbSet<UserSubscription> UserSubscriptions { get; set; }
        public DbSet<Payment> Payments { get; set; }

        // Misc
        public DbSet<Inquiry> Inquiries { get; set; }
        public DbSet<ContactSubmission> ContactSubmissions { get; set; }
        public DbSet<Settings> Settings { get; set; }
        public DbSet<Review> Reviews { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Profiles (One-to-One)
            builder.Entity<ApplicationUser>()
                .HasOne(u => u.AgentProfile)
                .WithOne(p => p.User)
                .HasForeignKey<AgentProfile>(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<ApplicationUser>()
                .HasOne(u => u.SellerProfile)
                .WithOne(p => p.User)
                .HasForeignKey<SellerProfile>(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Listings Relationships
            builder.Entity<Listing>()
                .HasOne(l => l.Category)
                .WithMany(c => c.Listings)
                .HasForeignKey(l => l.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Listing>()
                .HasOne(l => l.User)
                .WithMany()
                .HasForeignKey(l => l.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Listing Types conversion
            builder.Entity<Listing>()
                .Property(l => l.Type)
                .HasConversion<string>();

            builder.Entity<Listing>()
                .Property(l => l.Status)
                .HasConversion<string>();

            // Location Hierarchy Deletes (Restrict to prevent accidental massive deletions)
            builder.Entity<Region>()
                .HasOne(r => r.Country)
                .WithMany(c => c.Regions)
                .HasForeignKey(r => r.CountryId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<City>()
                .HasOne(c => c.Region)
                .WithMany(r => r.Cities)
                .HasForeignKey(c => c.RegionId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Area>()
                .HasOne(a => a.City)
                .WithMany(c => c.Areas)
                .HasForeignKey(a => a.CityId)
                .OnDelete(DeleteBehavior.Restrict);
            
            // Subscriptions
             builder.Entity<UserSubscription>()
                .HasOne(s => s.Package)
                .WithMany()
                .HasForeignKey(s => s.PackageId)
                .OnDelete(DeleteBehavior.Restrict);

            // Reviews
            builder.Entity<Review>()
                .HasOne(r => r.Listing)
                .WithMany()
                .HasForeignKey(r => r.ListingId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<Review>()
                .HasOne(r => r.User)
                .WithMany()
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.NoAction);
        }
    }
}
