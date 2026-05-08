using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RealtorsPortal.API.Data;
using RealtorsPortal.API.Models;
using RealtorsPortal.API.Services;
using System.ComponentModel.DataAnnotations;

namespace RealtorsPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ContactController : ControllerBase
    {
        private readonly IEmailService _emailService;
        private readonly ApplicationDbContext _context;

        public ContactController(IEmailService emailService, ApplicationDbContext context)
        {
            _emailService = emailService;
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> SubmitContactForm([FromBody] ContactFormModel model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // Save to Database
            var submission = new ContactSubmission
            {
                Name = model.Name,
                Email = model.Email,
                Message = model.Message,
                CreatedAt = DateTime.UtcNow
            };
            
            _context.ContactSubmissions.Add(submission);
            await _context.SaveChangesAsync();

            // Send email notification to admin
            await _emailService.SendContactFormNotificationAsync(model.Name, model.Email, model.Message);

            return Ok(new { message = "Thank you for your message! Our team will get back to you shortly." });
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<ContactSubmission>>> GetSubmissions()
        {
            return await _context.ContactSubmissions
                .OrderByDescending(c => c.CreatedAt)
                .ToListAsync();
        }

        [HttpPut("{id}/mark-read")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            var submission = await _context.ContactSubmissions.FindAsync(id);
            if (submission == null) return NotFound();

            submission.IsRead = true;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteSubmission(int id)
        {
            var submission = await _context.ContactSubmissions.FindAsync(id);
            if (submission == null) return NotFound();

            _context.ContactSubmissions.Remove(submission);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }

    public class ContactFormModel
    {
        [Required]
        public string Name { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Message { get; set; } = string.Empty;
    }
}
