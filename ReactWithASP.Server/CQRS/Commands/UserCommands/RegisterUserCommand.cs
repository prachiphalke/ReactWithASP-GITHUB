using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Net.Mail;
using ReactWithASP.Server.Data;

namespace ReactWithASP.Server.CQRS.Commands.UserCommands
{
    public class RegisterUserCommand(
        ReactWithASPDbContext context,
        UserManager<ApplicationUser> userManager,
        ILogger<RegisterUserCommand> logger,
        IConfiguration configuration)
    {
        public async Task<(bool Success, string Message)> ExecuteAsync(UserRegistrationDTO model)
        {
            logger.LogInformation($"Starting registration for user: {model.Email}");

            var existingUser = await userManager.FindByEmailAsync(model.Email);
            if (existingUser != null)
            {
                var existingOtp = await context.OtpDetails
                    .FirstOrDefaultAsync(o => o.Email == model.Email && !o.IsVerified);
                if (existingOtp != null)
                {
                    logger.LogWarning($"User {model.Email} already registered but OTP not verified.");
                    return (false, "You have already registered. Please verify your OTP.");
                }
                logger.LogError($"Email already verified and registered: {model.Email}");
                return (false, "Email is already registered.");
            }

            // Store registration data in TempDataStorage
            TempDataStorage.TempRegistrationData[model.Email] = model;
            logger.LogInformation($"Registration data stored in TempDataStorage for {model.Email}");

            var otpCode = new Random().Next(100000, 999999);
            context.OtpDetails.Add(new OtpDetails
            {
                Email = model.Email,
                OtpCode = otpCode,
                GeneratedAt = DateTime.Now,
                IsVerified = false
            });
            await context.SaveChangesAsync();
            logger.LogInformation($"OTP generated for {model.Email}: {otpCode}");

            SendMail(model.Email, otpCode);

            return (true, "OTP sent to your email. Please verify to complete registration.");
        }

        void SendMail(string email, int otpCode)
        {
            var server = configuration.GetValue<string>("EmailSettings:SmtpServer")!;
            var port = configuration.GetValue<int>("EmailSettings:Port");
            var senderEmail = configuration.GetValue<string>("EmailSettings:SenderEmail");
            var senderPassword = configuration.GetValue<string>("EmailSettings:SenderPassword");
            var senderName = configuration.GetValue<string>("EmailSettings:SenderName");

            MailMessage mailMessage = new MailMessage();
            mailMessage.From = new MailAddress(senderEmail, senderName);
            mailMessage.To.Add(email);
            mailMessage.Subject = "Your BizMove OTP for Secure Access";
            mailMessage.IsBodyHtml = true;
            mailMessage.Body = $@"
        <html>
        <body>
            <p>Dear User,</p>
            <p>Your One-Time Password (OTP) for BizMove Registration is <b>{otpCode}</b>. This code is valid for 5 minutes.</p>
            <p><b>For security reasons, please do not share this code with anyone.</b></p>
            <p>Safe & Convenient Rides,<br><b>BizMove Team</b></p>
        </body>
        </html>";

            SmtpClient smtp = new SmtpClient(server, port)
            {
                EnableSsl = true,
                Credentials = new System.Net.NetworkCredential(senderEmail, senderPassword)
            };

            try
            {
                smtp.Send(mailMessage);
                logger.LogInformation($"Email successfully sent to {email}");
            }
            catch (Exception ex)
            {
                logger.LogError($"Error sending OTP to {email}: {ex.Message}");
            }
        }



    }
}
