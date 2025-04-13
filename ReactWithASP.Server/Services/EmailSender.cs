using MimeKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using System.Threading.Tasks;
using Microsoft.Extensions.Options;
using ReactWithASP.Server.Models;
using Microsoft.Extensions.Logging;

namespace ReactWithASP.Server.Services
{
    public interface IEmailSender
    {
        Task<bool> SendEmailAsync(string recipientEmail, string subject, string body);
    }

    public class EmailSender : IEmailSender
    {
        private readonly EmailSettings _emailSettings;
        private readonly ILogger<EmailSender> _logger;

        public EmailSender(IOptions<EmailSettings> emailSettings, ILogger<EmailSender> logger)
        {
            _emailSettings = emailSettings.Value;
            _logger = logger;
        }

        public async Task<bool> SendEmailAsync(string recipientEmail, string subject, string body)
        {
            try
            {
                // Validate email format first
                if (!MailboxAddress.TryParse(recipientEmail, out _))
                {
                    _logger.LogError($"Invalid recipient email format: {recipientEmail}");
                    return false;
                }

                var message = new MimeMessage();
                message.From.Add(new MailboxAddress("BizMove Eversana", _emailSettings.SenderEmail));
                message.To.Add(MailboxAddress.Parse(recipientEmail));
                message.Subject = subject;

                var bodyBuilder = new BodyBuilder { HtmlBody = body };
                message.Body = bodyBuilder.ToMessageBody();

                using var client = new SmtpClient();

                await client.ConnectAsync(
                    _emailSettings.SmtpServer,
                    _emailSettings.SmtpPort,
                    SecureSocketOptions.StartTlsWhenAvailable);

                await client.AuthenticateAsync(
                    _emailSettings.SenderEmail,
                    _emailSettings.SenderPassword);

                await client.SendAsync(message);
                await client.DisconnectAsync(true);

                _logger.LogInformation($"Email sent to {recipientEmail}");
                return true;
            }
            catch (System.Exception ex)
            {
                _logger.LogError(ex, $"Failed to send email to {recipientEmail}");
                return false;
            }
        }
    }
}