using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RealtorsPortal.API.Data;
using RealtorsPortal.API.Models;

namespace RealtorsPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class SettingsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SettingsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [AllowAnonymous] // Allow visitors to get currency symbol etc.
        public async Task<ActionResult<Settings>> GetSettings()
        {
            var settings = await _context.Settings.FirstOrDefaultAsync();
            if (settings == null)
            {
                settings = new Settings();
                _context.Settings.Add(settings);
                await _context.SaveChangesAsync();
            }
            return settings;
        }

        [HttpPut]
        public async Task<IActionResult> UpdateSettings(Settings settings)
        {
            var existing = await _context.Settings.FirstOrDefaultAsync();
            if (existing == null)
            {
                _context.Settings.Add(settings);
            }
            else
            {
                existing.CurrencySymbol = settings.CurrencySymbol;
                existing.AdsPerPage = settings.AdsPerPage;
                existing.ImagesPerAd = settings.ImagesPerAd;
                existing.FeaturedAdsEnabled = settings.FeaturedAdsEnabled;
                existing.ExtendedAdsEnabled = settings.ExtendedAdsEnabled;
                existing.AdExpirationDays = settings.AdExpirationDays;
                existing.PaypalClientId = settings.PaypalClientId;
                existing.PaypalSecret = settings.PaypalSecret;
                existing.UpdatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
