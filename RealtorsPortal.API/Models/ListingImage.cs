namespace RealtorsPortal.API.Models
{
    public class ListingImage
    {
        public int Id { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public string? ThumbnailUrl { get; set; }
        public bool IsPrimary { get; set; }

        public int ListingId { get; set; }
        public Listing? Listing { get; set; }
    }
}
