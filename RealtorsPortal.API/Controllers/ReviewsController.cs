using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RealtorsPortal.API.Data;
using RealtorsPortal.API.Models;

namespace RealtorsPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReviewsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReviewsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/reviews
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<object>>> GetAllReviews()
        {
            var reviews = await _context.Reviews
                .Include(r => r.User)
                .Include(r => r.Listing)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new
                {
                    r.Id,
                    r.ListingId,
                    ListingTitle = r.Listing != null ? r.Listing.Title : "Unknown",
                    r.UserId,
                    ReviewerName = r.User != null ? r.User.FullName : "Anonymous",
                    r.Rating,
                    r.Comment,
                    r.CreatedAt
                })
                .ToListAsync();

            return Ok(reviews);
        }

        // GET: api/reviews/listing/5
        [HttpGet("listing/{listingId}")]
        public async Task<ActionResult<IEnumerable<object>>> GetReviewsForListing(int listingId)
        {
            var reviews = await _context.Reviews
                .Include(r => r.User)
                .Where(r => r.ListingId == listingId)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new
                {
                    r.Id,
                    r.ListingId,
                    r.UserId,
                    r.Rating,
                    r.Comment,
                    r.CreatedAt,
                    ReviewerName = r.User != null ? r.User.FullName : "Anonymous"
                })
                .ToListAsync();

            return Ok(reviews);
        }

        public class SubmitReviewDto
        {
            public int ListingId { get; set; }
            public int Rating { get; set; }
            public string? Comment { get; set; }
        }

        // POST: api/reviews
        [HttpPost]
        [Authorize]
        public async Task<IActionResult> SubmitReview([FromBody] SubmitReviewDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            // Prevent duplicate reviews from same user for same listing
            var existing = await _context.Reviews
                .FirstOrDefaultAsync(r => r.ListingId == dto.ListingId && r.UserId == userId);

            if (existing != null)
                return BadRequest("You have already submitted a review for this property.");

            var review = new Review
            {
                ListingId = dto.ListingId,
                Rating = dto.Rating,
                Comment = dto.Comment,
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Reviews.Add(review);
            await _context.SaveChangesAsync();

            // Return with reviewer name
            var user = await _context.Users.FindAsync(userId);
            return Ok(new
            {
                review.Id,
                review.ListingId,
                review.UserId,
                review.Rating,
                review.Comment,
                review.CreatedAt,
                ReviewerName = user?.FullName ?? "Anonymous"
            });
        }

        // DELETE: api/reviews/5
        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> DeleteReview(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var role = User.FindFirstValue(ClaimTypes.Role);

            var review = await _context.Reviews.FindAsync(id);
            if (review == null) return NotFound();

            // Only owner or admin can delete
            if (review.UserId != userId && role != "Admin")
                return Forbid();

            _context.Reviews.Remove(review);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
