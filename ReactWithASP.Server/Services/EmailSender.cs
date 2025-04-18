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
        Task SendEmailAsync(string recipientEmail, string subject, string body);
    }

    public class EmailSender : IEmailSender
    {
        private readonly string _smtpServer = "smtp.office365.com";
        private readonly int _smtpPort = 587;
        private readonly string _senderEmail = "srv_bizmoveeversana@eversana.com";
        private readonly string _senderPassword = "M%$@NVw0L94A870MgNpZ";

        public async Task SendEmailAsync(string recipientEmail, string subject, string body)
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("BizMove Eversana", _senderEmail));
            message.To.Add(new MailboxAddress("", recipientEmail));
            message.Subject = subject;

            var bodyBuilder = new BodyBuilder { HtmlBody = body };
            message.Body = bodyBuilder.ToMessageBody();


            using (var client = new SmtpClient())
            {
                await client.ConnectAsync(_smtpServer, _smtpPort, SecureSocketOptions.StartTls);
                await client.AuthenticateAsync(_senderEmail, _senderPassword);

                // This line was missing - actually send the email
                await client.SendAsync(message);

                await client.DisconnectAsync(true);
            }
        }
    }
}

