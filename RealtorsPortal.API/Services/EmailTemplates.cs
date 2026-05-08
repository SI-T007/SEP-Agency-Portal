namespace RealtorsPortal.API.Services
{
    public static class EmailTemplates
    {
        private static string GetBaseTemplate(string title, string content)
        {
            return $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset=""utf-8"">
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
    <title>{title}</title>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; margin: 0; padding: 0; }}
        .container {{ max-width: 600px; margin: 20px auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }}
        .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }}
        .header h1 {{ margin: 0; font-size: 28px; }}
        .content {{ padding: 30px; }}
        .button {{ display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }}
        .footer {{ background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; }}
        .info-box {{ background: #f8f9fa; border-left: 4px solid #667eea; padding: 15px; margin: 15px 0; }}
    </style>
</head>
<body>
    <div class=""container"">
        <div class=""header"">
            <h1>Realtors Portal</h1>
        </div>
        <div class=""content"">
            {content}
        </div>
        <div class=""footer"">
            <p>&copy; 2026 Realtors Portal. All rights reserved.</p>
            <p>This is an automated email. Please do not reply to this message.</p>
        </div>
    </div>
</body>
</html>";
        }

        public static string GetRegistrationConfirmationTemplate(string fullName)
        {
            var content = $@"
                <h2>Welcome to Realtors Portal!</h2>
                <p>Hi {fullName},</p>
                <p>Thank you for registering with Realtors Portal. Your account has been successfully created!</p>
                <div class=""info-box"">
                    <strong>What's Next?</strong>
                    <ul>
                        <li>Complete your profile to get started</li>
                        <li>Browse available properties</li>
                        <li>Subscribe to a package to post your own listings</li>
                    </ul>
                </div>
                <p>If you have any questions, feel free to contact our support team.</p>
                <p>Best regards,<br>The Realtors Portal Team</p>
            ";
            return GetBaseTemplate("Welcome to Realtors Portal", content);
        }

        public static string GetPackageExpiryTemplate(string fullName, DateTime expiryDate, string packageName)
        {
            var daysRemaining = (expiryDate - DateTime.UtcNow).Days;
            var content = $@"
                <h2>Your Subscription is Expiring Soon</h2>
                <p>Hi {fullName},</p>
                <p>This is a reminder that your subscription package <strong>{packageName}</strong> will expire in <strong>{daysRemaining} day(s)</strong>.</p>
                <div class=""info-box"">
                    <strong>Expiry Date:</strong> {expiryDate:MMMM dd, yyyy}
                </div>
                <p>To continue enjoying uninterrupted access to post listings, please renew your subscription before it expires.</p>
                <a href=""#"" class=""button"">Renew Subscription</a>
                <p>If you have already renewed, please disregard this message.</p>
                <p>Best regards,<br>The Realtors Portal Team</p>
            ";
            return GetBaseTemplate("Subscription Expiring Soon", content);
        }

        public static string GetInquiryNotificationTemplate(string listingOwnerName, string listingTitle, string inquirerName, string inquirerEmail, string message)
        {
            var content = $@"
                <h2>New Inquiry for Your Listing</h2>
                <p>Hi {listingOwnerName},</p>
                <p>You have received a new inquiry for your listing: <strong>{listingTitle}</strong></p>
                <div class=""info-box"">
                    <strong>From:</strong> {inquirerName}<br>
                    <strong>Email:</strong> <a href=""mailto:{inquirerEmail}"">{inquirerEmail}</a><br>
                    <strong>Message:</strong><br>
                    <p style=""margin-top: 10px;"">{message}</p>
                </div>
                <p>Please respond to the inquiry at your earliest convenience by replying to the email address provided above.</p>
                <p>Best regards,<br>The Realtors Portal Team</p>
            ";
            return GetBaseTemplate("New Inquiry Received", content);
        }

        public static string GetContactFormTemplate(string name, string email, string message)
        {
            var content = $@"
                <h2>New Contact Form Submission</h2>
                <p>You have received a new message from the contact form:</p>
                <div class=""info-box"">
                    <strong>Name:</strong> {name}<br>
                    <strong>Email:</strong> <a href=""mailto:{email}"">{email}</a><br>
                    <strong>Message:</strong><br>
                    <p style=""margin-top: 10px;"">{message}</p>
                </div>
                <p>Please respond to this inquiry promptly.</p>
            ";
            return GetBaseTemplate("New Contact Form Submission", content);
        }
    }
}
