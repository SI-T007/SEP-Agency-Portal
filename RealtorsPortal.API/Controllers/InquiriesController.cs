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
    [Authorize]
    public class InquiriesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _emailService;

        public InquiriesController(ApplicationDbContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        // GET: api/inquiries
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetInquiries()
        {
            var inquiries = await _context.Inquiries
                .Include(i => i.Listing)
                    .ThenInclude(l => l.User)
                .Select(i => new
                {
                    i.Id,
                    i.Name,
                    i.Email,
                    i.Message,
                    i.CreatedAt,
                    ListingTitle = i.Listing.Title,
                    OwnerName = i.Listing.User.FullName
                })
                .ToListAsync();

            return Ok(inquiries);
        }

        // GET: api/inquiries/my
        [HttpGet("my")]
        public async Task<ActionResult<IEnumerable<object>>> GetMyInquiries()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var inquiries = await _context.Inquiries
                .Include(i => i.Listing)
                .Where(i => i.Listing.UserId == userId)
                .Select(i => new
                {
                    i.Id,
                    i.Name,
                    i.Email,
                    i.Message,
                    i.CreatedAt,
                    ListingTitle = i.Listing.Title
                })
                .ToListAsync();

            return Ok(inquiries);
        }

        // GET: api/inquiries/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Inquiry>> GetInquiry(int id)
        {
            var inquiry = await _context.Inquiries
                .Include(i => i.Listing)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (inquiry == null)
            {
                return NotFound();
            }

            return inquiry;
        }

        // POST: api/inquiries
        [HttpPost]
        [AllowAnonymous]
        public async Task<ActionResult<Inquiry>> CreateInquiry(Inquiry inquiry)
        {
            inquiry.CreatedAt = DateTime.UtcNow;
            _context.Inquiries.Add(inquiry);
            await _context.SaveChangesAsync();

            // Send email notification to listing owner
            var listing = await _context.Listings
                .Include(l => l.User)
                .FirstOrDefaultAsync(l => l.Id == inquiry.ListingId);

            if (listing != null && listing.User != null && !string.IsNullOrEmpty(listing.User.Email))
            {
                await _emailService.SendInquiryNotificationAsync(
                    listing.User.Email,
                    listing.User.FullName ?? "User",
                    listing.Title,
                    inquiry.Name,
                    inquiry.Email,
                    inquiry.Message
                );
            }

            return CreatedAtAction(nameof(GetInquiry), new { id = inquiry.Id }, inquiry);
        }

        // DELETE: api/inquiries/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteInquiry(int id)
        {
            var inquiry = await _context.Inquiries.FindAsync(id);
            if (inquiry == null)
            {
                return NotFound();
            }

            _context.Inquiries.Remove(inquiry);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
