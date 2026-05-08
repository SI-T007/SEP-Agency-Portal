using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RealtorsPortal.API.Data;
using RealtorsPortal.API.Models;
using RealtorsPortal.API.Services;

namespace RealtorsPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ListingsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ISubscriptionService _subscriptionService;

        public ListingsController(ApplicationDbContext context, ISubscriptionService subscriptionService)
        {
            _context = context;
            _subscriptionService = subscriptionService;
        }

        // GET: api/Listings
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Listing>>> GetListings(
            [FromQuery] string? search, 
            [FromQuery] int? categoryId, 
            [FromQuery] string? cityName, 
            [FromQuery] ListingType? type,
            [FromQuery] decimal? minPrice,
            [FromQuery] decimal? maxPrice)
        {
            var query = _context.Listings
                .Include(l => l.Images)
                .Include(l => l.Category)
                .Include(l => l.City)
                .Include(l => l.Country)
                .Include(l => l.Region)
                .Include(l => l.Area)
                .Where(l => l.Status == ListingStatus.Approved);

            if (!string.IsNullOrEmpty(search))
            {
                query = query.Where(l => l.Title.Contains(search) || (l.Description != null && l.Description.Contains(search)));
            }
            // ... (rest of search logic remains same)
            if (categoryId.HasValue) query = query.Where(l => l.CategoryId == categoryId);
            if (!string.IsNullOrEmpty(cityName)) query = query.Where(l => l.City!.Name.Contains(cityName));
            if (type.HasValue) query = query.Where(l => l.Type == type);
            if (minPrice.HasValue) query = query.Where(l => l.Price >= minPrice.Value);
            if (maxPrice.HasValue) query = query.Where(l => l.Price <= maxPrice.Value);

            return await query.OrderByDescending(l => l.CreatedAt).ToListAsync();
        }

        [HttpGet("featured")]
        public async Task<ActionResult<IEnumerable<Listing>>> GetFeaturedListings()
        {
            // Only show Approved listings
            var query = _context.Listings
                .Include(l => l.Images)
                .Include(l => l.Category)
                .Include(l => l.City)
                .Where(l => l.Status == ListingStatus.Approved);

            var featured = await query.Where(l => l.IsFeatured).Take(6).ToListAsync();

            if (!featured.Any())
            {
                featured = await query.OrderByDescending(l => l.CreatedAt).Take(6).ToListAsync();
            }

            return featured;
        }

        // GET: api/Listings/similar/5
        [HttpGet("similar/{id}")]
        public async Task<ActionResult<IEnumerable<Listing>>> GetSimilarListings(int id)
        {
            var baseListing = await _context.Listings.FindAsync(id);

            if (baseListing == null)
            {
                return NotFound();
            }

            // Relaxed criteria for smaller databases: match primarily on Transaction Type (e.g. both are For Rent)
            // and optionally on Category. Removed strict City and Price boundaries to ensure suggestions appear.
            var query = _context.Listings
                .Include(l => l.Images)
                .Include(l => l.Category)
                .Include(l => l.City)
                .Include(l => l.Country)
                .Where(l => 
                    l.Id != id && 
                    l.Status == ListingStatus.Approved && 
                    l.Type == baseListing.Type
                );

            // Fetch possibilities
            var possibilities = await query.ToListAsync();

            // Sort in memory by relevance (Same Category is better)
            var similarListings = possibilities
                .OrderByDescending(l => l.CategoryId == baseListing.CategoryId)
                .ThenBy(l => Math.Abs(l.Price - baseListing.Price)) // Then by closest price
                .Take(4)
                .ToList();

            return similarListings;
        }

        // GET: api/Listings/chatbot-context
        [HttpGet("chatbot-context")]
        public async Task<ActionResult<string>> GetChatbotContext()
        {
            var listings = await _context.Listings
                .Include(l => l.Category)
                .Include(l => l.City)
                .Include(l => l.Region)
                .Include(l => l.Country)
                .Where(l => l.Status == ListingStatus.Approved)
                .OrderByDescending(l => l.CreatedAt)
                .Take(80) // Limit context size
                .ToListAsync();

            var lines = listings.Select(l =>
                $"ID:{l.Id} | Title:{l.Title} | Price:{l.Price:F0} | Type:{l.Type} | " +
                $"Category:{l.Category?.Name ?? "N/A"} | City:{l.City?.Name ?? "N/A"} | " +
                $"Region:{l.Region?.Name ?? "N/A"} | Country:{l.Country?.Name ?? "N/A"} | " +
                $"Description:{(l.Description?.Length > 100 ? l.Description[..100] + "..." : l.Description ?? "N/A")}"
            );

            return Ok(string.Join("\n", lines));
        }

        // GET: api/Listings/my
        [HttpGet("my")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<Listing>>> GetMyListings()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var listings = await _context.Listings
                .Include(l => l.Images)
                .Include(l => l.Category)
                .Include(l => l.Country)
                .Include(l => l.Region)
                .Include(l => l.City)
                .Include(l => l.Area)
                .Where(l => l.UserId == userId)
                .ToListAsync();

            var listingIds = listings.Select(l => l.Id).ToList();
            var inquiriesCounts = await _context.Inquiries
                .Where(i => listingIds.Contains(i.ListingId))
                .GroupBy(i => i.ListingId)
                .Select(g => new { ListingId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(g => g.ListingId, g => g.Count);

            foreach (var l in listings)
            {
                l.Inquiries = inquiriesCounts.GetValueOrDefault(l.Id, 0);
            }

            return listings;
        }

        // GET: api/Listings/admin
        [HttpGet("admin")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<Listing>>> GetAdminListings()
        {
            var listings = await _context.Listings
                .Include(l => l.Images)
                .Include(l => l.Category)
                .Include(l => l.City)
                .Include(l => l.User)
                .ToListAsync();

            var listingIds = listings.Select(l => l.Id).ToList();
            var inquiriesCounts = await _context.Inquiries
                .Where(i => listingIds.Contains(i.ListingId))
                .GroupBy(i => i.ListingId)
                .Select(g => new { ListingId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(g => g.ListingId, g => g.Count);

            foreach (var l in listings)
            {
                l.Inquiries = inquiriesCounts.GetValueOrDefault(l.Id, 0);
            }

            return listings;
        }

        // GET: api/Listings/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Listing>> GetListing(int id)
        {
            var listing = await _context.Listings
                .Include(l => l.Images)
                .Include(l => l.Category)
                .Include(l => l.City)
                .Include(l => l.Country)
                .Include(l => l.Region)
                .Include(l => l.Area)
                .Include(l => l.User)
                .FirstOrDefaultAsync(l => l.Id == id);

            if (listing == null)
            {
                return NotFound();
            }

            // Public visibility check
            if (listing.Status != ListingStatus.Approved)
            {
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                var role = User.FindFirstValue(ClaimTypes.Role);
                
                // Allow owner or Admin to see non-approved listings
                if (listing.UserId != userId && role != "Admin")
                {
                    return NotFound(); // Hide existence of pending/disabled listings from public
                }
            }
            else
            {
                // Increment view count for approved/public listings
                listing.Views++;
                await _context.SaveChangesAsync();
            }

            return listing;
        }

        [HttpPost]
        [Authorize]
        public async Task<ActionResult<Listing>> PostListing(Listing listing)
        {
            try
            {
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (userId == null) return Unauthorized();

                // Check if user has active subscription
                if (!await _subscriptionService.HasActiveSubscriptionAsync(userId))
                {
                    return BadRequest(new { message = "You need an active subscription to create listings. Please subscribe to a package first." });
                }

                // Check if user can create more listings
                if (!await _subscriptionService.CanCreateListingAsync(userId))
                {
                    var remainingAds = await _subscriptionService.GetRemainingAdsAsync(userId);
                    return BadRequest(new { message = $"You have reached your listing limit. Remaining ads: {remainingAds}. Please upgrade your subscription package." });
                }

                listing.UserId = userId;
                listing.Status = ListingStatus.Pending; // New listings require Admin approval
                listing.CreatedAt = DateTime.UtcNow;

                // Set Expiry Date from Settings
                var settings = await _context.Settings.FirstOrDefaultAsync() ?? new Settings();
                listing.ExpiryDate = DateTime.UtcNow.AddDays(settings.AdExpirationDays);
                
                _context.Listings.Add(listing);
                await _context.SaveChangesAsync();

                return CreatedAtAction("GetListing", new { id = listing.Id }, listing);
            }
            catch (Exception ex)
            {
                var innerMessage = ex.InnerException?.Message ?? "No inner exception";
                return BadRequest(new { message = $"Failed to create listing: {ex.Message}", details = innerMessage });
            }
        }

        // PUT: api/Listings/5
        [HttpPut("{id}")]
        [Authorize]
        public async Task<IActionResult> PutListing(int id, Listing listing)
        {
            if (id != listing.Id)
            {
                return BadRequest();
            }

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var existingListing = await _context.Listings.FindAsync(id);

            if (existingListing == null) return NotFound();
            
            if (existingListing.UserId != userId)
            {
                return Forbid();
            }

            // Update fields
            existingListing.Title = listing.Title;
            existingListing.Description = listing.Description;
            existingListing.Price = listing.Price;
            existingListing.CategoryId = listing.CategoryId;
            existingListing.Type = listing.Type;
            existingListing.CountryId = listing.CountryId;
            existingListing.RegionId = listing.RegionId;
            existingListing.CityId = listing.CityId;
            existingListing.AreaId = listing.AreaId;

            // Update images
            if (listing.Images != null)
            {
                // Ensure existing images are loaded
                await _context.Entry(existingListing).Collection(l => l.Images).LoadAsync();

                // Remove images that are no longer in the list
                var incomingImageIds = listing.Images.Where(li => li.Id != 0).Select(li => li.Id).ToList();
                var imagesToRemove = existingListing.Images
                    .Where(ei => !incomingImageIds.Contains(ei.Id))
                    .ToList();
                
                foreach (var img in imagesToRemove)
                {
                    _context.ListingImages.Remove(img);
                }

                // Add or update images
                foreach (var img in listing.Images)
                {
                    if (img.Id == 0)
                    {
                        // New image
                        img.ListingId = id;
                        _context.ListingImages.Add(img);
                    }
                    else
                    {
                        // Existing image - update status
                        var existingImg = existingListing.Images.FirstOrDefault(ei => ei.Id == img.Id);
                        if (existingImg != null)
                        {
                            existingImg.IsPrimary = img.IsPrimary;
                            existingImg.ImageUrl = img.ImageUrl;
                            existingImg.ThumbnailUrl = img.ThumbnailUrl;
                        }
                    }
                }
            }

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ListingExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // PUT: api/Listings/5/status
        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] ListingStatus status)
        {
            var listing = await _context.Listings.FindAsync(id);
            if (listing == null) return NotFound();

            listing.Status = status;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Listings/5
        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> DeleteListing(int id)
        {
            var listing = await _context.Listings.FindAsync(id);
            if (listing == null)
            {
                return NotFound();
            }
            
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var role = User.FindFirstValue(ClaimTypes.Role);

            if (listing.UserId != userId && role != "Admin") 
            {
                return Forbid();
            }

            _context.Listings.Remove(listing);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool ListingExists(int id)
        {
            return _context.Listings.Any(e => e.Id == id);
        }
        [HttpPost("check-expirations")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CheckExpirations()
        {
            var now = DateTime.UtcNow;
            var expiredListings = await _context.Listings
                .Where(l => l.Status == ListingStatus.Approved && l.ExpiryDate < now)
                .ToListAsync();

            foreach (var listing in expiredListings)
            {
                listing.Status = ListingStatus.Expired;
            }

            await _context.SaveChangesAsync();
            return Ok(new { count = expiredListings.Count, message = "Expirations checked and processed." });
        }
    }
}
