namespace RealtorsPortal.API.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string toName, string subject, string htmlBody);
        Task SendRegistrationConfirmationAsync(string toEmail, string fullName);
        Task SendPackageExpiryNotificationAsync(string toEmail, string fullName, DateTime expiryDate, string packageName);
        Task SendInquiryNotificationAsync(string toEmail, string listingOwnerName, string listingTitle, string inquirerName, string inquirerEmail, string message);
        Task SendContactFormNotificationAsync(string name, string email, string message);
    }
}
