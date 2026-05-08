using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace RealtorsPortal.API.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task SendEmailAsync(string toEmail, string toName, string subject, string htmlBody)
        {
            try
            {
                var message = new MimeMessage();
                message.From.Add(new MailboxAddress(
                    _configuration["EmailSettings:FromName"] ?? "Realtors Portal",
                    _configuration["EmailSettings:FromEmail"] ?? "noreply@realtorsportal.com"
                ));
                message.To.Add(new MailboxAddress(toName, toEmail));
                message.Subject = subject;

                var bodyBuilder = new BodyBuilder { HtmlBody = htmlBody };
                message.Body = bodyBuilder.ToMessageBody();

                using var client = new SmtpClient();
                
                // Connect to SMTP server
                await client.ConnectAsync(
                    _configuration["EmailSettings:SmtpHost"],
                    int.Parse(_configuration["EmailSettings:SmtpPort"] ?? "587"),
                    SecureSocketOptions.StartTls
                );

                // Authenticate
                await client.AuthenticateAsync(
                    _configuration["EmailSettings:SmtpUsername"],
                    _configuration["EmailSettings:SmtpPassword"]
                );

                // Send email
                await client.SendAsync(message);
                await client.DisconnectAsync(true);

                _logger.LogInformation($"Email sent successfully to {toEmail}");
            }
            catch (Exception ex)
            {
                _logger.LogError($"Failed to send email to {toEmail}: {ex.Message}");
                // Don't throw - we don't want email failures to break the application
            }
        }

        public async Task SendRegistrationConfirmationAsync(string toEmail, string fullName)
        {
            var subject = "Welcome to Realtors Portal!";
            var htmlBody = EmailTemplates.GetRegistrationConfirmationTemplate(fullName);
            await SendEmailAsync(toEmail, fullName, subject, htmlBody);
        }

        public async Task SendPackageExpiryNotificationAsync(string toEmail, string fullName, DateTime expiryDate, string packageName)
        {
            var subject = "Your Subscription Package is Expiring Soon";
            var htmlBody = EmailTemplates.GetPackageExpiryTemplate(fullName, expiryDate, packageName);
            await SendEmailAsync(toEmail, fullName, subject, htmlBody);
        }

        public async Task SendInquiryNotificationAsync(string toEmail, string listingOwnerName, string listingTitle, string inquirerName, string inquirerEmail, string message)
        {
            var subject = $"New Inquiry for Your Listing: {listingTitle}";
            var htmlBody = EmailTemplates.GetInquiryNotificationTemplate(listingOwnerName, listingTitle, inquirerName, inquirerEmail, message);
            await SendEmailAsync(toEmail, listingOwnerName, subject, htmlBody);
        }

        public async Task SendContactFormNotificationAsync(string name, string email, string message)
        {
            var adminEmail = _configuration["EmailSettings:AdminEmail"] ?? "admin@realtorsportal.com";
            var subject = $"New Contact Form Submission from {name}";
            var htmlBody = EmailTemplates.GetContactFormTemplate(name, email, message);
            await SendEmailAsync(adminEmail, "Admin", subject, htmlBody);
        }
    }
}
