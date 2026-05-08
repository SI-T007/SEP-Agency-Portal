using Microsoft.EntityFrameworkCore;
using RealtorsPortal.API.Data;
using RealtorsPortal.API.Models;

namespace RealtorsPortal.API.Services
{
    public class SubscriptionService : ISubscriptionService
    {
        private readonly ApplicationDbContext _context;

        public SubscriptionService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> HasActiveSubscriptionAsync(string userId)
        {
            var now = DateTime.UtcNow;
            return await _context.UserSubscriptions
                .AnyAsync(s => s.UserId == userId && s.IsActive && s.EndDate > now);
        }

        public async Task<object?> GetActiveSubscriptionAsync(string userId)
        {
            var now = DateTime.UtcNow;
            return await _context.UserSubscriptions
                .Include(s => s.Package)
                .Where(s => s.UserId == userId && s.IsActive && s.EndDate > now)
                .OrderByDescending(s => s.EndDate)
                .Select(s => new
                {
                    s.Id,
                    s.PackageId,
                    PackageName = s.Package!.Name,
                    s.Package.MaxAds,
                    s.Package.MaxImages,
                    s.StartDate,
                    s.EndDate,
                    s.IsActive
                })
                .FirstOrDefaultAsync();
        }

        public async Task<bool> CanCreateListingAsync(string userId)
        {
            // Check if user has active subscription
            var subscription = await GetActiveSubscriptionAsync(userId);
            if (subscription == null)
            {
                return false; // No active subscription
            }

            // Get the subscription package details
            var subscriptionData = subscription as dynamic;
            int maxAds = subscriptionData.MaxAds;

            // Count current active listings
            var currentListingsCount = await _context.Listings
                .CountAsync(l => l.UserId == userId && l.Status != ListingStatus.Expired);

            // Check if user has reached the limit
            return currentListingsCount < maxAds;
        }

        public async Task<int> GetRemainingAdsAsync(string userId)
        {
            var subscription = await GetActiveSubscriptionAsync(userId);
            if (subscription == null)
            {
                return 0;
            }

            var subscriptionData = subscription as dynamic;
            int maxAds = subscriptionData.MaxAds;

            var currentListingsCount = await _context.Listings
                .CountAsync(l => l.UserId == userId && l.Status != ListingStatus.Expired);

            return Math.Max(0, maxAds - currentListingsCount);
        }

        public async Task<int> GetRemainingImagesAsync(string userId, int listingId)
        {
            var subscription = await GetActiveSubscriptionAsync(userId);
            if (subscription == null)
            {
                return 0;
            }

            var subscriptionData = subscription as dynamic;
            int maxImages = subscriptionData.MaxImages;

            var currentImagesCount = await _context.ListingImages
                .CountAsync(img => img.ListingId == listingId);

            return Math.Max(0, maxImages - currentImagesCount);
        }
    }
}
