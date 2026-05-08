namespace RealtorsPortal.API.Services
{
    public interface ISubscriptionService
    {
        Task<bool> HasActiveSubscriptionAsync(string userId);
        Task<bool> CanCreateListingAsync(string userId);
        Task<int> GetRemainingAdsAsync(string userId);
        Task<int> GetRemainingImagesAsync(string userId, int listingId);
        Task<object?> GetActiveSubscriptionAsync(string userId);
    }
}
