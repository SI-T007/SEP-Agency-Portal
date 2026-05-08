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
    public class SubscriptionsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SubscriptionsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("packages")]
        public async Task<ActionResult<IEnumerable<SubscriptionPackage>>> GetPackages()
        {
            return await _context.SubscriptionPackages.Where(p => p.Status).ToListAsync();
        }

        [HttpPost("subscribe")]
        [Authorize]
        public async Task<IActionResult> Subscribe([FromBody] int packageId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var package = await _context.SubscriptionPackages.FindAsync(packageId);
            
            if (package == null) return NotFound("Package not found");

            // Check if already subscribed? (Allow upgrading/extending - Simplified for now)
            
            // Create Subscription
            var subscription = new UserSubscription
            {
                UserId = userId!,
                PackageId = packageId,
                StartDate = DateTime.UtcNow,
                EndDate = DateTime.UtcNow.AddDays(package.DurationDays),
                IsActive = true
            };
            
            _context.UserSubscriptions.Add(subscription);

            // Record Payment (Mock)
            var payment = new Payment
            {
                UserId = userId!,
                PackageId = packageId,
                Amount = package.Price,
                PaymentMethod = "Mock",
                TransactionId = Guid.NewGuid().ToString(),
                Status = "Completed",
                PaymentDate = DateTime.UtcNow
            };
            _context.Payments.Add(payment);

            await _context.SaveChangesAsync();

            return Ok(new { Message = "Subscribed successfully", SubscriptionId = subscription.Id });
        }
        
        [HttpGet("my-subscription")]
        [Authorize]
        public async Task<ActionResult<UserSubscription>> GetMySubscription()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var sub = await _context.UserSubscriptions
                .Include(s => s.Package)
                .Where(s => s.UserId == userId && s.IsActive && s.EndDate > DateTime.UtcNow)
                .OrderByDescending(s => s.EndDate)
                .FirstOrDefaultAsync();
                
            return sub == null ? NoContent() : Ok(sub);
        }

        [HttpPost("unsubscribe")]
        [Authorize]
        public async Task<IActionResult> Unsubscribe()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var sub = await _context.UserSubscriptions
                .Where(s => s.UserId == userId && s.IsActive)
                .OrderByDescending(s => s.EndDate)
                .FirstOrDefaultAsync();

            if (sub == null) return NotFound("No active subscription found.");

            sub.IsActive = false;
            // Optionally set EndDate to now if immediate cancellation, or keep it to let them finish the term.
            // Requirement says "privilege to unsubscribe", usually means cancel auto-renew or immediate stop.
            // Let's keep it simple: Deactivate immediately for this MVP or just mark it inactive.
            
            await _context.SaveChangesAsync();
            return Ok(new { Message = "Unsubscribed successfully" });
        }

        // Admin endpoints for package management
        [HttpGet("packages/{id}")]
        public async Task<ActionResult<SubscriptionPackage>> GetPackage(int id)
        {
            var package = await _context.SubscriptionPackages.FindAsync(id);
            if (package == null)
            {
                return NotFound();
            }
            return package;
        }

        [HttpPost("packages")]
        public async Task<ActionResult<SubscriptionPackage>> CreatePackage(SubscriptionPackage package)
        {
            package.Status = true;
            _context.SubscriptionPackages.Add(package);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetPackage), new { id = package.Id }, package);
        }

        [HttpPut("packages/{id}")]
        public async Task<IActionResult> UpdatePackage(int id, SubscriptionPackage package)
        {
            if (id != package.Id)
            {
                return BadRequest();
            }

            _context.Entry(package).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!PackageExists(id))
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

        [HttpDelete("packages/{id}")]
        public async Task<IActionResult> DeletePackage(int id)
        {
            var package = await _context.SubscriptionPackages.FindAsync(id);
            if (package == null)
            {
                return NotFound();
            }

            _context.SubscriptionPackages.Remove(package);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("payments")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<object>>> GetPayments([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            var query = _context.Payments
                .Include(p => p.User)
                .Include(p => p.Package)
                .AsQueryable();

            if (startDate.HasValue)
                query = query.Where(p => p.PaymentDate >= startDate.Value);
            
            if (endDate.HasValue)
                query = query.Where(p => p.PaymentDate <= endDate.Value);

            return await query
                .OrderByDescending(p => p.PaymentDate)
                .Select(p => new {
                    p.Id,
                    UserName = p.User.FullName,
                    UserEmail = p.User.Email,
                    PackageName = p.Package.Name,
                    p.Amount,
                    p.PaymentMethod,
                    p.TransactionId,
                    p.PaymentDate,
                    p.Status
                })
                .ToListAsync();
        }

        private bool PackageExists(int id)
        {
            return _context.SubscriptionPackages.Any(e => e.Id == id);
        }
    }
}
