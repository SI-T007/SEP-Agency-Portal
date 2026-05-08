using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RealtorsPortal.API.Data;
using RealtorsPortal.API.Models;

namespace RealtorsPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public UsersController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApplicationUser>> CreateUser([FromBody] RegisterModel model)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var user = new ApplicationUser
            {
                UserName = model.Email,
                Email = model.Email,
                FullName = model.FullName,
                PhoneNumber = model.Phone,
                Role = model.Role,
                EmailConfirmed = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            var result = await _userManager.CreateAsync(user, model.Password);
            if (!result.Succeeded) return BadRequest(result.Errors);

            // Create Profile based on role
            if (model.Role == UserRole.Agent)
            {
                var profile = new AgentProfile { UserId = user.Id, CompanyName = "New Agency" };
                _context.AgentProfiles.Add(profile);
            }
            else if (model.Role == UserRole.Seller)
            {
                var profile = new SellerProfile { UserId = user.Id };
                _context.SellerProfiles.Add(profile);
            }

            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUserById), new { id = user.Id }, user);
        }

        // Admin Endpoints
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<ApplicationUser>>> GetAllUsers()
        {
            return await _context.Users.ToListAsync();
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApplicationUser>> GetUserById(string id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();
            return user;
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateUser(string id, ApplicationUser userUpdate)
        {
            if (id != userUpdate.Id) return BadRequest();

            var user = await _userManager.FindByIdAsync(id);
            if (user == null) return NotFound();

            user.FullName = userUpdate.FullName;
            user.PhoneNumber = userUpdate.PhoneNumber;
            user.Role = userUpdate.Role;
            user.EmailConfirmed = userUpdate.EmailConfirmed;
            user.IsActive = userUpdate.IsActive; // Ensure active status changes apply

            if (user.Email != userUpdate.Email)
            {
                user.Email = userUpdate.Email;
                user.UserName = userUpdate.Email;
            }

            await _userManager.UpdateAsync(user);
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteUser(string id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("stats")]
        public async Task<ActionResult<object>> GetStats()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var role = User.FindFirstValue(ClaimTypes.Role);

            if (role == "Admin")
            {
                var today = DateTime.UtcNow.Date;
                return new
                {
                    TotalUsers = await _context.Users.CountAsync(),
                    TotalAgents = await _context.Users.CountAsync(u => u.Role == UserRole.Agent),
                    TotalSellers = await _context.Users.CountAsync(u => u.Role == UserRole.Seller),
                    TotalListings = await _context.Listings.CountAsync(),
                    PendingListingsCount = await _context.Listings.CountAsync(l => l.Status == ListingStatus.Pending),
                    ApprovedListings = await _context.Listings.CountAsync(l => l.Status == ListingStatus.Approved),
                    TotalCategories = await _context.Categories.CountAsync(),
                    TotalInquiriesCount = await _context.Inquiries.CountAsync(),
                    TotalRevenue = await _context.Payments.SumAsync(p => p.Amount),
                    TodayRevenue = await _context.Payments
                        .Where(p => p.PaymentDate >= today)
                        .SumAsync(p => p.Amount),
                    RecentUsers = await _context.Users
                        .OrderByDescending(u => u.CreatedAt)
                        .Take(5)
                        .Select(u => new { u.Id, u.FullName, u.Email, u.Role, u.CreatedAt })
                        .ToListAsync(),
                    PendingListings = await _context.Listings
                        .Where(l => l.Status == ListingStatus.Pending)
                        .OrderByDescending(l => l.CreatedAt)
                        .Take(5)
                        .Select(l => new { l.Id, l.Title, l.Price, CityName = l.City.Name, l.CreatedAt })
                        .ToListAsync()
                };
            }
            else
            {
                return new
                {
                    MyListingsCount = await _context.Listings.CountAsync(l => l.UserId == userId),
                    InquiriesCount = await _context.Inquiries.CountAsync(i => i.Listing.UserId == userId),
                    ActiveSubscription = await _context.UserSubscriptions
                        .AnyAsync(s => s.UserId == userId && s.IsActive && s.EndDate > DateTime.UtcNow)
                };
            }
        }

        [HttpGet("me")]
        public async Task<ActionResult<object>> GetCurrentUser()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var user = await _context.Users
                .Include(u => u.AgentProfile)
                .Include(u => u.SellerProfile)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null) return NotFound();

            return new
            {
                user.Id,
                user.FullName,
                user.Email,
                user.PhoneNumber,
                user.Role,
                user.ProfilePictureUrl,
                AgentProfile = user.AgentProfile,
                SellerProfile = user.SellerProfile
            };
        }

        [HttpPut("profile/agent")]
        public async Task<IActionResult> UpdateAgentProfile(AgentProfile profile)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var existingProfile = await _context.AgentProfiles.FirstOrDefaultAsync(p => p.UserId == userId);

            if (existingProfile == null) return NotFound("Agent profile not found");

            existingProfile.CompanyName = profile.CompanyName;
            existingProfile.LicenseNo = profile.LicenseNo;
            existingProfile.Address = profile.Address;
            existingProfile.HideEmail = profile.HideEmail;
            existingProfile.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return NoContent();
        }
        
        [HttpPut("profile/seller")]
        public async Task<IActionResult> UpdateSellerProfile(SellerProfile profile)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var existingProfile = await _context.SellerProfiles.FirstOrDefaultAsync(p => p.UserId == userId);

            if (existingProfile == null) return NotFound("Seller profile not found");

            existingProfile.Address = profile.Address;
            existingProfile.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile([FromBody] ProfileUpdateModel model)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var user = await _userManager.FindByIdAsync(userId!);

            if (user == null) return NotFound();

            // Update User info
            user.FullName = model.FullName;
            user.PhoneNumber = model.Phone;
            user.UpdatedAt = DateTime.UtcNow;

            await _userManager.UpdateAsync(user);

            // Update Role Specific Profile
            if (user.Role == UserRole.Agent)
            {
                var profile = await _context.AgentProfiles.FirstOrDefaultAsync(p => p.UserId == userId);
                if (profile != null)
                {
                    profile.CompanyName = model.CompanyName ?? profile.CompanyName;
                    profile.LicenseNo = model.LicenseNo ?? profile.LicenseNo;
                    profile.Address = model.Address ?? profile.Address;
                    profile.UpdatedAt = DateTime.UtcNow;
                }
            }
            else if (user.Role == UserRole.Seller)
            {
                var profile = await _context.SellerProfiles.FirstOrDefaultAsync(p => p.UserId == userId);
                if (profile != null)
                {
                    profile.Address = model.Address ?? profile.Address;
                    profile.UpdatedAt = DateTime.UtcNow;
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Profile updated successfully" });
        }
    }
}
