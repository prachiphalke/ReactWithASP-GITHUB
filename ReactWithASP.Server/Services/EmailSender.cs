using System.Net.Mail;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Configuration;

namespace ReactWithASP.Server.Services
{
    public interface IEmailSender
    {
        Task SendEmailAsync(string recipientEmail, string subject, string body);
    }

    public class EmailSender : IEmailSender
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailSender> _logger;

        public EmailSender(IConfiguration configuration, ILogger<EmailSender> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task SendEmailAsync(string recipientEmail, string subject, string body)
        {
            try
            {
                var server = _configuration.GetValue<string>("EmailSettings:SmtpServer")!;
                var port = _configuration.GetValue<int>("EmailSettings:Port");
                var senderEmail = _configuration.GetValue<string>("EmailSettings:SenderEmail");
                var senderPassword = _configuration.GetValue<string>("EmailSettings:SenderPassword");
                var senderName = _configuration.GetValue<string>("EmailSettings:SenderName");

                MailMessage mailMessage = new MailMessage();
                mailMessage.From = new MailAddress(senderEmail, senderName);
                mailMessage.To.Add(recipientEmail);
                mailMessage.Subject = subject;
                mailMessage.IsBodyHtml = true;
                mailMessage.Body = body;

                SmtpClient smtp = new SmtpClient(server, port)
                {
                    EnableSsl = true,
                    Credentials = new System.Net.NetworkCredential(senderEmail, senderPassword)
                };

                await smtp.SendMailAsync(mailMessage);
                _logger.LogInformation($"Email sent successfully to {recipientEmail}");
            }
            catch (System.Exception ex)
            {
                _logger.LogError($"Error sending email to {recipientEmail}: {ex.Message}");
                throw;
            }
        }
    }
}